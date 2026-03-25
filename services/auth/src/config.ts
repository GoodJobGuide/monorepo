import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'

export interface AuthServiceConfig {
  anonymousTokenTtlSeconds: number
  anonymousFrontendSalt: string
  authCookieDomain?: string
  authCookieName: string
  authCookieSecure: boolean
  authCenterBaseUrl: string
  captchaTtlSeconds: number
  corsAllowPrivateNetwork: boolean
  databaseUrl: string
  emailCodeCooldownSeconds: number
  emailCodeDailyLimit: number
  emailCodeTtlSeconds: number
  emailFrom: string
  host: string
  oauthProviders: Record<'github' | 'google', AuthOAuthProviderConfig | null>
  oauthStateTtlSeconds: number
  port: number
  redisUrl: string
  sessionTtlSeconds: number
  smtpUrl: string
  twoFactorTicketTtlSeconds: number
}

export interface AuthOAuthProviderConfig {
  authorizeUrl: string
  clientId: string
  clientSecret: string
  emailsUrl?: string
  scope: string[]
  tokenUrl: string
  userInfoUrl: string
}

const NEWLINE_PATTERN = /\r?\n/u

function parseEnvLine(line: string) {
  const trimmed = line.trim()
  if (!trimmed || trimmed.startsWith('#')) {
    return null
  }

  const separatorIndex = trimmed.indexOf('=')
  if (separatorIndex <= 0) {
    return null
  }

  const key = trimmed.slice(0, separatorIndex).trim()
  if (!key) {
    return null
  }

  let value = trimmed.slice(separatorIndex + 1).trim()
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith('\'') && value.endsWith('\''))) {
    value = value.slice(1, -1)
  }
  return {
    key,
    value,
  }
}

function loadLocalEnvFiles() {
  const monorepoRoot = path.resolve(__dirname, '../../..')
  const candidatePaths = [
    path.resolve(monorepoRoot, '.env.local'),
    path.resolve(monorepoRoot, '.env'),
    path.resolve(monorepoRoot, 'services/auth/.env.local'),
    path.resolve(monorepoRoot, 'services/auth/.env'),
    path.resolve(monorepoRoot, 'apps/community/.env.local'),
    path.resolve(monorepoRoot, 'apps/community/.env'),
  ]

  for (const filePath of candidatePaths) {
    if (!existsSync(filePath)) {
      continue
    }

    const raw = readFileSync(filePath, 'utf8')
    for (const line of raw.split(NEWLINE_PATTERN)) {
      const parsed = parseEnvLine(line)
      if (!parsed) {
        continue
      }
      const existingValue = process.env[parsed.key]
      if (existingValue !== undefined && existingValue.trim() !== '') {
        continue
      }
      process.env[parsed.key] = parsed.value
    }
  }
}

loadLocalEnvFiles()

function readPort() {
  const port = Number(process.env.PORT ?? process.env.AUTH_SERVICE_PORT ?? '14100')
  return Number.isFinite(port) ? port : 14100
}

function readNumber(value: string | undefined, fallback: number) {
  if (!value) {
    return fallback
  }

  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

function readBoolean(value: string | undefined, fallback: boolean) {
  if (!value) {
    return fallback
  }

  return ['1', 'true', 'yes', 'on'].includes(value.toLowerCase())
}

function readOauthProviderConfig(provider: 'github' | 'google'): AuthOAuthProviderConfig | null {
  const prefix = `AUTH_${provider.toUpperCase()}`
  const clientId = process.env[`${prefix}_CLIENT_ID`]?.trim() ?? ''
  const clientSecret = process.env[`${prefix}_CLIENT_SECRET`]?.trim() ?? ''

  if (!clientId || !clientSecret) {
    return null
  }

  if (provider === 'google') {
    return {
      authorizeUrl: process.env.AUTH_GOOGLE_AUTHORIZE_URL?.trim() || 'https://accounts.google.com/o/oauth2/v2/auth',
      clientId,
      clientSecret,
      scope: ['openid', 'email', 'profile'],
      tokenUrl: process.env.AUTH_GOOGLE_TOKEN_URL?.trim() || 'https://oauth2.googleapis.com/token',
      userInfoUrl: process.env.AUTH_GOOGLE_USERINFO_URL?.trim() || 'https://openidconnect.googleapis.com/v1/userinfo',
    }
  }

  return {
    authorizeUrl: process.env.AUTH_GITHUB_AUTHORIZE_URL?.trim() || 'https://github.com/login/oauth/authorize',
    clientId,
    clientSecret,
    emailsUrl: process.env.AUTH_GITHUB_EMAILS_URL?.trim() || 'https://api.github.com/user/emails',
    scope: ['read:user', 'user:email'],
    tokenUrl: process.env.AUTH_GITHUB_TOKEN_URL?.trim() || 'https://github.com/login/oauth/access_token',
    userInfoUrl: process.env.AUTH_GITHUB_USERINFO_URL?.trim() || 'https://api.github.com/user',
  }
}

export function getAuthServiceConfig(): AuthServiceConfig {
  const authCookieDomain = process.env.AUTH_COOKIE_DOMAIN?.trim() || undefined
  const emailFrom = process.env.AUTH_EMAIL_FROM?.trim() || ''
  const smtpUrl = process.env.AUTH_SMTP_URL?.trim() || process.env.SMTP_URL?.trim() || ''

  if (!emailFrom || !smtpUrl) {
    throw new Error('必须提供 AUTH_EMAIL_FROM 和 AUTH_SMTP_URL（SMTP 邮件发送配置）')
  }

  const baseConfig: AuthServiceConfig = {
    anonymousTokenTtlSeconds: readNumber(process.env.AUTH_ANONYMOUS_TOKEN_TTL_SECONDS, 60 * 60 * 24 * 7),
    anonymousFrontendSalt: process.env.AUTH_ANONYMOUS_FRONTEND_SALT ?? 'goodjob-community-front-salt-v1',
    authCookieName: process.env.AUTH_COOKIE_NAME ?? 'gj_sid',
    authCookieSecure: readBoolean(process.env.AUTH_COOKIE_SECURE, false),
    authCenterBaseUrl: process.env.AUTH_CENTER_BASE_URL?.trim() || 'http://localhost:13100',
    captchaTtlSeconds: readNumber(process.env.AUTH_CAPTCHA_TTL_SECONDS, 60 * 5),
    corsAllowPrivateNetwork: readBoolean(process.env.CORS_ALLOW_PRIVATE_NETWORK, true),
    databaseUrl: process.env.DATABASE_URL ?? '',
    emailCodeCooldownSeconds: readNumber(process.env.AUTH_EMAIL_CODE_COOLDOWN_SECONDS, 60),
    emailCodeDailyLimit: readNumber(process.env.AUTH_EMAIL_CODE_DAILY_LIMIT, 3),
    emailCodeTtlSeconds: readNumber(process.env.AUTH_EMAIL_CODE_TTL_SECONDS, 60 * 10),
    emailFrom,
    host: process.env.HOST ?? process.env.AUTH_SERVICE_HOST ?? '0.0.0.0',
    oauthProviders: {
      github: readOauthProviderConfig('github'),
      google: readOauthProviderConfig('google'),
    },
    oauthStateTtlSeconds: readNumber(process.env.AUTH_OAUTH_STATE_TTL_SECONDS, 60 * 10),
    port: readPort(),
    redisUrl: process.env.REDIS_URL ?? 'redis://127.0.0.1:6379',
    sessionTtlSeconds: readNumber(process.env.AUTH_SESSION_TTL_SECONDS, 60 * 60 * 24 * 30),
    smtpUrl,
    twoFactorTicketTtlSeconds: readNumber(process.env.AUTH_TWO_FACTOR_TTL_SECONDS, 60 * 10),
  }

  if (authCookieDomain) {
    return {
      ...baseConfig,
      authCookieDomain,
    }
  }

  return baseConfig
}
