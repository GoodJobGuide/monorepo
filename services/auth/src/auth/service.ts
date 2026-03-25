import type { AuthUserRecord } from '@goodjob/db'
import type {
  AuthServiceContext,
} from './common'
import type { ForgotPasswordBody, LoginBody, LoginResult, RegisterBody, SendCodeBody, SendCodeResponse, TwoFactorLoginBody } from './types'

import {
  createAuditLog,
  createAuthUser,
  createSystemNotification,
  getAuthUserByAccount,
  getAuthUserByEmail,
  getAuthUserByUsername,
  updateUserPassword,
  updateUserPasswordByReset,
  verifyAuthUserEmail,
} from '@goodjob/db'
import bcrypt from 'bcryptjs'
import { createHttpError } from '../http'
import {
  consumeEmailCodeTicket,
  issueEmailCodeTicket,
} from './challenges'
import {
  getCurrentAuthUser,
  issueAnonymousTokenForUser,
  resolvePasswordAnonymousHash,
  toSessionUser,
  verifyAnonymousToken,
} from './common'
import { sendAuthCodeEmail } from './email'
import { clearSession, createSession, refreshSession } from './session'

const THIRTY_MINUTES_MS = 30 * 60 * 1000
const MAX_DAILY_RESET_TIMES = 2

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

export async function completeAuthenticatedLogin(
  context: AuthServiceContext,
  params: {
    anonymousSeed?: string
    user: AuthUserRecord
  },
) {
  const anonymousToken = await issueAnonymousTokenForUser(context, {
    id: params.user.id,
    userSalt: params.user.userSalt,
  }, params.anonymousSeed)

  const session = await createSession({
    config: context.config,
    redis: context.redis,
    request: context.request,
    response: context.response,
    user: toSessionUser(params.user),
  })

  return {
    anonymousToken,
    requiresTwoFactor: false as const,
    session,
    user: toSessionUser(params.user),
  }
}

export async function createTwoFactorLoginTicket(
  context: AuthServiceContext,
  params: {
    anonymousSeed?: string
    user: AuthUserRecord
  },
) {
  const ticket = await issueEmailCodeTicket(context.redis, {
    ...context.config,
    emailCodeTtlSeconds: context.config.twoFactorTicketTtlSeconds,
  }, {
    email: params.user.email,
    purpose: 'login_two_factor',
    userId: params.user.id.toString(),
  })

  await context.redis.set(
    `v1:auth:login-two-factor-seed:${ticket.ticketId}`,
    JSON.stringify({
      anonymousSeed: params.anonymousSeed ?? null,
    }),
    'EX',
    context.config.twoFactorTicketTtlSeconds,
  )

  await sendAuthCodeEmail(context.config, {
    code: ticket.code,
    email: params.user.email,
    expiresAt: ticket.expiresAt,
    purpose: 'login_two_factor',
  })

  return {
    emailMasked: ticket.emailMasked,
    expiresAt: ticket.expiresAt,
    requiresTwoFactor: true as const,
    ticketId: ticket.ticketId,
  }
}

function assertUserCanAuthenticate(
  user: Awaited<ReturnType<typeof getAuthUserByAccount>>,
  options: {
    allowMissingPassword?: boolean
    errorMessage?: string
  } = {},
): asserts user is AuthUserRecord {
  if (!user || user.deletedAt) {
    throw createHttpError(401, 'INVALID_CREDENTIALS', options.errorMessage ?? '用户名或密码错误')
  }
  if (user.isBanned) {
    throw createHttpError(403, 'ACCOUNT_BANNED', '账号已被封禁，无法继续操作')
  }
  if (!options.allowMissingPassword && !user.passwordHash) {
    throw createHttpError(401, 'INVALID_CREDENTIALS', options.errorMessage ?? '用户名或密码错误')
  }
}

export async function handleBootstrap(context: AuthServiceContext) {
  return {
    oauthProviders: {
      github: Boolean(context.config.oauthProviders.github),
      google: Boolean(context.config.oauthProviders.google),
    },
    passwordPolicy: {
      maxLength: 20,
      minLength: 12,
    },
  }
}

export async function handleSendCode(context: AuthServiceContext, payload: SendCodeBody): Promise<SendCodeResponse> {
  let ticket: Awaited<ReturnType<typeof issueEmailCodeTicket>>
  let deliveryEmail = ''

  if (payload.purpose === 'register') {
    if (!payload.email) {
      throw createHttpError(400, 'INVALID_REQUEST', '注册验证码请求缺少邮箱地址')
    }

    const emailExists = await getAuthUserByEmail(context.db, payload.email)
    if (emailExists && !emailExists.deletedAt) {
      throw createHttpError(409, 'EMAIL_CONFLICT', '邮箱已被注册')
    }

    ticket = await issueEmailCodeTicket(context.redis, context.config, {
      email: payload.email,
      purpose: 'register',
    })
    deliveryEmail = payload.email
  }
  else if (payload.purpose === 'forgot_password') {
    if (!payload.account) {
      throw createHttpError(400, 'INVALID_REQUEST', '请输入邮箱或用户名')
    }

    const user = await getAuthUserByAccount(context.db, payload.account)
    assertUserCanAuthenticate(user, {
      allowMissingPassword: true,
      errorMessage: '未找到该账号',
    })

    ticket = await issueEmailCodeTicket(context.redis, context.config, {
      account: payload.account,
      email: user.email,
      purpose: 'forgot_password',
      userId: user.id.toString(),
    })
    deliveryEmail = user.email
  }
  else {
    const current = await getCurrentAuthUser(context, true)
    const user = current.user

    if (payload.purpose === 'change_email') {
      if (!payload.email) {
        throw createHttpError(400, 'INVALID_REQUEST', '请输入新的邮箱地址')
      }

      const emailExists = await getAuthUserByEmail(context.db, payload.email)
      if (emailExists && emailExists.id !== user.id && !emailExists.deletedAt) {
        throw createHttpError(409, 'EMAIL_CONFLICT', '邮箱已被注册')
      }

      ticket = await issueEmailCodeTicket(context.redis, context.config, {
        email: payload.email,
        nextEmail: payload.email,
        purpose: 'change_email',
        userId: user.id.toString(),
      })
      deliveryEmail = payload.email
    }
    else {
      ticket = await issueEmailCodeTicket(context.redis, context.config, {
        email: user.email,
        purpose: payload.purpose,
        userId: user.id.toString(),
      })
      deliveryEmail = user.email
    }
  }

  await sendAuthCodeEmail(context.config, {
    code: ticket.code,
    email: deliveryEmail,
    expiresAt: ticket.expiresAt,
    purpose: payload.purpose,
  })

  return {
    emailMasked: ticket.emailMasked,
    expiresAt: ticket.expiresAt,
    purpose: payload.purpose,
    ticketId: ticket.ticketId,
  }
}

export async function handleLogin(context: AuthServiceContext, payload: LoginBody): Promise<LoginResult> {
  const user = await getAuthUserByAccount(context.db, payload.account)
  assertUserCanAuthenticate(user)

  // 旧系统迁移用户（pwd_hash_version=0）的密码格式为 bcrypt(明文)，
  // 新系统前端发送 SHA256(密码+salt)，无法反向验证旧格式，需要用户重置密码
  if (user.pwdHashVersion === 0) {
    throw createHttpError(403, 'PASSWORD_RESET_REQUIRED', '您的账号需要重置密码，请使用「忘记密码」功能设置新密码')
  }

  const passwordAnonymousHash = resolvePasswordAnonymousHash(context.config, payload)
  const valid = await bcrypt.compare(passwordAnonymousHash, user.passwordHash!)

  if (!valid) {
    throw createHttpError(401, 'INVALID_CREDENTIALS', '用户名或密码错误')
  }

  const metadata = user.metadata ? JSON.parse(user.metadata) as Record<string, unknown> : {}
  const authCenter = (metadata.authCenter ?? {}) as Record<string, unknown>
  const accountSettings = (authCenter.account ?? {}) as Record<string, unknown>
  const twoFactorEnabled = accountSettings.twoFactorEnabled === true

  if (twoFactorEnabled) {
    return createTwoFactorLoginTicket(context, {
      anonymousSeed: passwordAnonymousHash,
      user,
    })
  }

  return completeAuthenticatedLogin(context, {
    anonymousSeed: passwordAnonymousHash,
    user,
  })
}

export async function handleCompleteTwoFactorLogin(context: AuthServiceContext, payload: TwoFactorLoginBody) {
  const ticket = await consumeEmailCodeTicket(context.redis, {
    code: payload.code,
    purpose: 'login_two_factor',
    ticketId: payload.ticketId,
  })

  if (!ticket.userId) {
    throw createHttpError(400, 'EMAIL_CODE_INVALID', '双重验证凭据无效')
  }

  const user = await getAuthUserByEmail(context.db, ticket.email)
  assertUserCanAuthenticate(user, {
    allowMissingPassword: true,
  })

  const seedKey = `v1:auth:login-two-factor-seed:${payload.ticketId}`
  const rawSeed = await context.redis.get(seedKey)
  await context.redis.del(seedKey)

  const anonymousSeed = rawSeed
    ? (() => {
        try {
          const parsed = JSON.parse(rawSeed) as { anonymousSeed?: string | null }
          return parsed.anonymousSeed ?? undefined
        }
        catch {
          return undefined
        }
      })()
    : undefined

  return completeAuthenticatedLogin(context, {
    user,
    ...(anonymousSeed ? { anonymousSeed } : {}),
  })
}

export async function handleRegister(context: AuthServiceContext, payload: RegisterBody) {
  const [usernameExists, emailExists] = await Promise.all([
    getAuthUserByUsername(context.db, payload.username),
    getAuthUserByEmail(context.db, payload.email),
  ])

  if (usernameExists && !usernameExists.deletedAt) {
    throw createHttpError(409, 'USERNAME_CONFLICT', '用户名已存在')
  }
  if (emailExists && !emailExists.deletedAt) {
    throw createHttpError(409, 'EMAIL_CONFLICT', '邮箱已被注册')
  }

  await consumeEmailCodeTicket(context.redis, {
    code: payload.verificationCode,
    email: payload.email,
    purpose: 'register',
    ticketId: payload.verificationTicketId,
  })

  const passwordAnonymousHash = resolvePasswordAnonymousHash(context.config, payload)
  const passwordHash = await bcrypt.hash(passwordAnonymousHash, 10)
  const user = await createAuthUser(context.db, {
    email: payload.email,
    nickname: payload.nickname?.trim() || payload.username,
    passwordHash,
    username: payload.username,
  })

  await verifyAuthUserEmail(context.db, {
    userId: user.id,
  })
  user.isVerified = true

  await Promise.all([
    createAuditLog(context.db, {
      action: 'auth.register',
      actorUserId: user.id.toString(),
      entityId: user.id.toString(),
      entityType: 'user',
      metadata: {
        verified: true,
      },
    }),
    createSystemNotification(context.db, {
      body: '账户已创建完成，认证中心现在可以继续完善资料、隐私和通知设置。',
      metadata: {
        link: `${context.config.authCenterBaseUrl}/settings`,
        linkLabel: '前往设置',
      },
      title: '欢迎来到 GoodJob 认证中心',
      userId: user.id.toString(),
    }),
  ])

  return completeAuthenticatedLogin(context, {
    anonymousSeed: passwordAnonymousHash,
    user,
  })
}

export async function handleForgotPassword(context: AuthServiceContext, payload: ForgotPasswordBody) {
  const user = await getAuthUserByAccount(context.db, payload.account)
  assertUserCanAuthenticate(user, {
    allowMissingPassword: true,
    errorMessage: '未找到该账号',
  })

  await consumeEmailCodeTicket(context.redis, {
    code: payload.verificationCode,
    email: user.email,
    purpose: 'forgot_password',
    ticketId: payload.verificationTicketId,
    userId: user.id.toString(),
  })

  const now = new Date()
  const nextResetCount = computeNextDailyCounter({
    dailyLimit: MAX_DAILY_RESET_TIMES,
    lastAt: user.lastPwdResetAt,
    now,
    usedCount: user.pwdResetCount,
  })

  const passwordAnonymousHash = resolvePasswordAnonymousHash(context.config, payload)
  const passwordHash = await bcrypt.hash(passwordAnonymousHash, 10)
  await updateUserPasswordByReset(context.db, {
    lastPwdResetAt: now,
    passwordHash,
    pwdResetCount: nextResetCount,
    userId: user.id,
  })

  await createAuditLog(context.db, {
    action: 'auth.password.reset',
    actorUserId: user.id.toString(),
    entityId: user.id.toString(),
    entityType: 'user',
  })

  return {
    message: '密码已重置，请使用新密码登录',
    success: true,
  }
}

export async function handleChangePasswordFromSession(
  context: AuthServiceContext,
  params: {
    currentPasswordAnonymousHash?: string
    newPasswordAnonymousHash: string
  },
) {
  const current = await getCurrentAuthUser(context, true)
  const user = current.user
  assertUserCanAuthenticate(user, {
    allowMissingPassword: true,
  })

  if (user.passwordHash && params.currentPasswordAnonymousHash) {
    const valid = await bcrypt.compare(params.currentPasswordAnonymousHash, user.passwordHash)
    if (!valid) {
      throw createHttpError(400, 'INVALID_CREDENTIALS', '当前密码错误')
    }
  }
  else if (user.passwordHash) {
    throw createHttpError(400, 'INVALID_REQUEST', '修改密码需要先输入当前密码')
  }

  const now = new Date()
  const nextChangeCount = user.lastPwdChangeAt && isSameDay(user.lastPwdChangeAt, now)
    ? user.pwdChangeCount + 1
    : 1
  const passwordHash = await bcrypt.hash(params.newPasswordAnonymousHash, 10)

  await updateUserPassword(context.db, {
    lastPwdChangeAt: now,
    passwordHash,
    pwdChangeCount: nextChangeCount,
    userId: user.id,
  })

  await createAuditLog(context.db, {
    action: 'auth.password.change',
    actorUserId: user.id.toString(),
    entityId: user.id.toString(),
    entityType: 'user',
  })

  return {
    success: true,
  }
}

export async function handleMe(context: AuthServiceContext) {
  const current = await getCurrentAuthUser(context)
  if (!current) {
    return null
  }

  return {
    session: current.session,
    user: toSessionUser(current.user),
  }
}

export async function handleRefresh(context: AuthServiceContext) {
  const current = await getCurrentAuthUser(context, true)
  const session = await refreshSession({
    config: context.config,
    redis: context.redis,
    request: context.request,
    response: context.response,
  })

  return {
    session: session ?? current.session,
    user: toSessionUser(current.user),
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

export { verifyAnonymousToken }
