import type { IncomingMessage, ServerResponse } from 'node:http'

import type { GatewayServiceConfig } from './config'

const IPV4_HOST_PATTERN = /^\d{1,3}(?:\.\d{1,3}){3}$/u
const PORT_SUFFIX_PATTERN = /:\d+$/u

function normalizeHost(value: string) {
  return value.replace(PORT_SUFFIX_PATTERN, '').toLowerCase()
}

function isIpAddress(hostname: string) {
  return IPV4_HOST_PATTERN.test(hostname) || hostname.includes(':')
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

function isLocalHost(host: string) {
  return host === 'localhost'
    || host === '127.0.0.1'
    || host === '0.0.0.0'
    || host.endsWith('.localhost')
}

function isOriginAllowed(config: GatewayServiceConfig, rawOrigin: string, requestHost: string) {
  let originUrl: URL
  try {
    originUrl = new URL(rawOrigin)
  }
  catch {
    return false
  }

  const originHost = normalizeHost(originUrl.host)
  if (config.allowedOrigins.size > 0) {
    if (config.allowedOrigins.has(rawOrigin)) {
      return true
    }
    if (config.allowedOrigins.has(originHost)) {
      return true
    }
  }

  if (originHost === requestHost) {
    return true
  }

  const requestRoot = getRootDomain(requestHost)
  const originRoot = getRootDomain(originHost)
  if (requestRoot === originRoot && !isIpAddress(originHost) && !isLocalHost(originHost)) {
    return true
  }

  if (isLocalHost(requestHost) && isLocalHost(originHost)) {
    return true
  }

  return false
}

export function applyCorsHeaders(config: GatewayServiceConfig, request: IncomingMessage, response: ServerResponse) {
  const origin = request.headers.origin
  if (!origin || !request.headers.host) {
    return
  }

  const requestHost = normalizeHost(request.headers.host)
  if (!isOriginAllowed(config, origin, requestHost)) {
    return
  }

  response.setHeader('vary', 'origin')
  response.setHeader('access-control-allow-origin', origin)
  response.setHeader('access-control-allow-credentials', 'true')
  response.setHeader('access-control-allow-methods', 'GET,HEAD,POST,PUT,PATCH,DELETE,OPTIONS')
  response.setHeader('access-control-allow-headers', 'content-type,authorization,x-requested-with,x-device-id,x-anonymous-token,x-admin-token')

  if (config.corsAllowPrivateNetwork) {
    response.setHeader('access-control-allow-private-network', 'true')
  }
}

export function validateHost(config: GatewayServiceConfig, request: IncomingMessage) {
  const hostHeader = request.headers.host
  if (!hostHeader) {
    return false
  }
  const normalized = normalizeHost(hostHeader)
  return config.allowedHosts.has(normalized)
}

export function validateOriginAndReferer(config: GatewayServiceConfig, request: IncomingMessage) {
  if (!config.enableOriginRefererCheck) {
    return true
  }

  const hostHeader = request.headers.host
  if (!hostHeader) {
    return false
  }
  const requestHost = normalizeHost(hostHeader)

  const origin = request.headers.origin
  if (origin && !isOriginAllowed(config, origin, requestHost)) {
    return false
  }

  // Skip referer check for safe methods without Origin header (browser navigations/redirects).
  // These naturally carry third-party referers (e.g., OAuth callbacks from Google).
  // CSRF protection only matters for state-changing methods.
  const method = request.method?.toUpperCase()
  if (!origin && (method === 'GET' || method === 'HEAD')) {
    return true
  }

  const referer = request.headers.referer
  if (referer) {
    try {
      const refererHost = normalizeHost(new URL(referer).host)
      if (!isOriginAllowed(config, `https://${refererHost}`, requestHost) && refererHost !== requestHost) {
        return false
      }
    }
    catch {
      return false
    }
  }

  return true
}
