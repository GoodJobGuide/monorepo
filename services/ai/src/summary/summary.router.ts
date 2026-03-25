import type { IncomingMessage, ServerResponse } from 'node:http'
import { Controller, Get, Inject, Logger, Param, Req, Res } from '@nestjs/common'
import { extractLocale } from '../common/locale'
import { SummaryService } from './summary.service'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/u

@Controller('api/v1/posts')
export class SummaryRouter {
  private readonly logger = new Logger(SummaryRouter.name)

  constructor(@Inject(SummaryService) private readonly summaryService: SummaryService) {}

  /**
   * GET /api/v1/posts/:id/summary
   * 返回已缓存总结，或 { status: 'generating' } 提示前端改用 SSE
   */
  @Get(':id/summary')
  async getSummary(
    @Param('id') postId: string,
    @Req() request: IncomingMessage,
    @Res() response: ServerResponse,
  ) {
    if (!UUID_PATTERN.test(postId)) {
      response.writeHead(400, { 'Content-Type': 'application/json' })
      response.end(JSON.stringify({ error: 'INVALID_POST_ID', message: '无效的帖子 ID' }))
      return
    }

    try {
      const locale = extractLocale(request)
      const cacheResult = await this.summaryService.checkCache(postId, locale)

      if (!cacheResult.needsRefresh && cacheResult.cached) {
        response.writeHead(200, { 'Content-Type': 'application/json' })
        response.end(JSON.stringify({ data: cacheResult.cached }))
        return
      }

      // 缓存不存在或需要刷新，告诉前端用 SSE 获取实时生成结果
      response.writeHead(202, { 'Content-Type': 'application/json' })
      response.end(JSON.stringify({ status: 'generating' }))
    }
    catch (error) {
      this.logger.error('getSummary failed', error instanceof Error ? error.stack : error)
      if (!response.headersSent) {
        response.writeHead(500, { 'Content-Type': 'application/json' })
      }
      if (!response.writableEnded) {
        response.end(JSON.stringify({ error: 'INTERNAL_ERROR', message: '服务内部错误' }))
      }
    }
  }

  /**
   * GET /api/v1/posts/:id/summary/stream
   * SSE 流式返回 AI 总结生成过程
   */
  @Get(':id/summary/stream')
  async streamSummary(
    @Param('id') postId: string,
    @Req() request: IncomingMessage,
    @Res() response: ServerResponse,
  ) {
    if (!UUID_PATTERN.test(postId)) {
      response.writeHead(400, { 'Content-Type': 'application/json' })
      response.end(JSON.stringify({ error: 'INVALID_POST_ID', message: '无效的帖子 ID' }))
      return
    }

    // 检查帖子是否存在
    const postData = await this.summaryService.getPostDataAndFingerprint(postId)
    if (!postData) {
      response.writeHead(404, { 'Content-Type': 'application/json' })
      response.end(JSON.stringify({ error: 'NOT_FOUND', message: '帖子不存在' }))
      return
    }

    const locale = extractLocale(request)

    // 设置 SSE 响应头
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
      // 流式生成并逐 chunk 写 SSE event
      const result = await this.summaryService.streamAndSave(
        postId,
        (chunk: string) => {
          if (!closed && !response.writableEnded) {
            response.write(`event: chunk\ndata: ${JSON.stringify({ type: 'summary', content: chunk })}\n\n`)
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
        response.write(`event: error\ndata: ${JSON.stringify({ error: 'GENERATION_FAILED', message: '总结生成失败' })}\n\n`)
      }
    }
    catch (error) {
      if (!closed && !response.writableEnded) {
        const errorMsg = error instanceof Error ? error.message : String(error)
        if (errorMsg === 'TOKEN_BUDGET_EXCEEDED') {
          response.write(`event: error\ndata: ${JSON.stringify({ error: 'TOKEN_BUDGET_EXCEEDED', message: '今日 Token 预算已用完' })}\n\n`)
        }
        else {
          response.write(`event: error\ndata: ${JSON.stringify({ error: 'GENERATION_FAILED', message: '总结生成失败' })}\n\n`)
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
