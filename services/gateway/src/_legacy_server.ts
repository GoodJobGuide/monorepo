import type { Buffer } from 'node:buffer'
import { createServer } from 'node:http'
import process from 'node:process'

import Redis from 'ioredis'

import { authorizeRequest } from './auth'
import { getGatewayServiceConfig, resolveUpstreamRoute } from './config'
import { appendResponseContextHeaders, createRequestContext, writeAccessLog } from './context'
import { createGatewayError, normalizeGatewayError } from './errors'
import { readRequestBodyBuffer, requestMayContainBody, resolveBodyLimit, writeGatewayError, writeJson } from './http'
import { resolveRoutePolicy } from './policies'
import { buildUpstreamUrl, proxyToUpstream } from './proxy'
import { RedisRateLimiter } from './rate-limit'
import { applyCorsHeaders, validateHost, validateOriginAndReferer } from './security'

const SET_COOKIE_NAME = 'set-cookie'
const HOP_BY_HOP_RESPONSE_HEADERS = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
])

function appendProxyResponseHeaders(
  response: import('node:http').ServerResponse,
  headers: Headers,
) {
  const maybeGetSetCookie = (headers as Headers & { getSetCookie?: () => string[] }).getSetCookie
  const setCookies = typeof maybeGetSetCookie === 'function'
    ? maybeGetSetCookie.call(headers)
    : []
  if (setCookies.length > 0) {
    response.setHeader(SET_COOKIE_NAME, setCookies)
  }

  for (const [key, value] of headers.entries()) {
    const normalized = key.toLowerCase()
    if (normalized === SET_COOKIE_NAME || HOP_BY_HOP_RESPONSE_HEADERS.has(normalized)) {
      continue
    }
    response.setHeader(key, value)
  }
}

async function main() {
  const config = getGatewayServiceConfig()
  const redis = new Redis(config.redisUrl)
  const rateLimiter = new RedisRateLimiter(redis)

  const server = createServer(async (request, response) => {
    const startedAt = Date.now()
    const url = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`)
    const requestContext = createRequestContext(request, url.pathname)
    appendResponseContextHeaders(response, requestContext)
    applyCorsHeaders(config, request, response)

    let statusCode = 500
    let routeTarget = 'gateway'
    let errorCode: string | null = null
    let userId: string | null = null
    let anonymousId: string | null = null
    let adminId: string | null = null

    try {
      if (requestContext.method === 'OPTIONS') {
        statusCode = 204
        response.statusCode = statusCode
        response.end()
        return
      }

      if (!config.allowedMethods.has(requestContext.method)) {
        throw createGatewayError(405, 'METHOD_NOT_ALLOWED', '非法请求方法')
      }
      if (!validateHost(config, request)) {
        throw createGatewayError(403, 'INVALID_HOST', '请求 Host 不被允许')
      }
      if (!validateOriginAndReferer(config, request)) {
        throw createGatewayError(403, 'INVALID_ORIGIN', '请求来源不合法')
      }
      if (config.ipBlacklist.has(requestContext.ip)) {
        throw createGatewayError(403, 'IP_BLOCKED', '当前 IP 已被限制访问')
      }

      if (requestContext.method === 'GET' && url.pathname === '/health') {
        statusCode = 200
        writeJson(response, statusCode, {
          service: 'gateway',
          status: 'ok',
          uptime: process.uptime(),
          version: process.env.APP_VERSION ?? 'dev',
          time: new Date().toISOString(),
        })
        return
      }

      const route = resolveUpstreamRoute(config, url.pathname)
      if (!route) {
        throw createGatewayError(404, 'NOT_FOUND', '路由不存在')
      }
      routeTarget = route.target.name

      const policy = resolveRoutePolicy({
        method: requestContext.method,
        pathname: requestContext.pathname,
        upstreamName: route.target.name,
      })
      const auth = await authorizeRequest({
        accessMode: policy.accessMode,
        config,
        context: {
          request,
          requestContext,
        },
        redis,
      })

      userId = auth.login?.userId ?? null
      anonymousId = auth.anonymous?.anonymousId ?? null
      adminId = auth.admin?.adminId ?? null

      if (userId && config.userBlacklist.has(userId)) {
        throw createGatewayError(403, 'FORBIDDEN', '当前账号已被限制访问')
      }
      if (anonymousId && config.anonymousBlacklist.has(anonymousId)) {
        throw createGatewayError(403, 'ANONYMOUS_IDENTITY_INACTIVE', '匿名身份失效')
      }
      if (adminId && config.adminBlacklist.has(adminId)) {
        throw createGatewayError(403, 'ADMIN_PERMISSION_DENIED', '后台身份已被限制')
      }

      if (!config.ipWhitelist.has(requestContext.ip)) {
        const hit = await rateLimiter.consumeMany(policy.rateLimits, {
          adminId,
          anonymousId,
          deviceId: requestContext.deviceId,
          ip: requestContext.ip,
          method: requestContext.method,
          pathname: requestContext.pathname,
          userId,
        })
        if (hit) {
          response.setHeader('retry-after', String(hit.resetInSeconds))
          throw createGatewayError(429, 'RATE_LIMITED', '请求过于频繁，请稍后重试')
        }
      }

      const bodyLimit = resolveBodyLimit(request.headers['content-type'], {
        jsonMaxBytes: config.jsonBodyMaxBytes,
        uploadMaxBytes: config.uploadBodyMaxBytes,
      })

      let bodyBuffer: Buffer | null = null
      if (requestMayContainBody(requestContext.method)) {
        const bodyResult = await readRequestBodyBuffer(request, bodyLimit)
        if (bodyResult.tooLarge) {
          throw createGatewayError(413, 'PAYLOAD_TOO_LARGE', '请求体大小超出限制')
        }
        bodyBuffer = bodyResult.buffer
      }

      const proxyUrl = buildUpstreamUrl(route.target.baseUrl, route.pathnameForUpstream, url.search)
      const upstream = await proxyToUpstream({
        auth,
        bodyBuffer,
        method: requestContext.method,
        request,
        requestContext,
        timeoutMs: route.target.timeoutMs,
        upstreamUrl: proxyUrl,
      })

      statusCode = upstream.status
      appendProxyResponseHeaders(response, upstream.headers)
      response.statusCode = statusCode
      response.end(upstream.body)
    }
    catch (error) {
      const normalized = normalizeGatewayError(error)
      statusCode = normalized.statusCode
      errorCode = normalized.code
      writeGatewayError(response, normalized, requestContext.requestId)
    }
    finally {
      writeAccessLog({
        adminId,
        anonymousId,
        durationMs: Date.now() - startedAt,
        errorCode,
        ip: requestContext.ip,
        method: requestContext.method,
        path: requestContext.pathname,
        requestId: requestContext.requestId,
        routeTarget,
        statusCode,
        traceId: requestContext.traceId,
        userId,
      })
    }
  })

  let closing = false
  const shutdown = async () => {
    if (closing) {
      return
    }
    closing = true

    server.close(async () => {
      await redis.quit()
      process.exit(0)
    })
  }

  process.on('SIGINT', () => {
    void shutdown()
  })
  process.on('SIGTERM', () => {
    void shutdown()
  })

  server.listen(config.port, config.host, () => {
    process.stdout.write(`[gateway-service] listening on http://${config.host}:${config.port}\n`)
  })
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.stack ?? error.message : String(error)}\n`)
  process.exit(1)
})
