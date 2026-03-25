import { describe, expect, it } from 'vitest'

import { createGatewayError, GatewayError, isGatewayError, normalizeGatewayError } from './errors'

describe('gatewayError', () => {
  it('should create error with correct properties', () => {
    const error = new GatewayError(404, 'NOT_FOUND', '资源不存在')
    expect(error.statusCode).toBe(404)
    expect(error.code).toBe('NOT_FOUND')
    expect(error.message).toBe('资源不存在')
    expect(error.name).toBe('GatewayError')
    expect(error).toBeInstanceOf(Error)
  })
})

describe('createGatewayError', () => {
  it('should return a GatewayError instance', () => {
    const error = createGatewayError(400, 'BAD_REQUEST', '请求无效')
    expect(error).toBeInstanceOf(GatewayError)
    expect(error.statusCode).toBe(400)
  })
})

describe('isGatewayError', () => {
  it('should return true for GatewayError', () => {
    expect(isGatewayError(new GatewayError(500, 'ERR', 'msg'))).toBe(true)
  })

  it('should return false for plain Error', () => {
    expect(isGatewayError(new Error('plain'))).toBe(false)
  })

  it('should return false for non-error values', () => {
    expect(isGatewayError(null)).toBe(false)
    expect(isGatewayError('string')).toBe(false)
    expect(isGatewayError(undefined)).toBe(false)
  })
})

describe('normalizeGatewayError', () => {
  it('should return the same error if GatewayError', () => {
    const error = createGatewayError(403, 'FORBIDDEN', '禁止访问')
    expect(normalizeGatewayError(error)).toBe(error)
  })

  it('should wrap unknown errors as 500', () => {
    const result = normalizeGatewayError(new Error('unexpected'))
    expect(result.statusCode).toBe(500)
    expect(result.code).toBe('INTERNAL_SERVER_ERROR')
  })

  it('should wrap non-error values as 500', () => {
    const result = normalizeGatewayError('string error')
    expect(result.statusCode).toBe(500)
  })
})
