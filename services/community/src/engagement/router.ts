import type { ActorIdentity, DatabaseClient, FollowTargetType } from '@goodjob/db'
import type { Redis } from 'ioredis'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { CommunityServiceConfig } from '../config'
import {
  createNotificationIfNotSelf,
  getCommentAuthorUserId,
  getCommentInfo,
  getCommentsReactionStatus,
  getPostAuthorUserId,
  getPostInteractionStatus,
  getPostsInteractionStatus,
  getUserFavorites,
  getUserFollows,
  toggleCommentReaction,
  toggleFollow,
  togglePostFavorite,
  togglePostReaction,
} from '@goodjob/db'

import { requireCurrentUserId } from '../auth/current-user'
import { invalidateFeedAndSearchCache } from '../cache'

import { createHttpError, readJsonBody, writeError, writeJson } from '../http'
import { logger } from '../logger'

interface EngagementRouterContext {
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

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

const POST_LIKE_ROUTE_RE = /^\/api\/v1\/posts\/([0-9a-f-]+)\/like$/
const POST_DISLIKE_ROUTE_RE = /^\/api\/v1\/posts\/([0-9a-f-]+)\/dislike$/
const POST_FAVORITE_ROUTE_RE = /^\/api\/v1\/posts\/([0-9a-f-]+)\/favorite$/
const POST_INTERACTIONS_ROUTE_RE = /^\/api\/v1\/posts\/([0-9a-f-]+)\/interactions$/
const COMMENT_LIKE_ROUTE_RE = /^\/api\/v1\/comments\/([0-9a-f-]+)\/like$/
const COMMENT_DISLIKE_ROUTE_RE = /^\/api\/v1\/comments\/([0-9a-f-]+)\/dislike$/

const VALID_FOLLOW_TARGET_TYPES = new Set<FollowTargetType>([
  'user',
  'board',
  'circle',
  'channel',
  'company',
  'region',
  'industry',
  'post',
  'post_hide',
])

function resolveActor(request: IncomingMessage, userId: string): ActorIdentity {
  const anonymousIdentityId = typeof request.headers['x-anonymous-identity-id'] === 'string'
    ? request.headers['x-anonymous-identity-id'].trim()
    : ''
  const actor: ActorIdentity = { userId: BigInt(userId) }
  if (anonymousIdentityId) {
    actor.anonymousIdentityId = anonymousIdentityId
  }
  return actor
}

export async function handleEngagementRoute(context: EngagementRouterContext) {
  const { request, url } = context
  const method = request.method
  const pathname = url.pathname

  // POST /api/v1/posts/:id/like — 切换帖子赞同
  const likeMatch = pathname.match(POST_LIKE_ROUTE_RE)
  if (method === 'POST' && likeMatch?.[1] && UUID_PATTERN.test(likeMatch[1])) {
    try {
      const userId = await requireCurrentUserId(context)
      const actor = resolveActor(request, userId)
      const postId = likeMatch[1]
      const result = await togglePostReaction(context.db, actor, postId, 'like')

      // 清除 feed/search 缓存，确保下次 SSR 获取最新计数
      void invalidateFeedAndSearchCache(context.redis)

      // 赞同通知（仅在新赞同时触发）
      if (result.reacted) {
        void (async () => {
          try {
            const postAuthorId = await getPostAuthorUserId(context.db, postId)
            if (postAuthorId) {
              const userIdBigInt = BigInt(userId)
              await createNotificationIfNotSelf(context.db, userIdBigInt, {
                userId: postAuthorId,
                type: 'like',
                title: '有人赞同了你的帖子',
                relatedPostId: postId,
                metadata: { actorUserId: String(userIdBigInt), action: 'like' },
              })
            }
          }
          catch (err) {
            logger.error({ msg: '赞同通知触发失败', error: err instanceof Error ? err.message : String(err) })
          }
        })()
      }

      writeJson(context.response, 200, { data: result })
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

  // POST /api/v1/posts/:id/dislike — 切换帖子踩
  const dislikeMatch = pathname.match(POST_DISLIKE_ROUTE_RE)
  if (method === 'POST' && dislikeMatch?.[1] && UUID_PATTERN.test(dislikeMatch[1])) {
    try {
      const userId = await requireCurrentUserId(context)
      const actor = resolveActor(request, userId)
      const result = await togglePostReaction(context.db, actor, dislikeMatch[1], 'dislike')

      // 清除 feed/search 缓存，确保下次 SSR 获取最新计数
      void invalidateFeedAndSearchCache(context.redis)

      writeJson(context.response, 200, { data: result })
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

  // POST /api/v1/posts/:id/favorite — 切换帖子收藏
  const favMatch = pathname.match(POST_FAVORITE_ROUTE_RE)
  if (method === 'POST' && favMatch?.[1] && UUID_PATTERN.test(favMatch[1])) {
    try {
      const userId = await requireCurrentUserId(context)
      const actor = resolveActor(request, userId)
      const postId = favMatch[1]
      const result = await togglePostFavorite(context.db, actor, postId)
      writeJson(context.response, 200, { data: result })

      // 异步下发收藏通知（不阻塞响应）
      if (result.favorited) {
        void (async () => {
          try {
            const postAuthorId = await getPostAuthorUserId(context.db, postId)
            if (postAuthorId) {
              const userIdBigInt = BigInt(userId)
              await createNotificationIfNotSelf(context.db, userIdBigInt, {
                userId: postAuthorId,
                type: 'favorite',
                title: '有人收藏了你的帖子',
                relatedPostId: postId,
                metadata: { actorUserId: String(userIdBigInt), action: 'favorite' },
              })
            }
          }
          catch (err) {
            logger.warn({ msg: '收藏通知触发失败', error: err instanceof Error ? err.message : String(err) })
          }
        })()
      }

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

  // GET /api/v1/posts/:id/interactions — 查询帖子互动状态
  const interactionsMatch = pathname.match(POST_INTERACTIONS_ROUTE_RE)
  if (method === 'GET' && interactionsMatch?.[1] && UUID_PATTERN.test(interactionsMatch[1])) {
    try {
      const userId = await requireCurrentUserId(context)
      const actor = resolveActor(request, userId)
      const result = await getPostInteractionStatus(context.db, actor, interactionsMatch[1])
      writeJson(context.response, 200, { data: result })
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

  // POST /api/v1/posts/interactions/batch — 批量查询帖子互动状态
  if (method === 'POST' && pathname === '/api/v1/posts/interactions/batch') {
    try {
      const userId = await requireCurrentUserId(context)
      const actor = resolveActor(request, userId)
      const body = await readJsonBody<Record<string, unknown>>(context.request)

      const postIds = Array.isArray(body.postIds)
        ? (body.postIds as unknown[]).filter((id): id is string => typeof id === 'string')
        : []

      if (postIds.length === 0) {
        writeJson(context.response, 200, { data: {} })
        return true
      }
      if (postIds.length > 100) {
        throw createHttpError(400, 'INVALID_REQUEST', '最多查询 100 个帖子')
      }

      const result = await getPostsInteractionStatus(context.db, actor, postIds)
      writeJson(context.response, 200, { data: result })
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

  // POST /api/v1/comments/reactions/batch — 批量查询评论互动状态
  if (method === 'POST' && pathname === '/api/v1/comments/reactions/batch') {
    try {
      const userId = await requireCurrentUserId(context)
      const actor = resolveActor(request, userId)
      const body = await readJsonBody<Record<string, unknown>>(context.request)

      const commentIds = Array.isArray(body.commentIds)
        ? (body.commentIds as unknown[]).filter((id): id is string => typeof id === 'string')
        : []

      if (commentIds.length === 0) {
        writeJson(context.response, 200, { data: {} })
        return true
      }
      if (commentIds.length > 500) {
        throw createHttpError(400, 'INVALID_REQUEST', '最多查询 500 条评论')
      }

      const result = await getCommentsReactionStatus(context.db, actor, commentIds)
      writeJson(context.response, 200, { data: result })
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

  // POST /api/v1/follow — 切换关注
  if (method === 'POST' && pathname === '/api/v1/follow') {
    try {
      const userId = await requireCurrentUserId(context)
      const actor = resolveActor(request, userId)
      const body = await readJsonBody<Record<string, unknown>>(context.request)

      const targetType = typeof body.targetType === 'string' ? body.targetType : ''
      const targetId = typeof body.targetId === 'string' ? body.targetId : ''

      if (!VALID_FOLLOW_TARGET_TYPES.has(targetType as FollowTargetType)) {
        throw createHttpError(400, 'INVALID_REQUEST', `无效的关注类型: ${targetType}`)
      }
      if (!targetId) {
        throw createHttpError(400, 'INVALID_REQUEST', 'targetId 不能为空')
      }

      const result = await toggleFollow(
        context.db,
        actor,
        targetType as FollowTargetType,
        targetId,
      )

      if (result.error === 'CANNOT_FOLLOW_SELF') {
        throw createHttpError(400, 'CANNOT_FOLLOW_SELF', '不能关注自己')
      }

      // 关注用户时通知被关注者（仅新关注时触发）
      if (result.followed && targetType === 'user') {
        void (async () => {
          try {
            const userIdBigInt = BigInt(userId)
            await createNotificationIfNotSelf(context.db, userIdBigInt, {
              userId: BigInt(targetId),
              type: 'system',
              title: '有人关注了你',
              metadata: { actorUserId: String(userIdBigInt), action: 'follow' },
            })
          }
          catch (err) {
            logger.error({ msg: '关注通知触发失败', error: err instanceof Error ? err.message : String(err) })
          }
        })()
      }

      writeJson(context.response, 200, { data: result })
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

  // GET /api/v1/me/favorites — 我的收藏列表
  if (method === 'GET' && pathname === '/api/v1/me/favorites') {
    try {
      const userId = await requireCurrentUserId(context)
      const actor = resolveActor(request, userId)
      const page = Number(url.searchParams.get('page') ?? '1')
      const pageSize = Math.min(Number(url.searchParams.get('pageSize') ?? '20'), 50)

      const result = await getUserFavorites(context.db, actor, page, pageSize)
      writeJson(context.response, 200, { data: result })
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

  // GET /api/v1/me/follows — 我的关注列表
  if (method === 'GET' && pathname === '/api/v1/me/follows') {
    try {
      const userId = await requireCurrentUserId(context)
      const actor = resolveActor(request, userId)
      const targetType = url.searchParams.get('targetType') ?? 'user'

      if (!VALID_FOLLOW_TARGET_TYPES.has(targetType as FollowTargetType)) {
        throw createHttpError(400, 'INVALID_REQUEST', `无效的关注类型: ${targetType}`)
      }

      const page = Number(url.searchParams.get('page') ?? '1')
      const pageSize = Math.min(Number(url.searchParams.get('pageSize') ?? '20'), 50)

      const result = await getUserFollows(
        context.db,
        actor,
        targetType as FollowTargetType,
        page,
        pageSize,
      )
      writeJson(context.response, 200, { data: result })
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

  // POST /api/v1/comments/:id/like — 切换评论赞同
  const commentLikeMatch = pathname.match(COMMENT_LIKE_ROUTE_RE)
  if (method === 'POST' && commentLikeMatch?.[1] && UUID_PATTERN.test(commentLikeMatch[1])) {
    try {
      const userId = await requireCurrentUserId(context)
      const actor = resolveActor(request, userId)
      const commentId = commentLikeMatch[1]
      const result = await toggleCommentReaction(context.db, actor, commentId)

      // 赞同通知（仅在新赞同时触发）
      if (result.reacted) {
        void (async () => {
          try {
            const commentInfo = await getCommentInfo(context.db, commentId)
            if (commentInfo) {
              // Resolve author userId (supports both public and anonymous comments)
              const authorUserId = await getCommentAuthorUserId(context.db, commentId)
              if (authorUserId) {
                const userIdBigInt = BigInt(userId)
                const title = commentInfo.parentCommentId
                  ? '有人赞同了你的回复'
                  : '有人赞同了你的评论'
                await createNotificationIfNotSelf(context.db, userIdBigInt, {
                  userId: authorUserId,
                  type: 'like',
                  title,
                  relatedPostId: commentInfo.postId,
                  relatedCommentId: commentId,
                  metadata: { actorUserId: String(userIdBigInt), action: 'like', target: 'comment' },
                })
              }
            }
          }
          catch (err) {
            logger.error({ msg: '评论赞同通知触发失败', error: err instanceof Error ? err.message : String(err) })
          }
        })()
      }

      writeJson(context.response, 200, { data: result })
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

  // POST /api/v1/comments/:id/dislike — 切换评论踩
  const commentDislikeMatch = pathname.match(COMMENT_DISLIKE_ROUTE_RE)
  if (method === 'POST' && commentDislikeMatch?.[1] && UUID_PATTERN.test(commentDislikeMatch[1])) {
    try {
      const userId = await requireCurrentUserId(context)
      const actor = resolveActor(request, userId)
      const result = await toggleCommentReaction(context.db, actor, commentDislikeMatch[1], 'dislike')
      writeJson(context.response, 200, { data: result })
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

  return false
}
