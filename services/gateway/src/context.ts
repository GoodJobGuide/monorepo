import type { IncomingMessage, ServerResponse } from 'node:http'
import type { RequestContext } from './types'
import { randomUUID } from 'node:crypto'
import process from 'node:process'

function readStringHeader(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0] ?? null
  }
  return value ?? null
}

function readFirstForwardedIp(raw: string | null) {
  if (!raw) {
    return null
  }
  const list = raw.split(',').map(item => item.trim()).filter(Boolean)
  return list[0] ?? null
}

function normalizeIp(raw: string | null, fallback: string) {
  const value = raw?.trim()
  if (!value) {
    return fallback
  }
  if (value.startsWith('::ffff:')) {
    return value.slice('::ffff:'.length)
  }
  return value
}

function deriveClientType(headers: IncomingMessage['headers']) {
  const explicit = readStringHeader(headers['x-client-type'])
  if (explicit) {
    return explicit
  }

  const userAgent = readStringHeader(headers['user-agent'])?.toLowerCase() ?? ''
  if (!userAgent) {
    return 'unknown'
  }
  if (userAgent.includes('mobile')) {
    return 'mobile-web'
  }
  return 'web'
}

export function createRequestContext(request: IncomingMessage, pathname: string): RequestContext {
  const requestId = readStringHeader(request.headers['x-request-id']) || randomUUID()
  const traceId = readStringHeader(request.headers['x-trace-id']) || requestId
  const forwardedFor = readStringHeader(request.headers['x-forwarded-for'])
  const realIp = readFirstForwardedIp(forwardedFor) || request.socket.remoteAddress || '0.0.0.0'
  const ip = normalizeIp(realIp, '0.0.0.0')

  return {
    clientType: deriveClientType(request.headers),
    deviceId: readStringHeader(request.headers['x-device-id']),
    ip,
    locale: readStringHeader(request.headers['accept-language']),
    method: (request.method ?? 'GET').toUpperCase(),
    pathname,
    realIp: ip,
    referer: readStringHeader(request.headers.referer),
    requestId,
    traceId,
    userAgent: readStringHeader(request.headers['user-agent']),
  }
}

export function appendResponseContextHeaders(response: ServerResponse, context: RequestContext) {
  response.setHeader('x-request-id', context.requestId)
  response.setHeader('x-trace-id', context.traceId)
}

export function writeAccessLog(entry: Record<string, unknown>) {
  process.stdout.write(`${JSON.stringify(entry)}\n`)
}
