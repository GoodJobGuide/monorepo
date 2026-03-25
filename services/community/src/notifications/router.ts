import type { DatabaseClient, NotificationType } from '@goodjob/db'
import type { Redis } from 'ioredis'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { CommunityServiceConfig } from '../config'

import {
  getUnreadNotificationCount,
  getUserNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from '@goodjob/db'

import { requireCurrentUserId } from '../auth/current-user'
import { createHttpError, writeError, writeJson } from '../http'

interface NotificationsRouterContext {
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

const NOTIFICATION_READ_ROUTE_RE = /^\/api\/v1\/me\/notifications\/(\d+)\/read$/

export async function handleNotificationsRoute(context: NotificationsRouterContext) {
  const { request, url } = context
  const method = request.method
  const pathname = url.pathname

  // 仅处理 /api/v1/me/notifications 路径
  if (!pathname.startsWith('/api/v1/me/notifications')) {
    return false
  }

  try {
    const userId = await requireCurrentUserId(context)
    const userIdBigInt = BigInt(userId)

    // GET /api/v1/me/notifications — 通知列表
    if (method === 'GET' && pathname === '/api/v1/me/notifications') {
      const page = Number(url.searchParams.get('page') ?? '1')
      const pageSize = Math.min(Number(url.searchParams.get('pageSize') ?? '20'), 50)
      const VALID_NOTIFICATION_TYPES = new Set(['reply', 'mention', 'like', 'favorite', 'system', 'review_result', 'board_application_result', 'feedback_result'])
      const typeParam = url.searchParams.get('type')
      const typeFilter = typeParam && VALID_NOTIFICATION_TYPES.has(typeParam) ? typeParam as NotificationType : undefined

      const result = await getUserNotifications(context.db, userIdBigInt, page, pageSize, typeFilter)
      const unreadCount = await getUnreadNotificationCount(context.db, userIdBigInt)

      writeJson(context.response, 200, { data: { ...result, unreadCount } })
      return true
    }

    // GET /api/v1/me/notifications/unread-count — 未读数
    if (method === 'GET' && pathname === '/api/v1/me/notifications/unread-count') {
      const count = await getUnreadNotificationCount(context.db, userIdBigInt)
      writeJson(context.response, 200, { data: { count } })
      return true
    }

    // POST /api/v1/me/notifications/read-all — 全部标记已读
    if (method === 'POST' && pathname === '/api/v1/me/notifications/read-all') {
      await markAllNotificationsAsRead(context.db, userIdBigInt)
      writeJson(context.response, 200, { message: '已全部标记已读' })
      return true
    }

    // POST /api/v1/me/notifications/:id/read — 标记单条已读
    const readMatch = pathname.match(NOTIFICATION_READ_ROUTE_RE)
    if (method === 'POST' && readMatch?.[1]) {
      const notificationId = BigInt(readMatch[1])
      const result = await markNotificationAsRead(context.db, userIdBigInt, notificationId)
      if (!result) {
        throw createHttpError(404, 'NOT_FOUND', '通知不存在')
      }
      writeJson(context.response, 200, { message: '已标记已读' })
      return true
    }

    return false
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
