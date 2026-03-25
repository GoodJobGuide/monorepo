import type { DatabaseClient } from '@goodjob/db'
import type { Redis } from 'ioredis'
import type { IncomingMessage } from 'node:http'
import type { CommunityServiceConfig } from '../config'
import { getAuthUserById } from '@goodjob/db'

import { createHttpError } from '../http'
import { getSessionIdFromRequest, getSessionPayload } from './session'

interface ResolveCurrentUserIdContext {
  config: CommunityServiceConfig
  db: DatabaseClient
  redis: Redis
  request: IncomingMessage
}

export async function resolveCurrentUserId(context: ResolveCurrentUserIdContext) {
  // Gateway sanitizes incoming x-user-id headers and only injects after auth verification
  const gatewayUserId = context.request.headers['x-user-id']
  if (typeof gatewayUserId === 'string' && gatewayUserId) {
    return gatewayUserId
  }

  // Fallback: direct cookie-based session resolution
  const sessionId = getSessionIdFromRequest(context.request, context.config.authCookieName)
  if (!sessionId) {
    return null
  }

  const payload = await getSessionPayload(context.redis, sessionId)
  if (!payload) {
    return null
  }

  if (new Date(payload.expiresAt).getTime() <= Date.now()) {
    return null
  }

  const user = await getAuthUserById(context.db, BigInt(payload.user.id))
  if (!user || user.isBanned) {
    return null
  }

  return payload.user.id
}

export async function requireCurrentUserId(context: ResolveCurrentUserIdContext) {
  const userId = await resolveCurrentUserId(context)
  if (!userId) {
    throw createHttpError(401, 'UNAUTHORIZED', '需要登录后访问')
  }
  return userId
}
