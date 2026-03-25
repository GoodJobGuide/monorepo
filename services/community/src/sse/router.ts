import type { DatabaseClient } from '@goodjob/db'
import type { Redis } from 'ioredis'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { CommunityServiceConfig } from '../config'

import RedisClient from 'ioredis'

import { resolveCurrentUserId } from '../auth/current-user'
import { createHttpError, writeError } from '../http'

interface SSERouterContext {
  config: CommunityServiceConfig
  db: DatabaseClient
  redis: Redis
  request: IncomingMessage
  response: ServerResponse
  url: URL
}

function isHttpError(error: unknown): error is { code: string, message: string, statusCode: number } {
  return typeof error === 'object'
    && error !== null
    && 'statusCode' in error
    && typeof (error as { statusCode: unknown }).statusCode === 'number'
    && 'code' in error
    && typeof (error as { code: unknown }).code === 'string'
    && 'message' in error
    && typeof (error as { message: unknown }).message === 'string'
}

export async function handleSSERoute(context: SSERouterContext) {
  const { request, url } = context
  const method = request.method
  const pathname = url.pathname

  // GET /api/v1/me/notifications/stream — SSE 通知流
  if (method !== 'GET' || pathname !== '/api/v1/me/notifications/stream') {
    return false
  }

  try {
    const userId = await resolveCurrentUserId(context)
    if (!userId) {
      writeError(context.response, createHttpError(401, 'UNAUTHORIZED', '请先登录'))
      return true
    }

    startSSEStream(context.config, context.response, request, userId)
    return true
  }
  catch (error) {
    if (isHttpError(error)) {
      writeError(context.response, error)
      return true
    }
    const message = error instanceof Error ? error.message : 'Unknown error'
    writeError(context.response, createHttpError(500, 'INTERNAL_SERVER_ERROR', message))
    return true
  }
}

function startSSEStream(
  config: CommunityServiceConfig,
  response: ServerResponse,
  request: IncomingMessage,
  userId: string,
) {
  // Set SSE response headers
  response.writeHead(200, {
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Content-Type': 'text/event-stream',
    'X-Accel-Buffering': 'no', // Nginx 兼容
  })

  // Initial connection event
  response.write(`event: connected\ndata: ${JSON.stringify({ userId })}\n\n`)

  // Subscribe to user's notification channel via Redis
  const channel = `user:${userId}:notifications`
  const subscriber = new RedisClient(config.redisUrl, {
    lazyConnect: false,
    maxRetriesPerRequest: null,
  })

  void subscriber.subscribe(channel)

  subscriber.on('message', (_ch: string, message: string) => {
    response.write(`event: notification\ndata: ${message}\n\n`)
  })

  // Heartbeat every 30 seconds
  const heartbeat = setInterval(() => {
    response.write(': heartbeat\n\n')
  }, 30_000)

  // Cleanup on client disconnect
  request.on('close', () => {
    clearInterval(heartbeat)
    void subscriber.unsubscribe(channel)
    subscriber.disconnect()
  })
}
