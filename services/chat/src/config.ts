import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'

export interface ChatServiceConfig {
  authCookieName: string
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
    path.resolve(monorepoRoot, 'services/chat/.env.local'),
    path.resolve(monorepoRoot, 'services/chat/.env'),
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
  const port = Number(process.env.CHAT_SERVICE_PORT ?? process.env.PORT ?? '14800')
  return Number.isFinite(port) ? port : 14800
}

function readNumber(value: string | undefined, fallback: number) {
  if (!value) {
    return fallback
  }

  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

export function getChatServiceConfig(): ChatServiceConfig {
  return {
    authCookieName: process.env.AUTH_COOKIE_NAME ?? 'gj_sid',
    databaseUrl: process.env.DATABASE_URL ?? '',
    host: process.env.HOST ?? process.env.CHAT_SERVICE_HOST ?? '0.0.0.0',
    port: readPort(),
    redisUrl: process.env.REDIS_URL ?? 'redis://127.0.0.1:6379',
    sessionTtlSeconds: readNumber(process.env.AUTH_SESSION_TTL_SECONDS, 60 * 60 * 24 * 30),
  }
}
