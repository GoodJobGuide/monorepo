import type { Redis } from 'ioredis'
import type { AuthServiceConfig } from '../config'

import { createHttpError } from '../http'
import {
  createCaptchaText,
  createNumericCode,
  createOpaqueToken,
  hashToken,
} from './crypto'

export type EmailCodePurpose
  = | 'change_email'
    | 'delete_account'
    | 'disable_two_factor'
    | 'enable_two_factor'
    | 'forgot_password'
    | 'login_two_factor'
    | 'password_reset'
    | 'register'

export interface EmailCodeTicketPayload {
  account?: string
  email: string
  expiresAt?: string
  nextEmail?: string
  purpose: EmailCodePurpose
  userId?: string
}

function buildCaptchaRedisKey(challengeId: string) {
  return `v1:auth:captcha:${challengeId}`
}

function buildEmailCodeTicketRedisKey(ticketId: string) {
  return `v1:auth:email-ticket:${ticketId}`
}

function buildEmailCooldownRedisKey(purpose: EmailCodePurpose, email: string) {
  return `v1:auth:email-cooldown:${purpose}:${email.toLowerCase()}`
}

function buildEmailDailyLimitRedisKey(purpose: EmailCodePurpose, email: string, dayKey: string) {
  return `v1:auth:email-daily:${purpose}:${email.toLowerCase()}:${dayKey}`
}

function buildCaptchaSvg(text: string) {
  const letters = text.split('')
  const glyphs = letters.map((letter, index) => {
    const x = 22 + index * 22
    const y = 28 + (index % 2 === 0 ? 0 : 4)
    const rotation = index % 2 === 0 ? -9 : 11
    return `<text x="${x}" y="${y}" font-size="22" transform="rotate(${rotation} ${x} ${y})">${letter}</text>`
  }).join('')

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="132" height="44" viewBox="0 0 132 44" fill="none">
  <rect width="132" height="44" rx="12" fill="#ecf5ef" />
  <path d="M12 34C28 10 44 10 60 34S92 58 120 14" stroke="#9ccbb0" stroke-width="2" opacity="0.65" />
  <path d="M6 18C30 40 48 4 74 26S104 34 124 8" stroke="#0cab55" stroke-width="1.5" opacity="0.5" />
  <g fill="#15592f" font-family="monospace" font-weight="700">
    ${glyphs}
  </g>
</svg>`.trim()
}

function toDayKey(date: Date) {
  return `${date.getUTCFullYear()}${String(date.getUTCMonth() + 1).padStart(2, '0')}${String(date.getUTCDate()).padStart(2, '0')}`
}

export function maskEmail(email: string) {
  const [local = '', domain = ''] = email.split('@')
  if (!local || !domain) {
    return email
  }

  if (local.length <= 2) {
    return `${local[0] ?? '*'}*@${domain}`
  }

  return `${local.slice(0, 2)}***${local.slice(-1)}@${domain}`
}

export async function createCaptchaChallenge(
  redis: Redis,
  config: AuthServiceConfig,
) {
  const challengeId = createOpaqueToken('captcha')
  const answer = createCaptchaText()
  const expiresAt = new Date(Date.now() + config.captchaTtlSeconds * 1000)

  await redis.set(
    buildCaptchaRedisKey(challengeId),
    JSON.stringify({
      answerHash: hashToken(answer.toLowerCase()),
      expiresAt: expiresAt.toISOString(),
    }),
    'EX',
    config.captchaTtlSeconds,
  )

  return {
    challengeId,
    expiresAt: expiresAt.toISOString(),
    svg: buildCaptchaSvg(answer),
  }
}

export async function verifyCaptchaChallenge(
  redis: Redis,
  challengeId: string,
  answer: string,
) {
  const raw = await redis.get(buildCaptchaRedisKey(challengeId))
  if (!raw) {
    throw createHttpError(400, 'CAPTCHA_EXPIRED', '图片验证码已失效，请刷新后重试')
  }

  let payload: {
    answerHash: string
    expiresAt: string
  }

  try {
    payload = JSON.parse(raw) as {
      answerHash: string
      expiresAt: string
    }
  }
  catch {
    await redis.del(buildCaptchaRedisKey(challengeId))
    throw createHttpError(400, 'CAPTCHA_INVALID', '图片验证码校验失败')
  }

  if (new Date(payload.expiresAt).getTime() <= Date.now()) {
    await redis.del(buildCaptchaRedisKey(challengeId))
    throw createHttpError(400, 'CAPTCHA_EXPIRED', '图片验证码已失效，请刷新后重试')
  }

  if (hashToken(answer.trim().toLowerCase()) !== payload.answerHash) {
    throw createHttpError(400, 'CAPTCHA_INVALID', '图片验证码错误')
  }

  await redis.del(buildCaptchaRedisKey(challengeId))
}

export async function issueEmailCodeTicket(
  redis: Redis,
  config: AuthServiceConfig,
  payload: EmailCodeTicketPayload,
) {
  const now = new Date()
  const dayKey = toDayKey(now)
  const cooldownKey = buildEmailCooldownRedisKey(payload.purpose, payload.email)
  const dailyKey = buildEmailDailyLimitRedisKey(payload.purpose, payload.email, dayKey)
  const [cooldownExists, dailyUsed] = await Promise.all([
    redis.exists(cooldownKey),
    redis.get(dailyKey),
  ])

  if (cooldownExists) {
    throw createHttpError(429, 'EMAIL_CODE_TOO_FREQUENT', `验证码发送过于频繁，请 ${config.emailCodeCooldownSeconds} 秒后再试`)
  }

  const usedCount = Number(dailyUsed ?? '0')
  if (usedCount >= config.emailCodeDailyLimit) {
    throw createHttpError(429, 'EMAIL_CODE_DAILY_LIMIT', `今日验证码发送次数已达上限（${config.emailCodeDailyLimit} 次）`)
  }

  const code = createNumericCode(6)
  const ticketId = createOpaqueToken('email')
  const expiresAt = new Date(now.getTime() + config.emailCodeTtlSeconds * 1000)

  await redis.multi()
    .set(
      buildEmailCodeTicketRedisKey(ticketId),
      JSON.stringify({
        ...payload,
        attempts: 0,
        codeHash: hashToken(code),
        expiresAt: expiresAt.toISOString(),
      }),
      'EX',
      config.emailCodeTtlSeconds,
    )
    .set(cooldownKey, '1', 'EX', config.emailCodeCooldownSeconds)
    .incr(dailyKey)
    .expire(dailyKey, 60 * 60 * 24 * 2)
    .exec()

  return {
    code,
    emailMasked: maskEmail(payload.email),
    expiresAt: expiresAt.toISOString(),
    ticketId,
  }
}

export async function consumeEmailCodeTicket(
  redis: Redis,
  params: {
    code: string
    email?: string
    purpose: EmailCodePurpose
    ticketId: string
    userId?: string
  },
) {
  const key = buildEmailCodeTicketRedisKey(params.ticketId)
  const raw = await redis.get(key)
  if (!raw) {
    throw createHttpError(400, 'EMAIL_CODE_EXPIRED', '邮箱验证码已失效，请重新获取')
  }

  let payload: EmailCodeTicketPayload & {
    attempts: number
    codeHash: string
  }

  try {
    payload = JSON.parse(raw) as EmailCodeTicketPayload & {
      attempts: number
      codeHash: string
    }
  }
  catch {
    await redis.del(key)
    throw createHttpError(400, 'EMAIL_CODE_INVALID', '邮箱验证码无效')
  }

  if (payload.purpose !== params.purpose) {
    throw createHttpError(400, 'EMAIL_CODE_INVALID', '邮箱验证码用途不匹配')
  }
  if (params.email && payload.email.toLowerCase() !== params.email.trim().toLowerCase()) {
    throw createHttpError(400, 'EMAIL_CODE_INVALID', '邮箱验证码与目标邮箱不匹配')
  }
  if (params.userId && payload.userId !== params.userId) {
    throw createHttpError(400, 'EMAIL_CODE_INVALID', '邮箱验证码与当前账号不匹配')
  }

  const normalizedCode = params.code.trim()
  if (!normalizedCode || hashToken(normalizedCode) !== payload.codeHash) {
    const attempts = payload.attempts + 1
    if (attempts >= 5) {
      await redis.del(key)
    }
    else {
      await redis.set(key, JSON.stringify({
        ...payload,
        attempts,
      }), 'KEEPTTL')
    }
    throw createHttpError(400, 'EMAIL_CODE_INVALID', '邮箱验证码错误')
  }

  await redis.del(key)
  return payload
}
