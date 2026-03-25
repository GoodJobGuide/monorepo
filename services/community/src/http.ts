import type { IncomingMessage, ServerResponse } from 'node:http'
import type { CommunityServiceConfig } from './config'
import { Buffer } from 'node:buffer'
import { parse as parseCookieHeader, serialize as serializeCookie } from 'cookie'

const IPV4_HOST_PATTERN = /^\d{1,3}(?:\.\d{1,3}){3}$/u
const PORT_SUFFIX_PATTERN = /:\d+$/u

interface CorsContext {
  config: CommunityServiceConfig
  request: IncomingMessage
  response: ServerResponse
}

export interface HttpErrorPayload {
  code: string
  message: string
  statusCode: number
}

function bigintReplacer(_key: string, value: unknown): unknown {
  return typeof value === 'bigint' ? value.toString() : value
}

export function writeJson(
  response: ServerResponse,
  statusCode: number,
  data: unknown,
  headers: Record<string, string> = {},
) {
  response.statusCode = statusCode
  response.setHeader('content-type', 'application/json; charset=utf-8')
  appendVaryHeader(response, 'accept-language')
  for (const [key, value] of Object.entries(headers)) {
    response.setHeader(key, value)
  }
  response.end(`${JSON.stringify(data, bigintReplacer)}\n`)
}

export function writeError(response: ServerResponse, error: HttpErrorPayload) {
  writeJson(response, error.statusCode, {
    error: error.code,
    message: error.message,
  })
}

export function readCookies(request: IncomingMessage) {
  const raw = request.headers.cookie
  if (!raw) {
    return {}
  }

  return parseCookieHeader(raw)
}

export function writeCookie(
  response: ServerResponse,
  options: {
    domain?: string
    httpOnly?: boolean
    maxAge?: number
    name: string
    path?: string
    sameSite?: 'lax' | 'strict' | 'none'
    secure?: boolean
    value: string
  },
) {
  const serializeOptions: {
    domain?: string
    httpOnly: boolean
    maxAge?: number
    path: string
    sameSite: 'lax' | 'strict' | 'none'
    secure: boolean
  } = {
    httpOnly: options.httpOnly ?? true,
    path: options.path ?? '/',
    sameSite: options.sameSite ?? 'lax',
    secure: options.secure ?? false,
  }

  if (options.domain) {
    serializeOptions.domain = options.domain
  }
  if (typeof options.maxAge === 'number') {
    serializeOptions.maxAge = options.maxAge
  }

  const serialized = serializeCookie(options.name, options.value, serializeOptions)
  appendSetCookieHeader(response, serialized)
}

export function clearCookie(
  response: ServerResponse,
  options: {
    domain?: string
    name: string
    path?: string
    sameSite?: 'lax' | 'strict' | 'none'
    secure?: boolean
  },
) {
  const serializeOptions: {
    domain?: string
    expires: Date
    httpOnly: true
    maxAge: number
    path: string
    sameSite: 'lax' | 'strict' | 'none'
    secure: boolean
  } = {
    expires: new Date(0),
    httpOnly: true,
    maxAge: 0,
    path: options.path ?? '/',
    sameSite: options.sameSite ?? 'lax',
    secure: options.secure ?? false,
  }

  if (options.domain) {
    serializeOptions.domain = options.domain
  }

  const serialized = serializeCookie(options.name, '', serializeOptions)
  appendSetCookieHeader(response, serialized)
}

function appendSetCookieHeader(response: ServerResponse, cookieValue: string) {
  const current = response.getHeader('set-cookie')
  if (!current) {
    response.setHeader('set-cookie', cookieValue)
    return
  }

  const list = Array.isArray(current) ? current : [String(current)]
  response.setHeader('set-cookie', [...list, cookieValue])
}

function appendVaryHeader(response: ServerResponse, value: string) {
  const current = response.getHeader('vary')
  if (!current) {
    response.setHeader('vary', value)
    return
  }

  const currentValues = String(current)
    .split(',')
    .map(item => item.trim().toLowerCase())
    .filter(Boolean)
  if (currentValues.includes(value.toLowerCase())) {
    return
  }

  response.setHeader('vary', `${current}, ${value}`)
}

export async function readJsonBody<T>(
  request: IncomingMessage,
  options: {
    maxBytes?: number
  } = {},
): Promise<T> {
  const maxBytes = options.maxBytes ?? 1024 * 1024
  const chunks: Buffer[] = []
  let totalBytes = 0

  for await (const chunk of request) {
    const part = chunk instanceof Buffer ? chunk : Buffer.from(chunk)
    totalBytes += part.length
    if (totalBytes > maxBytes) {
      throw createHttpError(413, 'PAYLOAD_TOO_LARGE', '请求体过大')
    }
    chunks.push(part)
  }

  if (chunks.length === 0) {
    return {} as T
  }

  const raw = Buffer.concat(chunks).toString('utf8')
  try {
    return JSON.parse(raw) as T
  }
  catch {
    throw createHttpError(400, 'INVALID_JSON', '请求体不是有效 JSON')
  }
}

export function createHttpError(statusCode: number, code: string, message: string): HttpErrorPayload {
  return {
    code,
    message,
    statusCode,
  }
}

function isIpAddress(hostname: string) {
  return IPV4_HOST_PATTERN.test(hostname) || hostname.includes(':')
}

function normalizeHost(value: string) {
  return value.replace(PORT_SUFFIX_PATTERN, '').toLowerCase()
}

function getRootDomain(host: string) {
  const parts = host.split('.')
  if (parts.length < 2) {
    return host
  }
  const secondLevel = parts.at(-2)!
  const topLevel = parts.at(-1)!
  return `${secondLevel}.${topLevel}`
}

function resolveAllowedOrigin(context: CorsContext) {
  const rawOrigin = context.request.headers.origin
  if (!rawOrigin) {
    return null
  }

  let originUrl: URL
  try {
    originUrl = new URL(rawOrigin)
  }
  catch {
    return null
  }

  const requestHostHeader = context.request.headers.host
  if (!requestHostHeader) {
    return null
  }

  const requestHost = normalizeHost(requestHostHeader)
  const originHost = normalizeHost(originUrl.host)
  const requestRoot = getRootDomain(requestHost)
  const originRoot = getRootDomain(originHost)

  if (originHost === requestHost) {
    return rawOrigin
  }

  if (requestRoot === originRoot && !isIpAddress(originHost) && originHost !== 'localhost') {
    return rawOrigin
  }

  const localhostHosts = ['localhost', '127.0.0.1', '0.0.0.0']
  if (localhostHosts.includes(requestHost) && localhostHosts.includes(originHost)) {
    return rawOrigin
  }

  if (requestHost.endsWith('.localhost') && originHost.endsWith('.localhost')) {
    return rawOrigin
  }

  return null
}

export function applyCorsHeaders(context: CorsContext) {
  const origin = resolveAllowedOrigin(context)
  if (!origin) {
    return
  }

  appendVaryHeader(context.response, 'origin')
  context.response.setHeader('access-control-allow-origin', origin)
  context.response.setHeader('access-control-allow-credentials', 'true')
  context.response.setHeader('access-control-allow-methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS')
  context.response.setHeader('access-control-allow-headers', 'content-type,x-requested-with')

  if (context.config.corsAllowPrivateNetwork) {
    context.response.setHeader('access-control-allow-private-network', 'true')
  }
}

export function resolveCookieDomain(request: IncomingMessage, config: CommunityServiceConfig) {
  if (config.authCookieDomain) {
    return config.authCookieDomain
  }

  const hostHeader = request.headers.host
  if (!hostHeader) {
    return undefined
  }

  const hostname = normalizeHost(hostHeader)
  if (hostname === 'localhost' || hostname.endsWith('.localhost') || isIpAddress(hostname)) {
    return undefined
  }

  const root = getRootDomain(hostname)
  return `.${root}`
}

export function isHttpsRequest(request: IncomingMessage) {
  const protocol = request.headers['x-forwarded-proto']
  if (Array.isArray(protocol)) {
    return protocol[0] === 'https'
  }
  return protocol === 'https'
}
