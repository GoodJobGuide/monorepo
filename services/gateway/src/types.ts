import type { IncomingMessage } from 'node:http'

export type AccessMode = 'admin' | 'anonymous' | 'internal' | 'login' | 'public'
export type UpstreamName = 'ai' | 'analyze' | 'auth' | 'chat' | 'community' | 'data' | 'oss'
export type RateLimitDimension = 'admin' | 'anonymous' | 'device' | 'ip' | 'method' | 'path' | 'user'

export interface UpstreamTarget {
  baseUrl: string
  name: UpstreamName
  prefix: string
  stripPrefix: boolean
  timeoutMs: number
}

export interface RouteResolveResult {
  pathnameForUpstream: string
  target: UpstreamTarget
}

export interface RateLimitPolicy {
  dimensions: RateLimitDimension[]
  key: string
  max: number
  windowSeconds: number
}

export interface ResolvedRoutePolicy {
  accessMode: AccessMode
  rateLimits: RateLimitPolicy[]
}

export interface RequestContext {
  clientType: string
  deviceId: string | null
  ip: string
  locale: string | null
  method: string
  pathname: string
  realIp: string
  referer: string | null
  requestId: string
  traceId: string
  userAgent: string | null
}

export interface LoginIdentity {
  sessionId: string
  userId: string
}

export interface AnonymousIdentity {
  anonymousId: string
  identityId: string
  token: string
}

export interface AdminIdentity {
  adminId: string
  roles: string[]
}

export interface AuthIdentity {
  accessMode: AccessMode
  admin: AdminIdentity | null
  anonymous: AnonymousIdentity | null
  login: LoginIdentity | null
}

export interface AnonymousVerifyResult {
  actived: boolean
  anonymousId: string
  identityId: string
  ok: boolean
}

export interface GatewayAuthContext {
  request: IncomingMessage
  requestContext: RequestContext
}
