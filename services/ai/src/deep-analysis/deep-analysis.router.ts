import type { IncomingMessage, ServerResponse } from 'node:http'
import { Controller, Inject, Param, Post, Req, Res } from '@nestjs/common'
import { extractLocale } from '../common/locale'
import { DeepAnalysisService } from './deep-analysis.service'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/u
const DIGITS_PATTERN = /^\d+$/u

@Controller('api/v1/posts')
export class DeepAnalysisRouter {
  constructor(@Inject(DeepAnalysisService) private readonly deepAnalysisService: DeepAnalysisService) {}

  /**
   * POST /api/v1/posts/:id/deep-analysis
   * 深度分析帖子，始终以 SSE 流式返回。
   * 若缓存命中（指纹匹配），立即发送 event: done。
   */
  @Post(':id/deep-analysis')
  async deepAnalysis(
    @Param('id') postId: string,
    @Req() request: IncomingMessage,
    @Res() response: ServerResponse,
  ) {
    if (!UUID_PATTERN.test(postId)) {
      response.writeHead(400, { 'Content-Type': 'application/json' })
      response.end(JSON.stringify({ error: 'INVALID_POST_ID', message: '无效的帖子 ID' }))
      return
    }

    const userId = (request.headers['x-user-id'] as string | undefined)?.trim()
    if (!userId) {
      response.writeHead(401, { 'Content-Type': 'application/json' })
      response.end(JSON.stringify({ error: 'UNAUTHORIZED', message: '需要登录才能使用深度分析' }))
      return
    }
    if (!DIGITS_PATTERN.test(userId)) {
      response.writeHead(400, { 'Content-Type': 'application/json' })
      response.end(JSON.stringify({ error: 'INVALID_USER_ID', message: '无效的用户 ID' }))
      return
    }

    const locale = extractLocale(request)

    // 建立 SSE 连接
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
      await this.deepAnalysisService.analyzeAndSave(
        postId,
        userId,
        (chunk: string) => {
          if (!closed && !response.writableEnded) {
            response.write(`event: chunk\ndata: ${JSON.stringify({ content: chunk })}\n\n`)
          }
        },
        (event) => {
          if (!closed && !response.writableEnded) {
            response.write(`event: ${event.type}\ndata: ${JSON.stringify(event.data)}\n\n`)
          }
        },
        locale,
      )
    }
    catch (error) {
      if (!closed && !response.writableEnded) {
        const errorMsg = error instanceof Error ? error.message : String(error)
        if (errorMsg === 'TOKEN_BUDGET_EXCEEDED') {
          response.write(`event: error\ndata: ${JSON.stringify({ error: 'TOKEN_BUDGET_EXCEEDED', message: '今日 Token 预算已用完' })}\n\n`)
        }
        else {
          response.write(`event: error\ndata: ${JSON.stringify({ error: 'GENERATION_FAILED', message: '深度分析失败' })}\n\n`)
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
