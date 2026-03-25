import type { RouteResolveResult, UpstreamName, UpstreamTarget } from './types'
import process from 'node:process'
import { loadLocalEnvFiles } from './env'

loadLocalEnvFiles()

export interface GatewayServiceConfig {
  allowedHosts: Set<string>
  allowedMethods: Set<string>
  allowedOrigins: Set<string>
  anonymousVerifyTimeoutMs: number
  anonymousBlacklist: Set<string>
  authCookieName: string
  corsAllowPrivateNetwork: boolean
  enableOriginRefererCheck: boolean
  host: string
  internalApiKeys: Set<string>
  ipBlacklist: Set<string>
  ipWhitelist: Set<string>
  jsonBodyMaxBytes: number
  port: number
  redisUrl: string
  requestTimeoutMs: number
  uploadBodyMaxBytes: number
  upstreamTargets: UpstreamTarget[]
  userBlacklist: Set<string>
}

function readPort() {
  const value = Number(process.env.PORT ?? process.env.GATEWAY_SERVICE_PORT ?? '14000')
  return Number.isFinite(value) ? value : 14000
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

function readList(raw: string | undefined, fallback: string[] = []) {
  const source = raw?.trim()
  if (!source) {
    return fallback
  }

  return source
    .split(',')
    .map(item => item.trim())
    .filter(Boolean)
}

function createUpstreamTargets(config: {
  aiUrl: string
  analyzeUrl: string
  authUrl: string
  chatUrl: string
  communityUrl: string
  dataUrl: string
  ossUrl: string
  requestTimeoutMs: number
}) {
  return [
    {
      baseUrl: config.aiUrl,
      name: 'ai',
      prefix: '/ai',
      stripPrefix: true,
      timeoutMs: config.requestTimeoutMs,
    },
    {
      baseUrl: config.authUrl,
      name: 'auth',
      prefix: '/auth',
      stripPrefix: true,
      timeoutMs: config.requestTimeoutMs,
    },
    {
      baseUrl: config.communityUrl,
      name: 'community',
      prefix: '/community',
      stripPrefix: true,
      timeoutMs: config.requestTimeoutMs,
    },
    {
      baseUrl: config.analyzeUrl,
      name: 'analyze',
      prefix: '/analyze',
      stripPrefix: true,
      timeoutMs: config.requestTimeoutMs,
    },
    {
      baseUrl: config.chatUrl,
      name: 'chat',
      prefix: '/chat',
      stripPrefix: true,
      timeoutMs: config.requestTimeoutMs,
    },
    {
      baseUrl: config.dataUrl,
      name: 'data',
      prefix: '/data',
      stripPrefix: true,
      timeoutMs: config.requestTimeoutMs,
    },
    {
      baseUrl: config.ossUrl,
      name: 'oss',
      prefix: '/oss',
      stripPrefix: true,
      timeoutMs: config.requestTimeoutMs,
    },
  ] as const satisfies UpstreamTarget[]
}

export function getGatewayServiceConfig(): GatewayServiceConfig {
  const requestTimeoutMs = readNumber(process.env.GATEWAY_UPSTREAM_TIMEOUT_MS, 10_000)

  return {
    allowedHosts: new Set(readList(process.env.GATEWAY_ALLOWED_HOSTS, [
      'localhost',
      '127.0.0.1',
      '0.0.0.0',
      'api.goodjob.guide',
    ])),
    allowedMethods: new Set(readList(process.env.GATEWAY_ALLOWED_METHODS, [
      'GET',
      'HEAD',
      'POST',
      'PUT',
      'PATCH',
      'DELETE',
      'OPTIONS',
    ]).map(item => item.toUpperCase())),
    allowedOrigins: new Set(readList(process.env.GATEWAY_ALLOWED_ORIGINS)),
    anonymousVerifyTimeoutMs: readNumber(process.env.GATEWAY_ANONYMOUS_VERIFY_TIMEOUT_MS, 3_000),
    anonymousBlacklist: new Set(readList(process.env.GATEWAY_ANONYMOUS_BLACKLIST)),
    authCookieName: process.env.AUTH_COOKIE_NAME ?? 'gj_sid',
    corsAllowPrivateNetwork: readBoolean(process.env.CORS_ALLOW_PRIVATE_NETWORK, true),
    enableOriginRefererCheck: readBoolean(process.env.GATEWAY_ENABLE_ORIGIN_CHECK, true),
    host: process.env.HOST ?? process.env.GATEWAY_SERVICE_HOST ?? '0.0.0.0',
    internalApiKeys: new Set(readList(process.env.GATEWAY_INTERNAL_API_KEYS)),
    ipBlacklist: new Set(readList(process.env.GATEWAY_IP_BLACKLIST)),
    ipWhitelist: new Set(readList(process.env.GATEWAY_IP_WHITELIST)),
    jsonBodyMaxBytes: readNumber(process.env.GATEWAY_JSON_BODY_MAX_BYTES, 1024 * 1024),
    port: readPort(),
    redisUrl: process.env.REDIS_URL ?? 'redis://127.0.0.1:6379',
    requestTimeoutMs,
    uploadBodyMaxBytes: readNumber(process.env.GATEWAY_UPLOAD_BODY_MAX_BYTES, 20 * 1024 * 1024),
    upstreamTargets: createUpstreamTargets({
      aiUrl: process.env.GATEWAY_UPSTREAM_AI_URL ?? 'http://127.0.0.1:14700',
      analyzeUrl: process.env.GATEWAY_UPSTREAM_ANALYZE_URL ?? 'http://127.0.0.1:14500',
      authUrl: process.env.GATEWAY_UPSTREAM_AUTH_URL ?? 'http://127.0.0.1:14100',
      chatUrl: process.env.GATEWAY_UPSTREAM_CHAT_URL ?? 'http://127.0.0.1:14800',
      communityUrl: process.env.GATEWAY_UPSTREAM_COMMUNITY_URL ?? 'http://127.0.0.1:14200',
      dataUrl: process.env.GATEWAY_UPSTREAM_DATA_URL ?? 'http://127.0.0.1:14600',
      ossUrl: process.env.GATEWAY_UPSTREAM_OSS_URL ?? 'http://127.0.0.1:14400',
      requestTimeoutMs,
    }),
    userBlacklist: new Set(readList(process.env.GATEWAY_USER_BLACKLIST)),
  }
}

export function resolveUpstreamRoute(config: GatewayServiceConfig, pathname: string): RouteResolveResult | null {
  const target = config.upstreamTargets.find(item => pathname === item.prefix || pathname.startsWith(`${item.prefix}/`))
  if (!target) {
    return null
  }

  if (!target.stripPrefix) {
    return {
      pathnameForUpstream: pathname,
      target,
    }
  }

  const rewritten = pathname.slice(target.prefix.length) || '/'
  return {
    pathnameForUpstream: rewritten.startsWith('/') ? rewritten : `/${rewritten}`,
    target,
  }
}

export function getAuthUpstreamBaseUrl(config: GatewayServiceConfig) {
  return config.upstreamTargets.find(item => item.name === 'auth')?.baseUrl ?? null
}

export function getUpstreamByName(config: GatewayServiceConfig, name: UpstreamName) {
  return config.upstreamTargets.find(item => item.name === name) ?? null
}
