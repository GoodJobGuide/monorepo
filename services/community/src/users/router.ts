import type { ActivityVisibility, DatabaseClient } from '@goodjob/db'
import type { Redis } from 'ioredis'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { CommunityServiceConfig } from '../config'

import {
  checkUserFollowsTarget,
  getPublicUserHomeProfileByUsername,
  getUserPreferredLanguageCodeByUserId,
  listUserFavoritedPostsByUserId,
  listUserFollowersByUserId,
  listUserFollowingUsersByUserId,
  listUserFootprintByUserId,
  listUserLikedPostsByUserId,
  listUserPublicCommentsByUserId,
  listUserPublicPostsByUserId,
  parseAcceptLanguage,
  resolveLanguageCode,
} from '@goodjob/db'

import { resolveCurrentUserId } from '../auth/current-user'
import { createHttpError, writeError, writeJson } from '../http'

interface UserHomeRouterContext {
  config: CommunityServiceConfig
  db: DatabaseClient
  redis: Redis
  request: IncomingMessage
  response: ServerResponse
  url: URL
}

const USER_HOME_PATH_PATTERN = /^\/api\/v1\/users\/([^/]+)\/home$/u

const VALID_TABS = new Set(['about', 'comments', 'favorites', 'followers', 'following', 'footprint', 'likes', 'posts'])

function readLimit(value: string | null) {
  if (!value) {
    return 20
  }
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) {
    return 20
  }
  return Math.min(Math.max(Math.trunc(parsed), 1), 40)
}

function readCursor(value: string | null) {
  if (!value) {
    return null
  }
  return value
}

function readManualLanguage(url: URL) {
  return url.searchParams.get('lang')
    ?? url.searchParams.get('language_code')
    ?? url.searchParams.get('languageCode')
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

function isVisibleTo(visibility: ActivityVisibility, isSelf: boolean, isFollower: boolean): boolean {
  if (isSelf)
    return true
  if (visibility === 'public')
    return true
  if (visibility === 'followers')
    return isFollower
  return false
}

const EMPTY_LIST = { items: [], nextCursor: null }

export async function handleUserHomeRoute(context: UserHomeRouterContext) {
  const matched = context.url.pathname.match(USER_HOME_PATH_PATTERN)
  if (!matched || context.request.method !== 'GET') {
    return false
  }

  try {
    const userSlug = decodeURIComponent(matched[1] ?? '').trim()
    if (!userSlug) {
      throw createHttpError(404, 'NOT_FOUND', 'Not Found')
    }

    const profile = await getPublicUserHomeProfileByUsername(context.db, userSlug)
    if (!profile) {
      throw createHttpError(404, 'NOT_FOUND', '用户不存在')
    }

    // Resolve current user: prefer x-user-id (gateway-injected), fallback to session cookie
    const xUserId = context.request.headers['x-user-id']
    const currentUserId = (typeof xUserId === 'string' && xUserId)
      ? xUserId
      : await resolveCurrentUserId({
          config: context.config,
          db: context.db,
          redis: context.redis,
          request: context.request,
        })

    const manualLanguage = readManualLanguage(context.url)
    let languageCode = manualLanguage ? resolveLanguageCode(manualLanguage) : null
    if (!languageCode && currentUserId) {
      languageCode = await getUserPreferredLanguageCodeByUserId(context.db, currentUserId)
    }
    if (!languageCode) {
      languageCode = parseAcceptLanguage(context.request.headers['accept-language']) ?? resolveLanguageCode()
    }

    const isSelf = Boolean(currentUserId) && currentUserId === profile.id
    const isFollower = !isSelf && currentUserId
      ? await checkUserFollowsTarget(context.db, currentUserId, profile.id)
      : false

    const defaultAv: Record<string, ActivityVisibility> = {
      commentFavorites: 'private',
      commentLikes: 'followers',
      commentReplies: 'public',
      followCircles: 'public',
      followCompanies: 'public',
      followUsers: 'followers',
      followers: 'public',
      following: 'followers',
      postComments: 'public',
      postFavorites: 'private',
      postLikes: 'followers',
    }
    const av = profile.activityVisibility ?? defaultAv
    const tab = context.url.searchParams.get('tab')
    const activeTab = tab && VALID_TABS.has(tab) ? tab : 'posts'
    const limit = readLimit(context.url.searchParams.get('limit'))
    const cursor = readCursor(context.url.searchParams.get('cursor'))

    const postsHidden = !isSelf && !profile.privacy.showPublicPosts
    const commentsHidden = !isVisibleTo(av.postComments ?? 'public', isSelf, isFollower)
    const likesHidden = !isVisibleTo(av.postLikes ?? 'followers', isSelf, isFollower)
    const favoritesHidden = !isVisibleTo(av.postFavorites ?? 'private', isSelf, isFollower)
    const followingHidden = !isVisibleTo(av.following ?? 'followers', isSelf, isFollower)
    const followersHidden = !isVisibleTo(av.followers ?? 'public', isSelf, isFollower)

    const posts = activeTab === 'posts' && !postsHidden
      ? await listUserPublicPostsByUserId(context.db, { cursor, languageCode, limit, userId: profile.id })
      : EMPTY_LIST

    const comments = activeTab === 'comments' && !commentsHidden
      ? await listUserPublicCommentsByUserId(context.db, { cursor, limit, userId: profile.id })
      : EMPTY_LIST

    const likes = activeTab === 'likes' && !likesHidden
      ? await listUserLikedPostsByUserId(context.db, { cursor, languageCode, limit, userId: profile.id })
      : EMPTY_LIST

    const favorites = activeTab === 'favorites' && !favoritesHidden
      ? await listUserFavoritedPostsByUserId(context.db, { cursor, languageCode, limit, userId: profile.id })
      : EMPTY_LIST

    const following = activeTab === 'following' && !followingHidden
      ? await listUserFollowingUsersByUserId(context.db, { cursor, limit, userId: profile.id })
      : EMPTY_LIST

    const followers = activeTab === 'followers' && !followersHidden
      ? await listUserFollowersByUserId(context.db, { cursor, limit, userId: profile.id })
      : EMPTY_LIST

    const footprint = activeTab === 'footprint' && isSelf
      ? await listUserFootprintByUserId(context.db, { cursor, languageCode, limit, userId: BigInt(profile.id) })
      : EMPTY_LIST

    writeJson(context.response, 200, {
      activeTab,
      comments: { hidden: commentsHidden, ...comments },
      favorites: { hidden: favoritesHidden, ...favorites },
      followed: isFollower,
      followers: { hidden: followersHidden, ...followers },
      following: { hidden: followingHidden, ...following },
      footprint: { hidden: !isSelf, ...footprint },
      likes: { hidden: likesHidden, ...likes },
      posts: { hidden: postsHidden, ...posts },
      profile,
      robots: { noindex: !profile.privacy.allowSearchEngineIndex },
    })
    return true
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
