import type { DatabaseClient } from '@goodjob/db'
import type { Redis } from 'ioredis'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { AuthServiceConfig } from '../config'
import type { PasswordInput, SessionUserPayload } from './types'
import {
  createAnonymousToken,
  getAnonymousIdentityById,
  getAuthUserById,
  upsertAnonymousIdentity,
} from '@goodjob/db'

import { createHttpError } from '../http'
import {
  createOpaqueToken,
  deriveAnonymousId,
  derivePasswordAnonymousHash,
  hashToken,
} from './crypto'
import { clearSession, getSessionIdFromRequest, getSessionPayload } from './session'

export interface AuthServiceContext {
  config: AuthServiceConfig
  db: DatabaseClient
  redis: Redis
  request: IncomingMessage
  response: ServerResponse
}

export interface IssueAnonymousTokenResult {
  anonymousId: string
  expiresAt: string
  identityId: string
  token: string
}

function buildAnonymousTokenRedisKey(token: string) {
  return `v1:auth:anonymous-token:${token}`
}

export function toSessionUser(input: {
  avatarUrl: string | null
  email: string
  id: bigint
  nickname: string
  username: string
}): SessionUserPayload {
  return {
    avatarUrl: input.avatarUrl,
    email: input.email,
    id: input.id.toString(),
    nickname: input.nickname,
    username: input.username,
  }
}

export function resolvePasswordAnonymousHash(config: AuthServiceConfig, payload: PasswordInput) {
  if (payload.passwordAnonymousHash) {
    return payload.passwordAnonymousHash.toLowerCase()
  }
  if (payload.password) {
    return derivePasswordAnonymousHash(payload.password, config.anonymousFrontendSalt)
  }
  throw createHttpError(400, 'INVALID_REQUEST', '缺少密码信息')
}

export async function getCurrentAuthUser(context: AuthServiceContext, required: true): Promise<{
  session: NonNullable<Awaited<ReturnType<typeof getSessionPayload>>>
  sessionId: string
  user: NonNullable<Awaited<ReturnType<typeof getAuthUserById>>>
}>
export async function getCurrentAuthUser(context: AuthServiceContext, required?: false): Promise<{
  session: NonNullable<Awaited<ReturnType<typeof getSessionPayload>>>
  sessionId: string
  user: NonNullable<Awaited<ReturnType<typeof getAuthUserById>>>
} | null>
export async function getCurrentAuthUser(context: AuthServiceContext, required = false) {
  const sessionId = getSessionIdFromRequest(context.request, context.config.authCookieName)
  if (!sessionId) {
    if (required) {
      throw createHttpError(401, 'UNAUTHORIZED', '需要登录后访问')
    }
    return null
  }

  const session = await getSessionPayload(context.redis, sessionId)
  if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
    await clearSession({
      config: context.config,
      redis: context.redis,
      request: context.request,
      response: context.response,
    })
    if (required) {
      throw createHttpError(401, 'LOGIN_TOKEN_EXPIRED', '登录已失效，请重新登录')
    }
    return null
  }

  const user = await getAuthUserById(context.db, BigInt(session.user.id))
  if (!user || user.deletedAt || user.isBanned) {
    await clearSession({
      config: context.config,
      redis: context.redis,
      request: context.request,
      response: context.response,
    })
    if (required) {
      throw createHttpError(401, 'LOGIN_TOKEN_EXPIRED', '登录已失效，请重新登录')
    }
    return null
  }

  return {
    session,
    sessionId,
    user,
  }
}

export async function issueAnonymousTokenForUser(
  context: AuthServiceContext,
  user: {
    id: bigint
    userSalt: string
  },
  loginSeed?: string,
): Promise<IssueAnonymousTokenResult | null> {
  const seed = (loginSeed || hashToken(user.userSalt)).toLowerCase()

  const anonymousId = deriveAnonymousId({
    passwordAnonymousHash: seed,
    userId: user.id.toString(),
    userSalt: user.userSalt,
  })

  const identity = await upsertAnonymousIdentity(context.db, { anonymousId })
  if (!identity.actived) {
    return null
  }

  const now = new Date()
  const expiredAt = new Date(now.getTime() + context.config.anonymousTokenTtlSeconds * 1000)
  const token = createOpaqueToken('anon')

  await createAnonymousToken(context.db, {
    anonymousIdentityId: identity.id,
    expiredAt,
    metadata: { issuedFrom: 'auth_login' },
    tokenHash: hashToken(token),
  })

  await context.redis.set(
    buildAnonymousTokenRedisKey(token),
    JSON.stringify({
      anonymousId,
      expiresAt: expiredAt.toISOString(),
      identityId: identity.id,
      userId: user.id.toString(),
    }),
    'EX',
    context.config.anonymousTokenTtlSeconds,
  )

  return {
    anonymousId,
    expiresAt: expiredAt.toISOString(),
    identityId: identity.id,
    token,
  }
}

export async function verifyAnonymousToken(
  context: AuthServiceContext,
  token: string,
) {
  const raw = await context.redis.get(buildAnonymousTokenRedisKey(token))
  if (!raw) {
    throw createHttpError(401, 'ANONYMOUS_TOKEN_INVALID', 'anonymous_token 无效或已过期')
  }

  let payload: {
    expiresAt: string
    identityId: string
    userId: string
  }

  try {
    payload = JSON.parse(raw) as {
      expiresAt: string
      identityId: string
      userId: string
    }
  }
  catch {
    await context.redis.del(buildAnonymousTokenRedisKey(token))
    throw createHttpError(401, 'ANONYMOUS_TOKEN_INVALID', 'anonymous_token 无效或已过期')
  }

  if (new Date(payload.expiresAt).getTime() <= Date.now()) {
    await context.redis.del(buildAnonymousTokenRedisKey(token))
    throw createHttpError(401, 'ANONYMOUS_TOKEN_EXPIRED', 'anonymous_token 已过期')
  }

  const identity = await getAnonymousIdentityById(context.db, payload.identityId)
  if (!identity || !identity.actived) {
    throw createHttpError(403, 'ANONYMOUS_IDENTITY_DISABLED', '匿名身份不可用，写操作已拦截')
  }

  return {
    actived: true,
    anonymousId: identity.anonymousId,
    identityId: identity.id,
    userId: payload.userId,
  }
}
