export class GatewayError extends Error {
  code: string
  statusCode: number

  constructor(statusCode: number, code: string, message: string) {
    super(message)
    this.code = code
    this.name = 'GatewayError'
    this.statusCode = statusCode
  }
}

export function createGatewayError(statusCode: number, code: string, message: string) {
  return new GatewayError(statusCode, code, message)
}

export function isGatewayError(error: unknown): error is GatewayError {
  return error instanceof GatewayError
}

export function normalizeGatewayError(error: unknown) {
  if (isGatewayError(error)) {
    return error
  }
  return createGatewayError(500, 'INTERNAL_SERVER_ERROR', '网关内部错误')
}
