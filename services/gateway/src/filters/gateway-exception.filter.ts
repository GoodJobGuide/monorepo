import type { ArgumentsHost, ExceptionFilter } from '@nestjs/common'
import type { Response } from 'express'
import { Catch, HttpException, HttpStatus } from '@nestjs/common'
import { isGatewayError } from '../errors'

@Catch()
export class GatewayExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()

    if (response.headersSent) {
      return
    }

    if (isGatewayError(exception)) {
      response.status(exception.statusCode).json({
        error: exception.code,
        message: exception.message,
      })
      return
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus()
      response.status(status).json({
        error: 'HTTP_ERROR',
        message: exception.message,
      })
      return
    }

    if (exception instanceof Error) {
      console.error('[gateway] Unhandled error:', exception.message, exception.stack)
    }

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'INTERNAL_SERVER_ERROR',
      message: '网关内部错误',
    })
  }
}
