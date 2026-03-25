import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'

export interface AnalyzeServiceConfig {
  databaseUrl: string
  host: string
  port: number
  redisUrl: string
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
    path.resolve(monorepoRoot, 'services/analyze/.env.local'),
    path.resolve(monorepoRoot, 'services/analyze/.env'),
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
  const port = Number(process.env.PORT ?? process.env.ANALYZE_SERVICE_PORT ?? '14500')
  return Number.isFinite(port) ? port : 14500
}

export function getAnalyzeServiceConfig(): AnalyzeServiceConfig {
  return {
    databaseUrl: process.env.DATABASE_URL ?? '',
    host: process.env.HOST ?? process.env.ANALYZE_SERVICE_HOST ?? '0.0.0.0',
    port: readPort(),
    redisUrl: process.env.ANALYZE_REDIS_URL ?? process.env.REDIS_URL ?? 'redis://127.0.0.1:6379',
  }
}
