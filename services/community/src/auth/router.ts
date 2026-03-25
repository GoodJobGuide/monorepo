import type { DatabaseClient } from '@goodjob/db'
import type { Redis } from 'ioredis'
import type { IncomingMessage, ServerResponse } from 'node:http'

import type { CommunityServiceConfig } from '../config'
import { createHttpError, readJsonBody, writeError, writeJson } from '../http'
import { handleForgotPassword, handleLogin, handleLogout, handleMe, handleRegister, verifyAnonymousToken } from './service'
import { parseForgotPasswordBody, parseLoginBody, parseRegisterBody } from './validation'

interface AuthRouterContext {
  config: CommunityServiceConfig
  db: DatabaseClient
  redis: Redis
  request: IncomingMessage
  response: ServerResponse
  url: URL
}

function isHttpError(error: unknown): error is { code: string, message: string, statusCode: number } {
  return typeof error === 'object'
    && error !== null
    && 'statusCode' in error
    && typeof (error as { statusCode: unknown }).statusCode === 'number'
    && 'code' in error
    && typeof (error as { code: unknown }).code === 'string'
    && 'message' in error
    && typeof (error as { message: unknown }).message === 'string'
}

export async function handleAuthRoute(context: AuthRouterContext) {
  if (!context.url.pathname.startsWith('/api/v1/auth/')) {
    return false
  }

  try {
    if (context.request.method === 'GET' && context.url.pathname === '/api/v1/auth/me') {
      const session = await handleMe(context)
      if (!session) {
        writeJson(context.response, 200, {
          loggedIn: false,
          user: null,
        })
        return true
      }

      writeJson(context.response, 200, {
        loggedIn: true,
        session: session.session,
        user: session.user,
      })
      return true
    }

    if (context.request.method === 'POST' && context.url.pathname === '/api/v1/auth/login') {
      const body = await readJsonBody(context.request)
      const payload = parseLoginBody(body)
      const result = await handleLogin(context, payload)
      writeJson(context.response, 200, result)
      return true
    }

    if (context.request.method === 'POST' && context.url.pathname === '/api/v1/auth/register') {
      const body = await readJsonBody(context.request)
      const payload = parseRegisterBody(body)
      const result = await handleRegister(context, payload)
      writeJson(context.response, 201, result)
      return true
    }

    if (context.request.method === 'POST' && context.url.pathname === '/api/v1/auth/forgot-password') {
      const body = await readJsonBody(context.request)
      const payload = parseForgotPasswordBody(body)
      const result = await handleForgotPassword(context, payload)
      writeJson(context.response, 200, result)
      return true
    }

    if (context.request.method === 'POST' && context.url.pathname === '/api/v1/auth/logout') {
      const result = await handleLogout(context)
      writeJson(context.response, 200, result)
      return true
    }

    if (context.request.method === 'POST' && context.url.pathname === '/api/v1/auth/anonymous/verify') {
      const body = await readJsonBody<{
        token?: string
      }>(context.request)

      const token = typeof body.token === 'string' ? body.token.trim() : ''
      if (!token) {
        throw createHttpError(400, 'INVALID_REQUEST', 'token 不能为空')
      }

      const result = await verifyAnonymousToken(context, token)
      writeJson(context.response, 200, {
        ok: true,
        ...result,
      })
      return true
    }

    throw createHttpError(404, 'NOT_FOUND', 'Not Found')
  }
  catch (error) {
    if (isHttpError(error)) {
      writeError(context.response, error)
      return true
    }

    const message = error instanceof Error ? error.message : 'Unknown error'
    writeError(context.response, createHttpError(500, 'INTERNAL_SERVER_ERROR', message))
    return true
  }
}
