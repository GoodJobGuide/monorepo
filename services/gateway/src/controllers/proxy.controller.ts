import type { Request, Response } from 'express'
import type { Buffer } from 'node:buffer'
import type { GatewayServiceConfig } from '../config'
import type { RedisRateLimiter } from '../rate-limit'
import { All, Controller, Inject, Req, Res } from '@nestjs/common'
import { createGatewayError } from '../errors'
import { GATEWAY_CONFIG, RATE_LIMITER } from '../modules/constants'
import { applyCorsHeaders } from '../security'
import { AuthService } from '../services/auth.service'
import { ContextService } from '../services/context.service'
import { PolicyService } from '../services/policy.service'
import { ProxyService } from '../services/proxy.service'
import { SecurityService } from '../services/security.service'

@Controller()
export class ProxyController {
  constructor(
    @Inject(GATEWAY_CONFIG) private readonly config: GatewayServiceConfig,
    @Inject(RATE_LIMITER) private readonly rateLimiter: RedisRateLimiter,
    @Inject(AuthService) private readonly authService: AuthService,
    @Inject(ContextService) private readonly contextService: ContextService,
    @Inject(PolicyService) private readonly policyService: PolicyService,
    @Inject(ProxyService) private readonly proxyService: ProxyService,
    @Inject(SecurityService) private readonly securityService: SecurityService,
  ) {}

  @All('*path')
  async handleAll(
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const startedAt = Date.now()
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`)
    const requestContext = this.contextService.createContext(req, url.pathname)

    res.setHeader('x-request-id', requestContext.requestId)
    res.setHeader('x-trace-id', requestContext.traceId)
    applyCorsHeaders(this.config, req, res)

    let statusCode = 500
    let routeTarget = 'gateway'
    let errorCode: string | null = null
    let userId: string | null = null
    let anonymousId: string | null = null
    let adminId: string | null = null

    try {
      if (requestContext.method === 'OPTIONS') {
        statusCode = 204
        res.status(204).end()
        return
      }

      if (!this.securityService.isMethodAllowed(requestContext.method)) {
        throw createGatewayError(405, 'METHOD_NOT_ALLOWED', '非法请求方法')
      }
      if (!this.securityService.validateHost(req)) {
        throw createGatewayError(403, 'INVALID_HOST', '请求 Host 不被允许')
      }
      if (!this.securityService.validateOriginAndReferer(req)) {
        throw createGatewayError(403, 'INVALID_ORIGIN', '请求来源不合法')
      }
      if (this.securityService.isIpBlocked(requestContext.ip)) {
        throw createGatewayError(403, 'IP_BLOCKED', '当前 IP 已被限制访问')
      }

      const route = this.proxyService.resolveRoute(url.pathname)
      if (!route) {
        throw createGatewayError(404, 'NOT_FOUND', '路由不存在')
      }
      routeTarget = route.target.name

      const policy = this.policyService.resolve({
        method: requestContext.method,
        pathname: requestContext.pathname,
        upstreamName: route.target.name,
      })

      const auth = await this.authService.authorize({
        accessMode: policy.accessMode,
        context: { request: req, requestContext },
      })

      userId = auth.login?.userId ?? null
      anonymousId = auth.anonymous?.anonymousId ?? null
      adminId = auth.admin?.adminId ?? null

      if (userId && this.securityService.isUserBlocked(userId)) {
        throw createGatewayError(403, 'FORBIDDEN', '当前账号已被限制访问')
      }
      if (anonymousId && this.securityService.isAnonymousBlocked(anonymousId)) {
        throw createGatewayError(403, 'ANONYMOUS_IDENTITY_INACTIVE', '匿名身份失效')
      }
      if (adminId && this.securityService.isAdminBlocked(adminId)) {
        throw createGatewayError(403, 'ADMIN_PERMISSION_DENIED', '后台身份已被限制')
      }

      if (!this.securityService.isIpWhitelisted(requestContext.ip)) {
        const hit = await this.rateLimiter.consumeMany(policy.rateLimits, {
          adminId,
          anonymousId,
          deviceId: requestContext.deviceId,
          ip: requestContext.ip,
          method: requestContext.method,
          pathname: requestContext.pathname,
          userId,
        })
        if (hit) {
          res.setHeader('retry-after', String(hit.resetInSeconds))
          throw createGatewayError(429, 'RATE_LIMITED', '请求过于频繁，请稍后重试')
        }
      }

      // SSE/streaming: pipe directly without buffering
      if (this.proxyService.isStreamingRequest(req)) {
        statusCode = 200
        this.proxyService.forwardStream({
          auth,
          method: requestContext.method,
          request: req,
          requestContext,
          response: res,
          route,
          search: url.search,
        })
        return
      }

      const bodyLimit = this.proxyService.resolveBodyLimit(req.headers['content-type'])

      let bodyBuffer: Buffer | null = null
      if (this.proxyService.shouldReadBody(requestContext.method)) {
        const bodyResult = await this.proxyService.readBody(req, bodyLimit)
        if (bodyResult.tooLarge) {
          throw createGatewayError(413, 'PAYLOAD_TOO_LARGE', '请求体大小超出限制')
        }
        bodyBuffer = bodyResult.tooLarge ? null : bodyResult.buffer
      }

      const upstream = await this.proxyService.forward({
        auth,
        bodyBuffer,
        method: requestContext.method,
        request: req,
        requestContext,
        route,
        search: url.search,
      })

      statusCode = upstream.status
      this.proxyService.writeUpstreamResponse(res, upstream)
    }
    catch (error) {
      const { normalizeGatewayError } = await import('../errors')
      const normalized = normalizeGatewayError(error)
      statusCode = normalized.statusCode
      errorCode = normalized.code

      if (!res.headersSent) {
        res.status(normalized.statusCode).json({
          error: normalized.code,
          message: normalized.message,
          requestId: requestContext.requestId,
        })
      }
    }
    finally {
      this.contextService.writeLog({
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
  }
}
