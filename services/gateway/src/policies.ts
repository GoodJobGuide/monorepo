import type { RateLimitPolicy, ResolvedRoutePolicy, UpstreamName } from './types'

const PUBLIC_HIGH_RISK_LIMITS: RateLimitPolicy[] = [
  {
    dimensions: ['ip', 'path'],
    key: 'public-high-risk',
    max: 20,
    windowSeconds: 60,
  },
]

const LOGIN_DEFAULT_LIMITS: RateLimitPolicy[] = [
  {
    dimensions: ['user', 'path'],
    key: 'login-user',
    max: 200,
    windowSeconds: 60,
  },
  {
    dimensions: ['ip', 'path'],
    key: 'login-ip',
    max: 600,
    windowSeconds: 60,
  },
]

const ANONYMOUS_WRITE_LIMITS: RateLimitPolicy[] = [
  {
    dimensions: ['anonymous', 'path'],
    key: 'anonymous-write',
    max: 60,
    windowSeconds: 60,
  },
  {
    dimensions: ['ip', 'path'],
    key: 'anonymous-write-ip',
    max: 120,
    windowSeconds: 60,
  },
]

const INTERNAL_LIMITS: RateLimitPolicy[] = [
  {
    dimensions: ['ip', 'path'],
    key: 'internal-ip',
    max: 600,
    windowSeconds: 60,
  },
]

const SEARCH_LIMITS: RateLimitPolicy[] = [
  {
    dimensions: ['ip', 'path', 'method'],
    key: 'search-ip',
    max: 60,
    windowSeconds: 60,
  },
]

const PUBLIC_DEFAULT_LIMITS: RateLimitPolicy[] = [
  {
    dimensions: ['ip', 'path'],
    key: 'public-default',
    max: 800,
    windowSeconds: 60,
  },
]

const PUBLIC_COMMUNITY_PATTERNS = [
  /^\/community\/health$/u,
  /^\/community\/api\/v1\/bootstrap$/u,
  /^\/community\/api\/v1\/boards$/u,
  /^\/community\/api\/v1\/regions$/u,
  /^\/community\/api\/v1\/industries$/u,
  /^\/community\/api\/v1\/tags$/u,
  /^\/community\/api\/v1\/feed$/u,
  /^\/community\/api\/v1\/posts\/[^/]+$/u,
  /^\/community\/api\/v1\/search$/u,
  /^\/community\/api\/v1\/search\/suggest$/u,
  /^\/community\/api\/v1\/search\/hot$/u,
  /^\/community\/api\/v1\/discovery\/boards(?:\/[^/]+)?$/u,
  /^\/community\/api\/v1\/discovery\/industries(?:\/[^/]+)?$/u,
  /^\/community\/api\/v1\/discovery\/regions(?:\/[^/]+)?$/u,
  /^\/community\/api\/v1\/discovery\/companies(?:\/[^/]+)?$/u,
  /^\/community\/api\/v1\/discovery\/circles(?:\/[^/]+)?$/u,
  /^\/community\/api\/v1\/users\/[^/]+\/home$/u,
  /^\/community\/api\/v1\/circle-themes$/u,
  /^\/community\/api\/v1\/posts\/[^/]+\/poll$/u,
]

const AUTH_PUBLIC_PATTERNS = [
  /^\/auth\/health$/u,
  /^\/auth\/api\/v1\/auth\/bootstrap$/u,
  /^\/auth\/api\/v1\/auth\/me$/u,
  /^\/auth\/api\/v1\/auth\/login$/u,
  /^\/auth\/api\/v1\/auth\/login\/2fa$/u,
  /^\/auth\/api\/v1\/auth\/register$/u,
  /^\/auth\/api\/v1\/auth\/forgot-password$/u,
  /^\/auth\/api\/v1\/auth\/send-code$/u,
  /^\/auth\/api\/v1\/auth\/oauth\/(?:google|github)\/start$/u,
  /^\/auth\/api\/v1\/auth\/oauth\/(?:google|github)\/callback$/u,
]

const AUTH_LOGIN_PATTERNS = [
  /^\/auth\/api\/v1\/auth\/refresh$/u,
  /^\/auth\/api\/v1\/auth\/logout$/u,
  /^\/auth\/api\/v1\/auth\/anonymous\/verify$/u,
  /^\/auth\/api\/v1\/auth\/settings(?:\/.*)?$/u,
  /^\/auth\/api\/v1\/auth\/history$/u,
  /^\/auth\/api\/v1\/auth\/notifications\/read-all$/u,
]

const COMMUNITY_AUTH_PUBLIC_PATTERNS = [
  /^\/community\/api\/v1\/auth\/login$/u,
  /^\/community\/api\/v1\/auth\/register$/u,
  /^\/community\/api\/v1\/auth\/forgot-password$/u,
]

const COMMUNITY_AUTH_LOGIN_PATTERNS = [
  /^\/community\/api\/v1\/auth\/me$/u,
  /^\/community\/api\/v1\/auth\/logout$/u,
  /^\/community\/api\/v1\/auth\/anonymous\/verify$/u,
]

const COMMUNITY_POLICY_PUBLIC_PATTERNS = [
  /^\/community\/api\/v1\/policy\/requests$/u,
]

const ANONYMOUS_COMMUNITY_WRITE_PATTERNS: RegExp[] = []

const LOGIN_COMMUNITY_WRITE_PATTERNS = [
  // 帖子 CRUD
  /\/community\/api\/v1\/posts$/u,
  /\/community\/api\/v1\/posts\/[^/]+$/u,
  /\/community\/api\/v1\/posts\/[^/]+\/comments/u,
  /\/community\/api\/v1\/posts\/[^/]+\/(?:like|dislike|vote|favorite|interactions|report)/u,
  /\/community\/api\/v1\/posts\/interactions\/batch/u,
  // 评论 CRUD + 互动
  /\/community\/api\/v1\/comments\/[^/]+$/u,
  /\/community\/api\/v1\/comments\/[^/]+\/reply/u,
  /\/community\/api\/v1\/comments\/[^/]+\/(?:like|dislike|interactions|report)/u,
  /\/community\/api\/v1\/comments\/reactions\/batch/u,
  // 关注 / 举报 / 标签 / 圈子
  /\/community\/api\/v1\/follow$/u,
  /\/community\/api\/v1\/reports$/u,
  /\/community\/api\/v1\/tags$/u,
  /\/community\/api\/v1\/circles/u,
]

const SEARCH_PATH_PATTERN = /\/(?:search|suggest)/u

function isPublicCommunityPath(pathname: string, method: string) {
  if (method !== 'GET' && method !== 'HEAD') {
    return false
  }

  return PUBLIC_COMMUNITY_PATTERNS.some(pattern => pattern.test(pathname))
}

function isAuthPublicPath(pathname: string) {
  return AUTH_PUBLIC_PATTERNS.some(pattern => pattern.test(pathname))
}

function isAuthLoginPath(pathname: string) {
  return AUTH_LOGIN_PATTERNS.some(pattern => pattern.test(pathname))
}

function isCommunityAuthPublicPath(pathname: string) {
  return COMMUNITY_AUTH_PUBLIC_PATTERNS.some(pattern => pattern.test(pathname))
}

function isCommunityAuthLoginPath(pathname: string) {
  return COMMUNITY_AUTH_LOGIN_PATTERNS.some(pattern => pattern.test(pathname))
}

function isCommunityPolicyPublicPath(pathname: string) {
  return COMMUNITY_POLICY_PUBLIC_PATTERNS.some(pattern => pattern.test(pathname))
}

function isAnonymousCommunityWrite(pathname: string, method: string) {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    return false
  }
  return ANONYMOUS_COMMUNITY_WRITE_PATTERNS.some(pattern => pattern.test(pathname))
}

function isLoginCommunityWrite(pathname: string, method: string) {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    return false
  }
  return LOGIN_COMMUNITY_WRITE_PATTERNS.some(pattern => pattern.test(pathname))
}

function isSearchPath(pathname: string) {
  return SEARCH_PATH_PATTERN.test(pathname)
}

function resolveForAuth(pathname: string): ResolvedRoutePolicy {
  if (isAuthPublicPath(pathname)) {
    return {
      accessMode: 'public',
      rateLimits: PUBLIC_HIGH_RISK_LIMITS,
    }
  }

  if (isAuthLoginPath(pathname)) {
    return {
      accessMode: 'login',
      rateLimits: LOGIN_DEFAULT_LIMITS,
    }
  }

  return {
    accessMode: 'login',
    rateLimits: LOGIN_DEFAULT_LIMITS,
  }
}

function resolveForCommunity(pathname: string, method: string): ResolvedRoutePolicy {
  if (isCommunityAuthPublicPath(pathname)) {
    return {
      accessMode: 'public',
      rateLimits: PUBLIC_HIGH_RISK_LIMITS,
    }
  }
  if (isCommunityAuthLoginPath(pathname)) {
    return {
      accessMode: 'login',
      rateLimits: LOGIN_DEFAULT_LIMITS,
    }
  }
  if (isCommunityPolicyPublicPath(pathname)) {
    return {
      accessMode: 'public',
      rateLimits: PUBLIC_HIGH_RISK_LIMITS,
    }
  }
  if (isPublicCommunityPath(pathname, method)) {
    return {
      accessMode: 'public',
      rateLimits: isSearchPath(pathname) ? SEARCH_LIMITS : PUBLIC_DEFAULT_LIMITS,
    }
  }
  if (isLoginCommunityWrite(pathname, method)) {
    return {
      accessMode: 'login',
      rateLimits: LOGIN_DEFAULT_LIMITS,
    }
  }
  if (isAnonymousCommunityWrite(pathname, method)) {
    return {
      accessMode: 'anonymous',
      rateLimits: ANONYMOUS_WRITE_LIMITS,
    }
  }
  return {
    accessMode: 'login',
    rateLimits: LOGIN_DEFAULT_LIMITS,
  }
}

function resolveForAnalyze(pathname: string): ResolvedRoutePolicy {
  if (pathname.includes('/internal/')) {
    return {
      accessMode: 'internal',
      rateLimits: INTERNAL_LIMITS,
    }
  }
  // 事件上报端点 — public 但限流
  if (pathname.includes('/events')) {
    return {
      accessMode: 'public',
      rateLimits: [{ key: 'analytics-ingest', max: 120, windowSeconds: 60, dimensions: ['ip', 'path'] }],
    }
  }
  // 统计查询和用户画像 — 需登录
  if (pathname.includes('/stats/') || pathname.includes('/users/')) {
    return {
      accessMode: 'login',
      rateLimits: LOGIN_DEFAULT_LIMITS,
    }
  }
  return {
    accessMode: 'login',
    rateLimits: LOGIN_DEFAULT_LIMITS,
  }
}

function resolveForData(pathname: string): ResolvedRoutePolicy {
  if (pathname.includes('/internal/')) {
    return {
      accessMode: 'internal',
      rateLimits: INTERNAL_LIMITS,
    }
  }
  return {
    accessMode: 'login',
    rateLimits: LOGIN_DEFAULT_LIMITS,
  }
}

const OSS_PUBLIC_PATTERNS = [
  /^\/oss\/health$/u,
]

function resolveForOss(pathname: string): ResolvedRoutePolicy {
  if (OSS_PUBLIC_PATTERNS.some(pattern => pattern.test(pathname))) {
    return {
      accessMode: 'public',
      rateLimits: PUBLIC_DEFAULT_LIMITS,
    }
  }
  return {
    accessMode: 'login',
    rateLimits: LOGIN_DEFAULT_LIMITS,
  }
}

const AI_PUBLIC_PATTERNS = [
  /^\/ai\/health$/u,
  /^\/ai\/api\/v1\/posts\/[^/]+\/summary$/u,
  /^\/ai\/api\/v1\/posts\/[^/]+\/summary\/stream$/u,
  /^\/ai\/api\/v1\/boards\/[^/]+\/aggregation$/u,
  /^\/ai\/api\/v1\/boards\/[^/]+\/aggregation\/stream$/u,
]

const AI_LOGIN_PATTERNS = [
  /^\/ai\/api\/v1\/posts\/[^/]+\/deep-analysis$/u,
]

function resolveForAi(pathname: string, method: string): ResolvedRoutePolicy {
  if (method === 'GET' && AI_PUBLIC_PATTERNS.some(pattern => pattern.test(pathname))) {
    return {
      accessMode: 'public',
      rateLimits: PUBLIC_DEFAULT_LIMITS,
    }
  }
  if (AI_LOGIN_PATTERNS.some(pattern => pattern.test(pathname))) {
    return {
      accessMode: 'login',
      rateLimits: LOGIN_DEFAULT_LIMITS,
    }
  }
  return {
    accessMode: 'login',
    rateLimits: LOGIN_DEFAULT_LIMITS,
  }
}

function resolveForChat(pathname: string): ResolvedRoutePolicy {
  // All chat endpoints require login; unread-channels is a read-heavy path
  if (pathname.startsWith('/api/v1/me/unread-channels')) {
    return {
      accessMode: 'login',
      rateLimits: LOGIN_DEFAULT_LIMITS,
    }
  }
  return {
    accessMode: 'login',
    rateLimits: LOGIN_DEFAULT_LIMITS,
  }
}

export function resolveRoutePolicy(params: {
  method: string
  pathname: string
  upstreamName: UpstreamName
}) {
  switch (params.upstreamName) {
    case 'ai':
      return resolveForAi(params.pathname, params.method)
    case 'auth':
      return resolveForAuth(params.pathname)
    case 'chat':
      return resolveForChat(params.pathname)
    case 'community':
      return resolveForCommunity(params.pathname, params.method)
    case 'analyze':
      return resolveForAnalyze(params.pathname)
    case 'data':
      return resolveForData(params.pathname)
    case 'oss':
      return resolveForOss(params.pathname)
    default:
      return {
        accessMode: 'public',
        rateLimits: PUBLIC_DEFAULT_LIMITS,
      } satisfies ResolvedRoutePolicy
  }
}
