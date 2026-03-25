import type { IncomingMessage, ServerResponse } from 'node:http'
import type { GatewayError } from './errors'
import { Buffer } from 'node:buffer'
import { parse as parseCookieHeader } from 'cookie'

const JSON_CONTENT_TYPE_PATTERN = /application\/json|application\/.*\+json/u

export function writeJson(
  response: ServerResponse,
  statusCode: number,
  data: unknown,
  headers: Record<string, string> = {},
) {
  response.statusCode = statusCode
  response.setHeader('content-type', 'application/json; charset=utf-8')
  for (const [key, value] of Object.entries(headers)) {
    response.setHeader(key, value)
  }
  response.end(`${JSON.stringify(data)}\n`)
}

export function writeGatewayError(response: ServerResponse, error: GatewayError, requestId: string) {
  writeJson(response, error.statusCode, {
    error: error.code,
    message: error.message,
    requestId,
  })
}

export function readCookies(request: IncomingMessage) {
  const cookieHeader = request.headers.cookie
  if (!cookieHeader) {
    return {}
  }
  return parseCookieHeader(cookieHeader)
}

export function requestMayContainBody(method: string) {
  return !['GET', 'HEAD', 'OPTIONS'].includes(method.toUpperCase())
}

export function resolveBodyLimit(contentType: string | undefined, options: {
  jsonMaxBytes: number
  uploadMaxBytes: number
}) {
  const normalized = contentType?.toLowerCase() ?? ''
  if (normalized.includes('multipart/form-data') || normalized.includes('application/octet-stream')) {
    return options.uploadMaxBytes
  }
  if (JSON_CONTENT_TYPE_PATTERN.test(normalized) || normalized.includes('application/x-www-form-urlencoded')) {
    return options.jsonMaxBytes
  }
  return options.uploadMaxBytes
}

export async function readRequestBodyBuffer(request: IncomingMessage, maxBytes: number) {
  const chunks: Buffer[] = []
  let totalBytes = 0

  for await (const chunk of request) {
    const part = chunk instanceof Buffer ? chunk : Buffer.from(chunk)
    totalBytes += part.length
    if (totalBytes > maxBytes) {
      return {
        tooLarge: true,
      } as const
    }
    chunks.push(part)
  }

  return {
    buffer: chunks.length > 0 ? Buffer.concat(chunks) : null,
    tooLarge: false,
  } as const
}
