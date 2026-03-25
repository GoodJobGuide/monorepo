import type { ArgumentsHost, ExceptionFilter } from '@nestjs/common'
import type { Response } from 'express'
import process from 'node:process'
import { Catch, HttpException, HttpStatus } from '@nestjs/common'

function isHttpErrorPayload(error: unknown): error is { code: string, message: string, statusCode: number } {
  return typeof error === 'object'
    && error !== null
    && 'statusCode' in error
    && typeof (error as Record<string, unknown>).statusCode === 'number'
    && 'code' in error
    && typeof (error as Record<string, unknown>).code === 'string'
    && 'message' in error
    && typeof (error as Record<string, unknown>).message === 'string'
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()

    if (response.headersSent) {
      return
    }

    if (isHttpErrorPayload(exception)) {
      response.status(exception.statusCode).json({
        error: exception.code,
        message: exception.message,
      })
      return
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus()
      const exResponse = exception.getResponse()
      const message = typeof exResponse === 'string'
        ? exResponse
        : typeof exResponse === 'object' && exResponse !== null
          ? (exResponse as Record<string, unknown>).message ?? exception.message
          : exception.message
      response.status(status).json({
        error: 'HTTP_ERROR',
        message,
      })
      return
    }

    if (exception instanceof Error) {
      console.error('[auth-service] Unhandled error:', exception.message, exception.stack)
      response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        error: 'INTERNAL_SERVER_ERROR',
        message: process.env.NODE_ENV === 'production' ? '服务器内部错误' : exception.message,
      })
      return
    }

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'INTERNAL_SERVER_ERROR',
      message: '服务器内部错误',
    })
  }
}
