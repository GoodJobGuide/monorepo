import type { Redis } from 'ioredis'

import type { GatewayServiceConfig } from './config'
import type { AnonymousVerifyResult, AuthIdentity, GatewayAuthContext } from './types'
import { createGatewayError } from './errors'
import { readCookies } from './http'

interface AnonymousTokenPayload {
  anonymousId: string
  expiresAt: string
  userId: string
}

const TOKEN_PREFIX = 'Bearer '

function getHeaderValue(raw: string | string[] | undefined) {
  if (Array.isArray(raw)) {
    return raw[0] ?? null
  }
  return raw ?? null
}

function getBearerToken(request: GatewayAuthContext['request']) {
  const authorization = getHeaderValue(request.headers.authorization)
  if (!authorization || !authorization.startsWith(TOKEN_PREFIX)) {
    return null
  }
  const token = authorization.slice(TOKEN_PREFIX.length).trim()
  return token || null
}

function getSessionToken(config: GatewayServiceConfig, context: GatewayAuthContext) {
  const bearer = getBearerToken(context.request)
  if (bearer) {
    return { source: 'auth' as const, token: bearer }
  }
  const cookies = readCookies(context.request)
  const authToken = cookies[config.authCookieName]
  if (authToken) {
    return { source: 'auth' as const, token: authToken }
  }
  const adminToken = cookies[config.adminSessionCookieName]
  if (adminToken) {
    return { source: 'admin' as const, token: adminToken }
  }
  return null
}

function getAnonymousToken(context: GatewayAuthContext) {
  const fromHeader = getHeaderValue(context.request.headers['x-anonymous-token'])
    || getHeaderValue(context.request.headers.anonymous_token)
    || getHeaderValue(context.request.headers['anonymous-token'])
  if (fromHeader) {
    return fromHeader.trim()
  }
  return null
}

function getAdminToken(context: GatewayAuthContext) {
  const explicit = getHeaderValue(context.request.headers['x-admin-token'])
  if (explicit) {
    return explicit.trim()
  }
  return getBearerToken(context.request)
}

function buildSessionRedisKey(sessionId: string) {
  return `v1:auth:session:${sessionId}`
}

function buildAnonymousTokenRedisKey(token: string) {
  return `v1:auth:anonymous-token:${token}`
}

function parseAdminOrAuthSession(raw: string): { userId: string } {
  let data: Record<string, unknown>
  try {
    data = JSON.parse(raw)
  }
  catch {
    throw createGatewayError(401, 'LOGIN_TOKEN_INVALID', '登录 Token 非法')
  }
  // Auth session format: { user: { id } }
  const userObj = data.user as Record<string, unknown> | undefined
  const userId = (typeof data.userId === 'string' ? data.userId : null)
    ?? (typeof userObj?.id === 'string' ? userObj.id : null)
  if (!userId) {
    throw createGatewayError(401, 'LOGIN_TOKEN_INVALID', '登录 Token 非法')
  }
  const expiresAt = typeof data.expiresAt === 'string' ? data.expiresAt : null
  if (expiresAt && new Date(expiresAt).getTime() <= Date.now()) {
    throw createGatewayError(401, 'LOGIN_TOKEN_EXPIRED', '登录 Token 已过期')
  }
  return { userId }
}

function parseAnonymousPayload(raw: string): AnonymousTokenPayload {
  let payload: AnonymousTokenPayload
  try {
    payload = JSON.parse(raw) as AnonymousTokenPayload
  }
  catch {
    throw createGatewayError(401, 'ANONYMOUS_TOKEN_INVALID', '匿名 Token 非法')
  }

  if (!payload.anonymousId || !payload.userId || !payload.expiresAt) {
    throw createGatewayError(401, 'ANONYMOUS_TOKEN_INVALID', '匿名 Token 非法')
  }
  if (new Date(payload.expiresAt).getTime() <= Date.now()) {
    throw createGatewayError(401, 'ANONYMOUS_TOKEN_INVALID', '匿名 Token 已过期')
  }

  return payload
}

async function requireLogin(config: GatewayServiceConfig, redis: Redis, context: GatewayAuthContext) {
  const session = getSessionToken(config, context)
  if (!session) {
    throw createGatewayError(401, 'UNAUTHORIZED', '需要登录后访问')
  }

  // Try the matching Redis key pattern based on cookie source
  const key = session.source === 'admin'
    ? `v1:admin:session:${session.token}`
    : buildSessionRedisKey(session.token)
  const raw = await redis.get(key)

  // Fallback: if admin cookie didn't match admin key, try auth key (and vice versa)
  if (!raw) {
    const fallbackKey = session.source === 'admin'
      ? buildSessionRedisKey(session.token)
      : `v1:admin:session:${session.token}`
    const fallbackRaw = await redis.get(fallbackKey)
    if (!fallbackRaw) {
      throw createGatewayError(401, 'LOGIN_TOKEN_EXPIRED', '登录 Token 已过期')
    }
    const payload = parseAdminOrAuthSession(fallbackRaw)
    return { sessionId: session.token, userId: payload.userId }
  }

  const payload = parseAdminOrAuthSession(raw)
  return { sessionId: session.token, userId: payload.userId }
}

async function verifyAnonymousWithAuthService(config: GatewayServiceConfig, token: string, requestId: string, traceId: string) {
  const authBase = config.upstreamTargets.find(target => target.name === 'auth')?.baseUrl
  if (!authBase) {
    throw createGatewayError(503, 'SERVICE_UNAVAILABLE', '认证服务不可用')
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => {
    controller.abort()
  }, config.anonymousVerifyTimeoutMs)

  try {
    const response = await fetch(`${authBase}/api/v1/auth/anonymous/verify`, {
      body: JSON.stringify({
        token,
      }),
      headers: {
        'content-type': 'application/json',
        'x-request-id': requestId,
        'x-trace-id': traceId,
      },
      method: 'POST',
      signal: controller.signal,
    })

    if (response.status === 401) {
      throw createGatewayError(401, 'ANONYMOUS_TOKEN_INVALID', '匿名 Token 非法或已过期')
    }
    if (response.status === 403) {
      throw createGatewayError(403, 'ANONYMOUS_IDENTITY_INACTIVE', '匿名身份失效')
    }
    if (!response.ok) {
      throw createGatewayError(503, 'SERVICE_UNAVAILABLE', '认证服务异常')
    }

    const data = await response.json() as AnonymousVerifyResult
    if (!data.ok || !data.actived) {
      throw createGatewayError(403, 'ANONYMOUS_IDENTITY_INACTIVE', '匿名身份失效')
    }

    return data
  }
  catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw createGatewayError(504, 'UPSTREAM_TIMEOUT', '匿名校验超时')
    }
    throw error
  }
  finally {
    clearTimeout(timeout)
  }
}

async function requireAnonymous(config: GatewayServiceConfig, redis: Redis, context: GatewayAuthContext) {
  const login = await requireLogin(config, redis, context)
  const anonymousToken = getAnonymousToken(context)
  if (!anonymousToken) {
    throw createGatewayError(401, 'ANONYMOUS_TOKEN_INVALID', '匿名接口需要 anonymous_token')
  }

  const raw = await redis.get(buildAnonymousTokenRedisKey(anonymousToken))
  if (!raw) {
    throw createGatewayError(401, 'ANONYMOUS_TOKEN_INVALID', '匿名 Token 非法或已过期')
  }
  const payload = parseAnonymousPayload(raw)
  if (payload.userId !== login.userId) {
    throw createGatewayError(403, 'TOKEN_TYPE_MISMATCH', '匿名 Token 与登录身份不匹配')
  }

  const verify = await verifyAnonymousWithAuthService(
    config,
    anonymousToken,
    context.requestContext.requestId,
    context.requestContext.traceId,
  )

  return {
    anonymousId: verify.anonymousId,
    identityId: verify.identityId,
    login,
    token: anonymousToken,
  }
}

function requireAdmin(config: GatewayServiceConfig, context: GatewayAuthContext) {
  const adminToken = getAdminToken(context)
  if (!adminToken) {
    throw createGatewayError(401, 'ADMIN_AUTH_REQUIRED', '后台接口需要管理员 Token')
  }
  const payload = config.adminTokens.get(adminToken)
  if (!payload) {
    throw createGatewayError(403, 'ADMIN_TOKEN_INVALID', '后台 Token 非法')
  }
  return payload
}

function requireInternal(config: GatewayServiceConfig, context: GatewayAuthContext) {
  const key = getHeaderValue(context.request.headers['x-internal-key'])?.trim() ?? ''
  if (!key || !config.internalApiKeys.has(key)) {
    throw createGatewayError(403, 'INTERNAL_ONLY', '内部接口拒绝外部访问')
  }
  return {
    key,
  }
}

export async function authorizeRequest(params: {
  accessMode: AuthIdentity['accessMode']
  config: GatewayServiceConfig
  context: GatewayAuthContext
  redis: Redis
}) {
  const { accessMode, config, context, redis } = params

  if (accessMode === 'public') {
    const identity: AuthIdentity = {
      accessMode,
      admin: null,
      anonymous: null,
      login: null,
    }

    const token = getSessionToken(config, context)
    if (token) {
      try {
        const login = await requireLogin(config, redis, context)
        identity.login = login
      }
      catch {
        identity.login = null
      }
    }
    return identity
  }

  if (accessMode === 'login') {
    const login = await requireLogin(config, redis, context)

    // 如果请求携带了匿名 token，也解析匿名身份（不强制要求）
    let anonymous: AuthIdentity['anonymous'] = null
    const anonymousToken = getAnonymousToken(context)
    if (anonymousToken) {
      try {
        const raw = await redis.get(buildAnonymousTokenRedisKey(anonymousToken))
        if (raw) {
          const payload = parseAnonymousPayload(raw)
          if (payload.userId === login.userId) {
            const verify = await verifyAnonymousWithAuthService(
              config,
              anonymousToken,
              context.requestContext.requestId,
              context.requestContext.traceId,
            )
            anonymous = {
              anonymousId: verify.anonymousId,
              identityId: verify.identityId,
              token: anonymousToken,
            }
          }
        }
      }
      catch {
        // login 模式下匿名 token 解析失败不影响正常请求
      }
    }

    return {
      accessMode,
      admin: null,
      anonymous,
      login,
    } satisfies AuthIdentity
  }

  if (accessMode === 'anonymous') {
    const anonymous = await requireAnonymous(config, redis, context)
    return {
      accessMode,
      admin: null,
      anonymous: {
        anonymousId: anonymous.anonymousId,
        identityId: anonymous.identityId,
        token: anonymous.token,
      },
      login: anonymous.login,
    } satisfies AuthIdentity
  }

  if (accessMode === 'admin') {
    const admin = requireAdmin(config, context)
    return {
      accessMode,
      admin: {
        adminId: admin.adminId,
        roles: admin.roles,
      },
      anonymous: null,
      login: null,
    } satisfies AuthIdentity
  }

  requireInternal(config, context)
  return {
    accessMode,
    admin: null,
    anonymous: null,
    login: null,
  } satisfies AuthIdentity
}
