import type { Buffer } from 'node:buffer'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { GatewayServiceConfig } from '../config'
import type { AuthIdentity, RequestContext, RouteResolveResult } from '../types'
import { Inject, Injectable } from '@nestjs/common'
import { resolveUpstreamRoute } from '../config'
import { readRequestBodyBuffer, requestMayContainBody, resolveBodyLimit } from '../http'
import { GATEWAY_CONFIG } from '../modules/constants'
import { buildUpstreamUrl, isStreamingRequest, proxyToUpstream, proxyToUpstreamStream } from '../proxy'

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

@Injectable()
export class ProxyService {
  constructor(@Inject(GATEWAY_CONFIG) private readonly config: GatewayServiceConfig) {}

  resolveRoute(pathname: string): RouteResolveResult | null {
    return resolveUpstreamRoute(this.config, pathname)
  }

  resolveBodyLimit(contentType: string | undefined): number {
    return resolveBodyLimit(contentType, {
      jsonMaxBytes: this.config.jsonBodyMaxBytes,
      uploadMaxBytes: this.config.uploadBodyMaxBytes,
    })
  }

  shouldReadBody(method: string): boolean {
    return requestMayContainBody(method)
  }

  async readBody(request: IncomingMessage, maxBytes: number) {
    return readRequestBodyBuffer(request, maxBytes)
  }

  isStreamingRequest(request: IncomingMessage): boolean {
    return isStreamingRequest(request)
  }

  forwardStream(params: {
    auth: AuthIdentity
    method: string
    request: IncomingMessage
    requestContext: RequestContext
    response: ServerResponse
    route: RouteResolveResult
    search: string
  }): void {
    const proxyUrl = buildUpstreamUrl(
      params.route.target.baseUrl,
      params.route.pathnameForUpstream,
      params.search,
    )

    proxyToUpstreamStream({
      auth: params.auth,
      method: params.method,
      request: params.request,
      requestContext: params.requestContext,
      response: params.response,
      upstreamUrl: proxyUrl,
    })
  }

  async forward(params: {
    auth: AuthIdentity
    bodyBuffer: Buffer | null
    method: string
    request: IncomingMessage
    requestContext: RequestContext
    route: RouteResolveResult
    search: string
  }) {
    const proxyUrl = buildUpstreamUrl(
      params.route.target.baseUrl,
      params.route.pathnameForUpstream,
      params.search,
    )

    return proxyToUpstream({
      auth: params.auth,
      bodyBuffer: params.bodyBuffer,
      method: params.method,
      request: params.request,
      requestContext: params.requestContext,
      timeoutMs: params.route.target.timeoutMs,
      upstreamUrl: proxyUrl,
    })
  }

  writeUpstreamResponse(response: ServerResponse, upstream: {
    body: Buffer
    headers: Headers
    status: number
  }) {
    const maybeGetSetCookie = (upstream.headers as Headers & { getSetCookie?: () => string[] }).getSetCookie
    const setCookies = typeof maybeGetSetCookie === 'function'
      ? maybeGetSetCookie.call(upstream.headers)
      : []
    if (setCookies.length > 0) {
      response.setHeader(SET_COOKIE_NAME, setCookies)
    }

    for (const [key, value] of upstream.headers.entries()) {
      const normalized = key.toLowerCase()
      if (normalized === SET_COOKIE_NAME || HOP_BY_HOP_RESPONSE_HEADERS.has(normalized)) {
        continue
      }
      response.setHeader(key, value)
    }

    response.statusCode = upstream.status
    response.end(upstream.body)
  }
}
