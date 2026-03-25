import type { DatabaseClient } from '@goodjob/db'
import type { Redis } from 'ioredis'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { CommunityServiceConfig } from '../config'
import type { ForgotPasswordBody, LoginBody, RegisterBody, SessionUserPayload } from './types'
import {
  createAnonymousToken,
  createAuthUser,
  getAnonymousIdentityById,
  getAuthUserByAccount,
  getAuthUserByEmail,
  getAuthUserById,
  getAuthUserByUsername,
  updateUserPasswordByReset,
  upgradeUserPasswordHash,
  upsertAnonymousIdentity,
} from '@goodjob/db'
import bcrypt from 'bcryptjs'

import { createHttpError } from '../http'
import { createOpaqueToken, deriveAnonymousId, hashToken } from './crypto'
import { clearSession, createSession, getSessionIdFromRequest, getSessionPayload } from './session'

interface AuthServiceContext {
  config: CommunityServiceConfig
  db: DatabaseClient
  redis: Redis
  request: IncomingMessage
  response: ServerResponse
}

interface IssueAnonymousTokenResult {
  anonymousId: string
  expiresAt: string
  identityId: string
  token: string
}

const THIRTY_MINUTES_MS = 30 * 60 * 1000
const MAX_DAILY_RESET_TIMES = 2

function buildAnonymousTokenRedisKey(token: string) {
  return `v1:auth:anonymous-token:${token}`
}

function toSessionUser(input: {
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

function isSameDay(left: Date, right: Date) {
  return left.getFullYear() === right.getFullYear()
    && left.getMonth() === right.getMonth()
    && left.getDate() === right.getDate()
}

function computeNextDailyCounter(params: {
  dailyLimit: number
  lastAt: Date | null
  now: Date
  usedCount: number
}) {
  if (!params.lastAt || !isSameDay(params.lastAt, params.now)) {
    return 1
  }

  const elapsed = params.now.getTime() - params.lastAt.getTime()
  if (elapsed < THIRTY_MINUTES_MS) {
    const remainMinutes = Math.ceil((THIRTY_MINUTES_MS - elapsed) / (60 * 1000))
    throw createHttpError(429, 'TOO_FREQUENT', `操作过于频繁，请 ${remainMinutes} 分钟后再试`)
  }

  if (params.usedCount >= params.dailyLimit) {
    throw createHttpError(429, 'DAILY_LIMIT_REACHED', `今日操作次数已达上限（${params.dailyLimit} 次）`)
  }

  return params.usedCount + 1
}

async function issueAnonymousTokenForUser(
  context: AuthServiceContext,
  user: {
    id: bigint
    userSalt: string
  },
  passwordAnonymousHash: string,
): Promise<IssueAnonymousTokenResult | null> {
  const anonymousId = deriveAnonymousId({
    passwordAnonymousHash,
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

export async function handleLogin(context: AuthServiceContext, payload: LoginBody) {
  const user = await getAuthUserByAccount(context.db, payload.account)
  if (!user || !user.passwordHash) {
    throw createHttpError(401, 'INVALID_CREDENTIALS', '用户名或密码错误')
  }
  if (user.isBanned) {
    throw createHttpError(403, 'ACCOUNT_BANNED', '账号已被封禁，无法登录')
  }

  let valid = await bcrypt.compare(payload.passwordAnonymousHash, user.passwordHash)

  // 双路密码校验：新格式失败 → 尝试旧格式（legacy bcrypt(rawPassword)）
  if (!valid && user.pwdHashVersion === 0 && payload.password) {
    valid = await bcrypt.compare(payload.password, user.passwordHash)
    if (valid) {
      // 旧格式校验通过 → 渐进升级为新格式
      const newHash = await bcrypt.hash(payload.passwordAnonymousHash, 10)
      await upgradeUserPasswordHash(context.db, {
        passwordHash: newHash,
        userId: user.id,
      })
    }
  }

  if (!valid) {
    throw createHttpError(401, 'INVALID_CREDENTIALS', '用户名或密码错误')
  }

  const anonymousToken = await issueAnonymousTokenForUser(context, {
    id: user.id,
    userSalt: user.userSalt,
  }, payload.passwordAnonymousHash)

  const session = await createSession({
    config: context.config,
    redis: context.redis,
    request: context.request,
    response: context.response,
    user: toSessionUser(user),
  })

  return {
    anonymousToken,
    session,
    user: toSessionUser(user),
  }
}

export async function handleRegister(context: AuthServiceContext, payload: RegisterBody) {
  const [usernameExists, emailExists] = await Promise.all([
    getAuthUserByUsername(context.db, payload.username),
    getAuthUserByEmail(context.db, payload.email),
  ])

  if (usernameExists) {
    throw createHttpError(409, 'USERNAME_CONFLICT', '用户名已存在')
  }
  if (emailExists) {
    throw createHttpError(409, 'EMAIL_CONFLICT', '邮箱已被注册')
  }

  const passwordHash = await bcrypt.hash(payload.passwordAnonymousHash, 10)
  const user = await createAuthUser(context.db, {
    email: payload.email,
    nickname: payload.nickname,
    passwordHash,
    username: payload.username,
  })

  const anonymousToken = await issueAnonymousTokenForUser(context, {
    id: user.id,
    userSalt: user.userSalt,
  }, payload.passwordAnonymousHash)

  const session = await createSession({
    config: context.config,
    redis: context.redis,
    request: context.request,
    response: context.response,
    user: toSessionUser(user),
  })

  return {
    anonymousToken,
    session,
    user: toSessionUser(user),
  }
}

export async function handleForgotPassword(context: AuthServiceContext, payload: ForgotPasswordBody) {
  const user = await getAuthUserByAccount(context.db, payload.account)
  if (!user || user.email.toLowerCase() !== payload.email.toLowerCase()) {
    throw createHttpError(400, 'ACCOUNT_EMAIL_MISMATCH', '账号与邮箱不匹配')
  }
  if (user.isBanned) {
    throw createHttpError(403, 'ACCOUNT_BANNED', '账号已被封禁，无法重置密码')
  }

  const now = new Date()
  const nextResetCount = computeNextDailyCounter({
    dailyLimit: MAX_DAILY_RESET_TIMES,
    lastAt: user.lastPwdResetAt,
    now,
    usedCount: user.pwdResetCount,
  })

  const passwordHash = await bcrypt.hash(payload.passwordAnonymousHash, 10)
  await updateUserPasswordByReset(context.db, {
    lastPwdResetAt: now,
    passwordHash,
    pwdResetCount: nextResetCount,
    userId: user.id,
  })

  return {
    message: '密码已重置，请使用新密码登录',
    success: true,
  }
}

export async function handleMe(context: AuthServiceContext) {
  const sessionId = getSessionIdFromRequest(context.request, context.config.authCookieName)
  if (!sessionId) {
    return null
  }

  const session = await getSessionPayload(context.redis, sessionId)
  if (!session) {
    await clearSession({
      config: context.config,
      redis: context.redis,
      request: context.request,
      response: context.response,
    })
    return null
  }

  if (new Date(session.expiresAt).getTime() <= Date.now()) {
    await clearSession({
      config: context.config,
      redis: context.redis,
      request: context.request,
      response: context.response,
    })
    return null
  }

  const userId = BigInt(session.user.id)
  const user = await getAuthUserById(context.db, userId)
  if (!user || user.isBanned) {
    await clearSession({
      config: context.config,
      redis: context.redis,
      request: context.request,
      response: context.response,
    })
    return null
  }

  return {
    session,
    user: toSessionUser(user),
  }
}

export async function handleLogout(context: AuthServiceContext) {
  await clearSession({
    config: context.config,
    redis: context.redis,
    request: context.request,
    response: context.response,
  })

  return {
    success: true,
  }
}

export async function verifyAnonymousToken(context: AuthServiceContext, token: string) {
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
