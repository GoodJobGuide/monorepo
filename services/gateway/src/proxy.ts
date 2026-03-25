import type { IncomingMessage, ServerResponse } from 'node:http'
import type { AuthIdentity, RequestContext } from './types'
import { Buffer } from 'node:buffer'
import { request as httpRequest } from 'node:http'

import { createGatewayError } from './errors'

const HOP_BY_HOP_HEADERS = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
  'host',
  'content-length',
])

const SENSITIVE_IDENTITY_HEADERS = new Set([
  'x-user-id',
  'x-user-roles',
  'x-anonymous-id',
  'x-anonymous-identity-id',
  'x-admin-id',
  'x-admin-roles',
  'x-auth-mode',
  'x-request-id',
  'x-trace-id',
  'x-client-type',
  'x-client-language',
  'x-client-region',
  'x-real-ip',
])

function getHeaderValue(raw: string | string[] | undefined) {
  if (Array.isArray(raw)) {
    return raw.join(', ')
  }
  return raw
}

function buildForwardedHeaders(params: {
  auth: AuthIdentity
  request: IncomingMessage
  requestContext: RequestContext
}) {
  const headers = new Headers()

  for (const [key, value] of Object.entries(params.request.headers)) {
    const normalized = key.toLowerCase()
    if (HOP_BY_HOP_HEADERS.has(normalized) || SENSITIVE_IDENTITY_HEADERS.has(normalized)) {
      continue
    }
    const resolved = getHeaderValue(value)
    if (!resolved) {
      continue
    }
    headers.set(normalized, resolved)
  }

  headers.set('x-request-id', params.requestContext.requestId)
  headers.set('x-trace-id', params.requestContext.traceId)
  headers.set('x-client-type', params.requestContext.clientType)
  headers.set('x-client-language', params.requestContext.locale ?? '')
  headers.set('x-real-ip', params.requestContext.realIp)
  headers.set('x-auth-mode', params.auth.accessMode)

  if (params.auth.login?.userId) {
    headers.set('x-user-id', params.auth.login.userId)
  }
  if (params.auth.anonymous?.anonymousId) {
    headers.set('x-anonymous-id', params.auth.anonymous.anonymousId)
  }
  if (params.auth.anonymous?.identityId) {
    headers.set('x-anonymous-identity-id', params.auth.anonymous.identityId)
  }
  if (params.auth.admin?.adminId) {
    headers.set('x-admin-id', params.auth.admin.adminId)
    headers.set('x-admin-roles', params.auth.admin.roles.join(','))
  }

  const forwardedFor = getHeaderValue(params.request.headers['x-forwarded-for'])
  const nextForwardedFor = forwardedFor
    ? `${forwardedFor}, ${params.requestContext.ip}`
    : params.requestContext.ip
  headers.set('x-forwarded-for', nextForwardedFor)
  headers.set('x-forwarded-host', params.request.headers.host ?? '')
  headers.set('x-forwarded-proto', getHeaderValue(params.request.headers['x-forwarded-proto']) ?? 'http')

  if (!headers.has('accept')) {
    headers.set('accept', 'application/json')
  }

  return headers
}

export function buildUpstreamUrl(baseUrl: string, pathnameForUpstream: string, search: string) {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl
  const normalizedPath = pathnameForUpstream.startsWith('/') ? pathnameForUpstream : `/${pathnameForUpstream}`
  return `${normalizedBase}${normalizedPath}${search}`
}

export async function proxyToUpstream(params: {
  auth: AuthIdentity
  bodyBuffer: Buffer | null
  method: string
  request: IncomingMessage
  requestContext: RequestContext
  timeoutMs: number
  upstreamUrl: string
}): Promise<{
  body: Buffer
  headers: Headers
  status: number
}> {
  const controller = new AbortController()
  const timer = setTimeout(() => {
    controller.abort()
  }, params.timeoutMs)

  try {
    const response = await fetch(params.upstreamUrl, {
      body: params.bodyBuffer,
      headers: buildForwardedHeaders({
        auth: params.auth,
        request: params.request,
        requestContext: params.requestContext,
      }),
      method: params.method,
      redirect: 'manual',
      signal: controller.signal,
    })

    const arrayBuffer = await response.arrayBuffer()
    return {
      body: Buffer.from(arrayBuffer),
      headers: response.headers,
      status: response.status,
    }
  }
  catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw createGatewayError(504, 'UPSTREAM_TIMEOUT', '上游服务超时')
    }
    throw createGatewayError(503, 'SERVICE_UNAVAILABLE', '上游服务不可用')
  }
  finally {
    clearTimeout(timer)
  }
}

export function isStreamingRequest(request: IncomingMessage): boolean {
  const accept = request.headers.accept ?? ''
  return accept.includes('text/event-stream')
}

export function proxyToUpstreamStream(params: {
  auth: AuthIdentity
  method: string
  request: IncomingMessage
  requestContext: RequestContext
  response: ServerResponse
  upstreamUrl: string
}): void {
  const url = new URL(params.upstreamUrl)
  const headers = buildForwardedHeaders({
    auth: params.auth,
    request: params.request,
    requestContext: params.requestContext,
  })

  const headerObj: Record<string, string> = {}
  for (const [key, value] of headers.entries()) {
    headerObj[key] = value
  }

  const upstreamReq = httpRequest(
    {
      headers: headerObj,
      hostname: url.hostname,
      method: params.method,
      path: `${url.pathname}${url.search}`,
      port: url.port || undefined,
    },
    (upstreamRes) => {
      const responseHeaders: Record<string, string | string[]> = {}
      for (const [key, rawValue] of Object.entries(upstreamRes.headers)) {
        if (!rawValue || HOP_BY_HOP_HEADERS.has(key.toLowerCase())) {
          continue
        }
        responseHeaders[key] = rawValue
      }

      params.response.writeHead(upstreamRes.statusCode ?? 200, responseHeaders)
      upstreamRes.pipe(params.response)
    },
  )

  params.request.on('close', () => {
    upstreamReq.destroy()
  })

  upstreamReq.on('error', () => {
    if (!params.response.headersSent) {
      params.response.writeHead(502, { 'Content-Type': 'application/json' })
      params.response.end(JSON.stringify({
        error: 'UPSTREAM_ERROR',
        message: '上游服务不可用',
        requestId: params.requestContext.requestId,
      }))
    }
  })

  upstreamReq.end()
}
