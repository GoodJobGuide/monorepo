import type { DatabaseClient } from '@goodjob/db'
import type { Redis } from 'ioredis'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { CommunityServiceConfig } from '../config'

import {
  getUserPreferenceSettingsByUserId,
  getUserSettingsByUserId,
  normalizeLanguageCode,
  updateUserEmailSettingsByUserId,
  updateUserNotificationSettingsByUserId,
  updateUserPreferenceSettingsByUserId,
  updateUserPrivacySettingsByUserId,
  updateUserProfileSettingsByUserId,
} from '@goodjob/db'

import { requireCurrentUserId } from '../auth/current-user'
import { createHttpError, readJsonBody, writeError, writeJson } from '../http'

interface MeRouterContext {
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

function parseStringList(value: unknown, label: string) {
  if (!Array.isArray(value)) {
    throw createHttpError(400, 'INVALID_REQUEST', `${label} 必须是字符串数组`)
  }

  return value.map((item) => {
    if (typeof item !== 'string') {
      throw createHttpError(400, 'INVALID_REQUEST', `${label} 必须是字符串数组`)
    }
    return item.trim()
  }).filter(Boolean)
}

function ensureBoolean(value: unknown, label: string) {
  if (typeof value !== 'boolean') {
    throw createHttpError(400, 'INVALID_REQUEST', `${label} 必须是布尔值`)
  }
  return value
}

function parsePreferredLanguageCode(value: unknown) {
  if (value === undefined || value === null || value === '') {
    return undefined
  }
  if (typeof value !== 'string') {
    throw createHttpError(400, 'INVALID_REQUEST', 'preferredLanguageCode 必须是字符串')
  }

  const normalized = normalizeLanguageCode(value)
  if (!normalized) {
    throw createHttpError(400, 'INVALID_REQUEST', 'preferredLanguageCode 非法')
  }

  return normalized
}

function parseProfileBody(body: Record<string, unknown>) {
  const displayName = typeof body.displayName === 'string' ? body.displayName.trim() : ''
  if (!displayName || displayName.length < 2 || displayName.length > 20) {
    throw createHttpError(400, 'INVALID_REQUEST', '用户名称长度需在 2-20 之间')
  }

  const avatarUrl = body.avatarUrl === null
    ? null
    : typeof body.avatarUrl === 'string'
      ? body.avatarUrl.trim()
      : ''

  const bio = body.bio === null
    ? null
    : typeof body.bio === 'string'
      ? body.bio.trim()
      : ''

  return {
    avatarUrl: avatarUrl || null,
    bio: bio || null,
    displayName,
  }
}

function parsePrivacyBody(body: Record<string, unknown>) {
  return {
    allowFollow: ensureBoolean(body.allowFollow, 'allowFollow'),
    allowSearchEngineIndex: ensureBoolean(body.allowSearchEngineIndex, 'allowSearchEngineIndex'),
    profileVisible: ensureBoolean(body.profileVisible, 'profileVisible'),
    showPublicComments: ensureBoolean(body.showPublicComments, 'showPublicComments'),
    showPublicPosts: ensureBoolean(body.showPublicPosts, 'showPublicPosts'),
  }
}

function parseNotificationBody(body: Record<string, unknown>) {
  return {
    circleUpdates: ensureBoolean(body.circleUpdates, 'circleUpdates'),
    commentLiked: ensureBoolean(body.commentLiked, 'commentLiked'),
    commentMe: ensureBoolean(body.commentMe, 'commentMe'),
    mentionMe: ensureBoolean(body.mentionMe, 'mentionMe'),
    postLiked: ensureBoolean(body.postLiked, 'postLiked'),
    replyMe: ensureBoolean(body.replyMe, 'replyMe'),
    systemNotifications: ensureBoolean(body.systemNotifications, 'systemNotifications'),
  }
}

function parseEmailBody(body: Record<string, unknown>) {
  return {
    interactionEmails: ensureBoolean(body.interactionEmails, 'interactionEmails'),
    systemEmails: ensureBoolean(body.systemEmails, 'systemEmails'),
    unsubscribeAll: ensureBoolean(body.unsubscribeAll, 'unsubscribeAll'),
    weeklyDigest: ensureBoolean(body.weeklyDigest, 'weeklyDigest'),
  }
}

export async function handleMeRoute(context: MeRouterContext) {
  if (!context.url.pathname.startsWith('/api/v1/me/')) {
    return false
  }

  try {
    const userId = await requireCurrentUserId({
      config: context.config,
      db: context.db,
      redis: context.redis,
      request: context.request,
    })

    if (context.request.method === 'GET' && context.url.pathname === '/api/v1/me/preferences') {
      const settings = await getUserPreferenceSettingsByUserId(context.db, userId)
      writeJson(context.response, 200, settings)
      return true
    }

    if (context.request.method === 'PUT' && context.url.pathname === '/api/v1/me/preferences') {
      const body = await readJsonBody<Record<string, unknown>>(context.request)
      const preferredLanguageCode = parsePreferredLanguageCode(body.preferredLanguageCode)
      const result = await updateUserPreferenceSettingsByUserId(context.db, {
        industrySlugs: parseStringList(body.industrySlugs, 'industrySlugs'),
        ...(preferredLanguageCode ? { preferredLanguageCode } : {}),
        protectionModeEnabled: ensureBoolean(body.protectionModeEnabled, 'protectionModeEnabled'),
        regionSlugs: parseStringList(body.regionSlugs, 'regionSlugs'),
        userId,
      })
      writeJson(context.response, 200, result)
      return true
    }

    if (context.request.method === 'GET' && context.url.pathname === '/api/v1/me/settings') {
      const settings = await getUserSettingsByUserId(context.db, userId)
      if (!settings) {
        throw createHttpError(404, 'NOT_FOUND', '用户不存在')
      }
      writeJson(context.response, 200, settings)
      return true
    }

    if (context.request.method === 'PUT' && context.url.pathname === '/api/v1/me/settings/profile') {
      const body = await readJsonBody<Record<string, unknown>>(context.request)
      const payload = parseProfileBody(body)
      const settings = await updateUserProfileSettingsByUserId(context.db, {
        ...payload,
        userId,
      })
      writeJson(context.response, 200, settings)
      return true
    }

    if (context.request.method === 'PUT' && context.url.pathname === '/api/v1/me/settings/privacy') {
      const body = await readJsonBody<Record<string, unknown>>(context.request)
      const settings = await updateUserPrivacySettingsByUserId(context.db, {
        privacy: parsePrivacyBody(body),
        userId,
      })
      writeJson(context.response, 200, settings)
      return true
    }

    if (context.request.method === 'PUT' && context.url.pathname === '/api/v1/me/settings/notifications') {
      const body = await readJsonBody<Record<string, unknown>>(context.request)
      const settings = await updateUserNotificationSettingsByUserId(context.db, {
        notifications: parseNotificationBody(body),
        userId,
      })
      writeJson(context.response, 200, settings)
      return true
    }

    if (context.request.method === 'PUT' && context.url.pathname === '/api/v1/me/settings/emails') {
      const body = await readJsonBody<Record<string, unknown>>(context.request)
      const settings = await updateUserEmailSettingsByUserId(context.db, {
        emails: parseEmailBody(body),
        userId,
      })
      writeJson(context.response, 200, settings)
      return true
    }

    return false
  }
  catch (error) {
    if (error instanceof Error && !isHttpError(error)) {
      writeError(context.response, createHttpError(400, 'INVALID_REQUEST', error.message))
      return true
    }

    if (isHttpError(error)) {
      writeError(context.response, error)
      return true
    }

    writeError(context.response, createHttpError(500, 'INTERNAL_SERVER_ERROR', 'Unknown error'))
    return true
  }
}
