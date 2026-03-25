import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'

export interface CommunityServiceConfig {
  anonymousTokenTtlSeconds: number
  authCookieDomain?: string
  authCookieName: string
  authCookieSecure: boolean
  corsAllowPrivateNetwork: boolean
  databaseUrl: string
  host: string
  port: number
  redisUrl: string
  sessionTtlSeconds: number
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
    path.resolve(monorepoRoot, 'services/community/.env.local'),
    path.resolve(monorepoRoot, 'services/community/.env'),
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
  const port = Number(process.env.PORT ?? process.env.COMMUNITY_SERVICE_PORT ?? '14200')
  return Number.isFinite(port) ? port : 14200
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

export function getCommunityServiceConfig(): CommunityServiceConfig {
  const authCookieDomain = process.env.AUTH_COOKIE_DOMAIN?.trim() || undefined

  const baseConfig: CommunityServiceConfig = {
    anonymousTokenTtlSeconds: readNumber(process.env.AUTH_ANONYMOUS_TOKEN_TTL_SECONDS, 60 * 60 * 24 * 7),
    authCookieName: process.env.AUTH_COOKIE_NAME ?? 'gj_sid',
    authCookieSecure: readBoolean(process.env.AUTH_COOKIE_SECURE, false),
    corsAllowPrivateNetwork: readBoolean(process.env.CORS_ALLOW_PRIVATE_NETWORK, true),
    databaseUrl: process.env.DATABASE_URL ?? '',
    host: process.env.HOST ?? process.env.COMMUNITY_SERVICE_HOST ?? '0.0.0.0',
    port: readPort(),
    redisUrl: process.env.REDIS_URL ?? 'redis://127.0.0.1:6379',
    sessionTtlSeconds: readNumber(process.env.AUTH_SESSION_TTL_SECONDS, 60 * 60 * 24 * 30),
  }

  if (authCookieDomain) {
    return {
      ...baseConfig,
      authCookieDomain,
    }
  }

  return baseConfig
}
