import type { IncomingMessage, ServerResponse } from 'node:http'
import type { PeriodType } from './aggregation.service'
import { Controller, Get, Inject, Logger, Param, Query, Req, Res } from '@nestjs/common'
import { extractLocale } from '../common/locale'
import { AggregationService } from './aggregation.service'

const BIGINT_PATTERN = /^\d+$/u

@Controller('api/v1/boards')
export class AggregationRouter {
  private readonly logger = new Logger(AggregationRouter.name)

  constructor(@Inject(AggregationService) private readonly aggregationService: AggregationService) {}

  /**
   * GET /api/v1/boards/:id/aggregation?period=weekly
   * GET /api/v1/boards/:id/aggregation?period=daily
   * GET /api/v1/boards/:id/aggregation?period=rolling&days=7
   *
   * 返回已缓存聚合，或 { status: 'generating' } (202) 提示前端改用 SSE
   */
  @Get(':id/aggregation')
  async getAggregation(
    @Param('id') boardIdStr: string,
    @Query('period') period: string,
    @Query('days') daysStr: string,
    @Res() response: ServerResponse,
  ) {
    if (!BIGINT_PATTERN.test(boardIdStr)) {
      response.writeHead(400, { 'Content-Type': 'application/json' })
      response.end(JSON.stringify({ error: 'INVALID_BOARD_ID', message: '无效的板块 ID' }))
      return
    }

    try {
      const periodType = (period === 'daily' || period === 'weekly' || period === 'rolling')
        ? period as PeriodType
        : 'weekly'

      const rollingDays = daysStr && BIGINT_PATTERN.test(daysStr) ? Number(daysStr) : 7
      const boardId = BigInt(boardIdStr)

      const cached = await this.aggregationService.getCachedAggregation(boardId, periodType)
      if (cached) {
        response.writeHead(200, { 'Content-Type': 'application/json' })
        response.end(JSON.stringify({ data: cached }))
        return
      }

      // 异步触发生成，不等待结果
      const { periodStart, periodEnd } = this.aggregationService.computePeriodRange(periodType, rollingDays)
      this.aggregationService.generateAggregation(boardId, periodType, periodStart, periodEnd).catch((err) => {
        this.logger.error('Background aggregation failed', err)
      })

      response.writeHead(202, { 'Content-Type': 'application/json' })
      response.end(JSON.stringify({ status: 'generating' }))
    }
    catch {
      if (!response.headersSent) {
        response.writeHead(500, { 'Content-Type': 'application/json' })
      }
      if (!response.writableEnded) {
        response.end(JSON.stringify({ error: 'INTERNAL_ERROR', message: '服务内部错误' }))
      }
    }
  }

  /**
   * GET /api/v1/boards/:id/aggregation/stream?period=weekly
   * SSE 流式返回聚合生成过程
   */
  @Get(':id/aggregation/stream')
  async streamAggregation(
    @Param('id') boardIdStr: string,
    @Query('period') period: string,
    @Query('days') daysStr: string,
    @Req() request: IncomingMessage,
    @Res() response: ServerResponse,
  ) {
    if (!BIGINT_PATTERN.test(boardIdStr)) {
      response.writeHead(400, { 'Content-Type': 'application/json' })
      response.end(JSON.stringify({ error: 'INVALID_BOARD_ID', message: '无效的板块 ID' }))
      return
    }

    const periodType = (period === 'daily' || period === 'weekly' || period === 'rolling')
      ? period as PeriodType
      : 'weekly'

    const rollingDays = daysStr && BIGINT_PATTERN.test(daysStr) ? Number(daysStr) : 7
    const boardId = BigInt(boardIdStr)
    const { periodStart, periodEnd } = this.aggregationService.computePeriodRange(periodType, rollingDays)
    const locale = extractLocale(request)

    response.writeHead(200, {
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Content-Type': 'text/event-stream',
      'X-Accel-Buffering': 'no',
    })

    let closed = false

    // Send keepalive comment every 15 seconds to prevent proxy/gateway timeout
    const keepaliveInterval = setInterval(() => {
      if (!closed && !response.writableEnded) {
        response.write(':keepalive\n\n')
      }
    }, 15000)

    request.on('close', () => {
      closed = true
      clearInterval(keepaliveInterval)
    })

    try {
      const result = await this.aggregationService.streamAggregation(
        boardId,
        periodType,
        periodStart,
        periodEnd,
        (chunk: string) => {
          if (!closed && !response.writableEnded) {
            response.write(`event: chunk\ndata: ${JSON.stringify({ type: 'aggregation', content: chunk })}\n\n`)
          }
        },
        locale,
      )

      if (closed)
        return

      if (result) {
        response.write(`event: done\ndata: ${JSON.stringify(result)}\n\n`)
      }
      else {
        response.write(`event: error\ndata: ${JSON.stringify({ error: 'GENERATION_FAILED', message: '聚合生成失败' })}\n\n`)
      }
    }
    catch (error) {
      if (!closed && !response.writableEnded) {
        const errorMsg = error instanceof Error ? error.message : String(error)
        if (errorMsg === 'TOKEN_BUDGET_EXCEEDED') {
          response.write(`event: error\ndata: ${JSON.stringify({ error: 'TOKEN_BUDGET_EXCEEDED', message: '今日 Token 预算已用完' })}\n\n`)
        }
        else {
          response.write(`event: error\ndata: ${JSON.stringify({ error: 'GENERATION_FAILED', message: '聚合生成失败' })}\n\n`)
        }
      }
    }
    finally {
      clearInterval(keepaliveInterval)
      if (!response.writableEnded) {
        response.end()
      }
    }
  }
}
