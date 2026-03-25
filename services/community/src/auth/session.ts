import type { Redis } from 'ioredis'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { CommunityServiceConfig } from '../config'
import type { SessionPayload, SessionUserPayload } from './types'
import { randomUUID } from 'node:crypto'

import { clearCookie, isHttpsRequest, readCookies, resolveCookieDomain, writeCookie } from '../http'

function buildSessionRedisKey(sessionId: string) {
  return `v1:auth:session:${sessionId}`
}

export function getSessionIdFromRequest(request: IncomingMessage, cookieName: string) {
  const cookies = readCookies(request)
  const sessionId = cookies[cookieName]
  if (!sessionId) {
    return null
  }
  return sessionId
}

export async function getSessionPayload(redis: Redis, sessionId: string) {
  const raw = await redis.get(buildSessionRedisKey(sessionId))
  if (!raw) {
    return null
  }

  try {
    return JSON.parse(raw) as SessionPayload
  }
  catch {
    await redis.del(buildSessionRedisKey(sessionId))
    return null
  }
}

export async function createSession(params: {
  config: CommunityServiceConfig
  redis: Redis
  request: IncomingMessage
  response: ServerResponse
  user: SessionUserPayload
}) {
  const now = new Date()
  const expiresAt = new Date(now.getTime() + params.config.sessionTtlSeconds * 1000)
  const sessionId = randomUUID()
  const payload: SessionPayload = {
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    user: params.user,
  }

  await params.redis.set(
    buildSessionRedisKey(sessionId),
    JSON.stringify(payload),
    'EX',
    params.config.sessionTtlSeconds,
  )

  const cookieDomain = resolveCookieDomain(params.request, params.config)
  writeCookie(params.response, {
    maxAge: params.config.sessionTtlSeconds,
    name: params.config.authCookieName,
    secure: params.config.authCookieSecure || isHttpsRequest(params.request),
    value: sessionId,
    ...(cookieDomain ? { domain: cookieDomain } : {}),
  })

  return payload
}

export async function clearSession(params: {
  config: CommunityServiceConfig
  redis: Redis
  request: IncomingMessage
  response: ServerResponse
}) {
  const sessionId = getSessionIdFromRequest(params.request, params.config.authCookieName)
  if (sessionId) {
    await params.redis.del(buildSessionRedisKey(sessionId))
  }

  const cookieDomain = resolveCookieDomain(params.request, params.config)
  clearCookie(params.response, {
    name: params.config.authCookieName,
    secure: params.config.authCookieSecure || isHttpsRequest(params.request),
    ...(cookieDomain ? { domain: cookieDomain } : {}),
  })
}
