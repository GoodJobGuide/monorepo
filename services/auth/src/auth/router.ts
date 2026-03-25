import type { DatabaseClient } from '@goodjob/db'
import type { Redis } from 'ioredis'
import type { IncomingMessage, ServerResponse } from 'node:http'

import type { AuthServiceConfig } from '../config'
import { createHttpError, readJsonBody, writeError, writeJson } from '../http'
import { handleOAuthCallback, handleOAuthStart } from './oauth'
import {
  handleBootstrap,
  handleCompleteTwoFactorLogin,
  handleForgotPassword,
  handleLogin,
  handleLogout,
  handleMe,
  handleRefresh,
  handleRegister,
  handleSendCode,
  verifyAnonymousToken,
} from './service'
import {
  handleBlockUser,
  handleChangeEmail,
  handleChangePassword,
  handleClearBrowseHistory,
  handleDeleteAccount,
  handleGetAuthCenterDetails,
  handleMarkAllNotificationsRead,
  handleResetPassword,
  handleSearchUsers,
  handleToggleTwoFactor,
  handleTrackBrowseHistory,
  handleUnblockUser,
  handleUnlinkOAuthProvider,
  handleUpdateAccountSettings,
  handleUpdateNotifications,
  handleUpdatePreferences,
  handleUpdatePrivacy,
  handleUpdateProfile,
} from './settings'
import {
  parseAccountUpdateBody,
  parseBlockUserBody,
  parseBrowseHistoryTrackBody,
  parseChangeEmailBody,
  parseChangePasswordBody,
  parseDeleteAccountBody,
  parseForgotPasswordBody,
  parseLoginBody,
  parseNotificationUpdateBody,
  parsePreferenceUpdateBody,
  parsePrivacyUpdateBody,
  parseProfileUpdateBody,
  parseRegisterBody,
  parseResetPasswordBody,
  parseSendCodeBody,
  parseTwoFactorLoginBody,
  parseTwoFactorToggleBody,
} from './validation'

interface AuthRouterContext {
  config: AuthServiceConfig
  db: DatabaseClient
  redis: Redis
  request: IncomingMessage
  response: ServerResponse
  url: URL
}

const oauthStartPattern = /^\/api\/v1\/auth\/oauth\/(google|github)\/start$/u
const oauthCallbackPattern = /^\/api\/v1\/auth\/oauth\/(google|github)\/callback$/u
const oauthUnlinkPattern = /^\/api\/v1\/auth\/settings\/account\/oauth\/(google|github)$/u
const unblockPattern = /^\/api\/v1\/auth\/settings\/privacy\/blocks\/(\d+)$/u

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

function writeRedirect(response: ServerResponse, location: string) {
  response.statusCode = 302
  response.setHeader('location', location)
  response.end()
}

function parseHistoryTargetType(url: URL) {
  const raw = url.searchParams.get('targetType')
  if (!raw) {
    return undefined
  }
  if (raw === 'post' || raw === 'board' || raw === 'circle' || raw === 'company') {
    return raw
  }
  throw createHttpError(400, 'INVALID_REQUEST', 'targetType 非法')
}

export async function handleAuthRoute(context: AuthRouterContext) {
  if (!context.url.pathname.startsWith('/api/v1/auth/')) {
    return false
  }

  try {
    if (context.request.method === 'GET' && context.url.pathname === '/api/v1/auth/bootstrap') {
      writeJson(context.response, 200, await handleBootstrap(context))
      return true
    }

    if (context.request.method === 'POST' && context.url.pathname === '/api/v1/auth/send-code') {
      const body = await readJsonBody(context.request)
      writeJson(context.response, 200, await handleSendCode(context, parseSendCodeBody(body)))
      return true
    }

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
      writeJson(context.response, 200, await handleLogin(context, parseLoginBody(body)))
      return true
    }

    if (context.request.method === 'POST' && context.url.pathname === '/api/v1/auth/login/2fa') {
      const body = await readJsonBody(context.request)
      writeJson(context.response, 200, await handleCompleteTwoFactorLogin(context, parseTwoFactorLoginBody(body)))
      return true
    }

    if (context.request.method === 'POST' && context.url.pathname === '/api/v1/auth/register') {
      const body = await readJsonBody(context.request)
      writeJson(context.response, 201, await handleRegister(context, parseRegisterBody(body)))
      return true
    }

    if (context.request.method === 'POST' && context.url.pathname === '/api/v1/auth/forgot-password') {
      const body = await readJsonBody(context.request)
      writeJson(context.response, 200, await handleForgotPassword(context, parseForgotPasswordBody(body)))
      return true
    }

    if (context.request.method === 'POST' && context.url.pathname === '/api/v1/auth/refresh') {
      writeJson(context.response, 200, await handleRefresh(context))
      return true
    }

    if (context.request.method === 'POST' && context.url.pathname === '/api/v1/auth/logout') {
      writeJson(context.response, 200, await handleLogout(context))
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

      writeJson(context.response, 200, {
        ok: true,
        ...await verifyAnonymousToken(context, token),
      })
      return true
    }

    const oauthStart = context.url.pathname.match(oauthStartPattern)
    if (context.request.method === 'GET' && oauthStart) {
      const provider = oauthStart[1] as 'github' | 'google'
      const action = context.url.searchParams.get('action') === 'link' ? 'link' : 'login'
      const returnTo = context.url.searchParams.get('returnTo')
      const result = await handleOAuthStart(context, {
        action,
        provider,
        ...(returnTo ? { returnTo } : {}),
      })
      writeRedirect(context.response, result.authorizationUrl)
      return true
    }

    const oauthCallback = context.url.pathname.match(oauthCallbackPattern)
    if (context.request.method === 'GET' && oauthCallback) {
      const provider = oauthCallback[1] as 'github' | 'google'
      const code = context.url.searchParams.get('code')
      const state = context.url.searchParams.get('state')
      if (!code || !state) {
        throw createHttpError(400, 'INVALID_REQUEST', 'OAuth 回调缺少 code 或 state')
      }

      const redirectTo = await handleOAuthCallback(context, {
        code,
        provider,
        state,
      })
      writeRedirect(context.response, redirectTo)
      return true
    }

    if (context.request.method === 'GET' && context.url.pathname === '/api/v1/auth/settings') {
      writeJson(context.response, 200, await handleGetAuthCenterDetails(context))
      return true
    }

    if (context.request.method === 'PUT' && context.url.pathname === '/api/v1/auth/settings/account') {
      const body = await readJsonBody(context.request)
      writeJson(context.response, 200, await handleUpdateAccountSettings(context, parseAccountUpdateBody(body)))
      return true
    }

    if (context.request.method === 'PUT' && context.url.pathname === '/api/v1/auth/settings/account/email') {
      const body = await readJsonBody(context.request)
      writeJson(context.response, 200, await handleChangeEmail(context, parseChangeEmailBody(body)))
      return true
    }

    if (context.request.method === 'PUT' && context.url.pathname === '/api/v1/auth/settings/account/password') {
      const body = await readJsonBody(context.request)
      writeJson(context.response, 200, await handleChangePassword(context, parseChangePasswordBody(body)))
      return true
    }

    if (context.request.method === 'PUT' && context.url.pathname === '/api/v1/auth/settings/account/password/reset') {
      const body = await readJsonBody(context.request)
      writeJson(context.response, 200, await handleResetPassword(context, parseResetPasswordBody(body)))
      return true
    }

    if (context.request.method === 'PUT' && context.url.pathname === '/api/v1/auth/settings/account/two-factor') {
      const body = await readJsonBody(context.request)
      writeJson(context.response, 200, await handleToggleTwoFactor(context, parseTwoFactorToggleBody(body)))
      return true
    }

    const oauthUnlink = context.url.pathname.match(oauthUnlinkPattern)
    if (context.request.method === 'DELETE' && oauthUnlink) {
      writeJson(context.response, 200, await handleUnlinkOAuthProvider(context, oauthUnlink[1] as 'github' | 'google'))
      return true
    }

    if (context.request.method === 'DELETE' && context.url.pathname === '/api/v1/auth/settings/account') {
      const body = await readJsonBody(context.request)
      writeJson(context.response, 200, await handleDeleteAccount(context, parseDeleteAccountBody(body)))
      return true
    }

    if (context.request.method === 'PUT' && context.url.pathname === '/api/v1/auth/settings/profile') {
      const body = await readJsonBody(context.request)
      writeJson(context.response, 200, await handleUpdateProfile(context, parseProfileUpdateBody(body)))
      return true
    }

    if (context.request.method === 'PUT' && context.url.pathname === '/api/v1/auth/settings/privacy') {
      const body = await readJsonBody(context.request)
      writeJson(context.response, 200, await handleUpdatePrivacy(context, parsePrivacyUpdateBody(body)))
      return true
    }

    if (context.request.method === 'PUT' && context.url.pathname === '/api/v1/auth/settings/preferences') {
      const body = await readJsonBody(context.request)
      writeJson(context.response, 200, await handleUpdatePreferences(context, parsePreferenceUpdateBody(body)))
      return true
    }

    if (context.request.method === 'PUT' && context.url.pathname === '/api/v1/auth/settings/notifications') {
      const body = await readJsonBody(context.request)
      writeJson(context.response, 200, await handleUpdateNotifications(context, parseNotificationUpdateBody(body)))
      return true
    }

    if (context.request.method === 'GET' && context.url.pathname === '/api/v1/auth/settings/users/search') {
      writeJson(context.response, 200, await handleSearchUsers(context, context.url.searchParams.get('q') ?? ''))
      return true
    }

    if (context.request.method === 'POST' && context.url.pathname === '/api/v1/auth/settings/privacy/blocks') {
      const body = await readJsonBody(context.request)
      writeJson(context.response, 200, await handleBlockUser(context, parseBlockUserBody(body)))
      return true
    }

    const unblockMatch = context.url.pathname.match(unblockPattern)
    if (context.request.method === 'DELETE' && unblockMatch) {
      writeJson(context.response, 200, await handleUnblockUser(context, unblockMatch[1]!))
      return true
    }

    if (context.request.method === 'POST' && context.url.pathname === '/api/v1/auth/history') {
      const body = await readJsonBody(context.request)
      writeJson(context.response, 200, await handleTrackBrowseHistory(context, parseBrowseHistoryTrackBody(body)))
      return true
    }

    if (context.request.method === 'DELETE' && context.url.pathname === '/api/v1/auth/history') {
      writeJson(context.response, 200, await handleClearBrowseHistory(context, parseHistoryTargetType(context.url)))
      return true
    }

    if (context.request.method === 'POST' && context.url.pathname === '/api/v1/auth/notifications/read-all') {
      writeJson(context.response, 200, await handleMarkAllNotificationsRead(context))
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
