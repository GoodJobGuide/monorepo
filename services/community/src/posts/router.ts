import type { DatabaseClient } from '@goodjob/db'
import type { Redis } from 'ioredis'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { CommunityServiceConfig } from '../config'
import {
  createComment,
  createNotificationIfNotSelf,
  createPost,
  createTag,
  getCommentAuthorUserId,
  getPostAuthorUserId,
  getPostPollData,
  recordSensitiveWordHits,
  schema,
  softDeleteComment,
  softDeletePost,
  submitPollVote,
  updatePost,
} from '@goodjob/db'
import { eq } from 'drizzle-orm'
import { requireCurrentUserId } from '../auth/current-user'
import { enqueuePostSummary } from '../common/ai-queue'
import { scanContent } from '../content-filter'

import { createHttpError, readJsonBody, writeError, writeJson } from '../http'
import { logger } from '../logger'

interface PostsRouterContext {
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

const POST_ID_ROUTE_RE = /^\/api\/v1\/posts\/([0-9a-f-]+)$/
const POST_COMMENTS_ROUTE_RE = /^\/api\/v1\/posts\/([0-9a-f-]+)\/comments$/
const POST_VOTE_ROUTE_RE = /^\/api\/v1\/posts\/([0-9a-f-]+)\/vote$/
const POST_POLL_ROUTE_RE = /^\/api\/v1\/posts\/([0-9a-f-]+)\/poll$/
const COMMENT_ID_ROUTE_RE = /^\/api\/v1\/comments\/([0-9a-f-]+)$/
const TAGS_ROUTE = '/api/v1/tags'

export async function handlePostsWriteRoute(context: PostsRouterContext) {
  const { request, url } = context
  const method = request.method
  const pathname = url.pathname

  // GET /api/v1/posts/:id/poll — 获取投票数据（无需认证）
  if (method === 'GET') {
    const pollGetMatch = pathname.match(POST_POLL_ROUTE_RE)
    if (pollGetMatch?.[1] && UUID_PATTERN.test(pollGetMatch[1])) {
      try {
        let userId: bigint | undefined
        let anonIdentityId: string | undefined
        try {
          const uid = await requireCurrentUserId(context)
          userId = BigInt(uid)
          const rawId = typeof request.headers['x-anonymous-identity-id'] === 'string'
            ? request.headers['x-anonymous-identity-id'].trim()
            : ''
          if (rawId) {
            anonIdentityId = rawId
          }
        }
        catch {
          // 未登录也可查看
        }
        const pollData = await getPostPollData(context.db, pollGetMatch[1], userId, anonIdentityId)
        if (!pollData) {
          writeJson(context.response, 200, { data: null })
          return true
        }
        writeJson(context.response, 200, { data: pollData })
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

  // 仅处理写入请求
  if (method !== 'POST' && method !== 'PUT' && method !== 'DELETE') {
    return false
  }

  // 仅处理 /api/v1/posts、/api/v1/comments 和 /api/v1/tags 路径
  if (!pathname.startsWith('/api/v1/posts') && !pathname.startsWith('/api/v1/comments') && pathname !== TAGS_ROUTE) {
    return false
  }

  try {
    const userId = await requireCurrentUserId(context)
    const authorUserId = BigInt(userId)
    const rawIdentityId = typeof request.headers['x-anonymous-identity-id'] === 'string'
      ? request.headers['x-anonymous-identity-id'].trim()
      : ''
    const ownershipParams = rawIdentityId
      ? { currentUserId: authorUserId, currentIdentityId: rawIdentityId }
      : { currentUserId: authorUserId }

    // POST /api/v1/posts — 创建帖子
    if (method === 'POST' && pathname === '/api/v1/posts') {
      const body = await readJsonBody<Record<string, unknown>>(context.request)

      const title = typeof body.title === 'string' ? body.title.trim() : ''
      const content = typeof body.content === 'string' ? body.content.trim() : ''
      const boardId = typeof body.boardId === 'string' || typeof body.boardId === 'number' ? body.boardId : null

      if (!title || !content || !boardId) {
        throw createHttpError(400, 'INVALID_REQUEST', 'title, content, boardId 为必填字段')
      }
      if (title.length > 200) {
        throw createHttpError(400, 'INVALID_REQUEST', '标题不能超过 200 字符')
      }
      if (content.length > 50000) {
        throw createHttpError(400, 'INVALID_REQUEST', '内容不能超过 50000 字符')
      }

      const speakingMode = (rawIdentityId || body.speakingMode === 'anonymous') ? 'anonymous' as const : 'public' as const
      const anonymousIdentityId = typeof body.anonymousIdentityId === 'string'
        ? body.anonymousIdentityId
        : (rawIdentityId || undefined)

      const toBigIntArray = (value: unknown): bigint[] | undefined => {
        if (!Array.isArray(value) || value.length === 0)
          return undefined
        return value.map((v: unknown) => BigInt(v as string | number))
      }

      const metadata = typeof body.metadata === 'object' && body.metadata !== null
        ? body.metadata as Record<string, unknown>
        : undefined

      const pollOptions = Array.isArray(body.pollOptions)
        ? (body.pollOptions as unknown[]).filter((o): o is string => typeof o === 'string' && o.trim().length > 0).map(o => o.trim())
        : undefined
      const pollAllowMultiple = typeof body.pollAllowMultiple === 'boolean' ? body.pollAllowMultiple : undefined
      const pollDeadline = typeof body.pollDeadline === 'string' ? new Date(body.pollDeadline) : undefined

      // 敏感词扫描
      const filterResult = await scanContent(context.db, context.redis, title, content)
      const resolvedStatus = filterResult.matched ? 'pending_review' as const : undefined
      const resolvedMetadata = filterResult.matched
        ? {
            ...metadata,
            contentFilter: {
              matchedAt: new Date().toISOString(),
              matches: filterResult.matches.slice(0, 20),
              categories: filterResult.categories,
            },
          }
        : metadata

      const post = await createPost(context.db, {
        authorUserId,
        boardId: BigInt(boardId),
        title,
        content,
        excerpt: typeof body.excerpt === 'string' ? body.excerpt.trim() : undefined,
        speakingMode,
        anonymousIdentityId,
        metadata: resolvedMetadata,
        status: resolvedStatus,
        tagIds: toBigIntArray(body.tagIds),
        companyIds: toBigIntArray(body.companyIds),
        regionIds: toBigIntArray(body.regionIds),
        industryIds: toBigIntArray(body.industryIds),
        roleIds: toBigIntArray(body.roleIds),
        circleIds: toBigIntArray(body.circleIds),
        pollOptions,
        pollAllowMultiple,
        pollDeadline,
      })

      // 异步记录命中日志
      if (filterResult.matched && post) {
        void recordSensitiveWordHits(context.db, filterResult.matches.slice(0, 20).map(m => ({
          word: m.word,
          category: m.category,
          targetType: 'post',
          targetId: post.id,
          userId: authorUserId,
        }))).catch(err => logger.error({ msg: '敏感词命中日志记录失败', error: err instanceof Error ? err.message : String(err) }))
      }

      // 异步触发 AI 总结生成
      if (post && post.id) {
        void enqueuePostSummary(post.id, String(body.boardId)).catch(err =>
          logger.error({ msg: 'AI 总结队列推送失败', error: err instanceof Error ? err.message : String(err) }),
        )
      }

      writeJson(context.response, 201, { data: post })
      return true
    }

    // PUT /api/v1/posts/:id — 编辑帖子
    const putMatch = pathname.match(POST_ID_ROUTE_RE)
    if (method === 'PUT' && putMatch?.[1] && UUID_PATTERN.test(putMatch[1])) {
      const postId = putMatch[1]
      const body = await readJsonBody<Record<string, unknown>>(context.request)

      const updates: { title?: string, content?: string, excerpt?: string, metadata?: Record<string, unknown>, status?: 'archived' | 'draft' | 'hidden' | 'pending_review' | 'published' | 'rejected' } = {}
      if (typeof body.title === 'string')
        updates.title = body.title.trim()
      if (typeof body.content === 'string')
        updates.content = body.content.trim()
      if (typeof body.excerpt === 'string')
        updates.excerpt = body.excerpt.trim()
      if (body.metadata && typeof body.metadata === 'object' && !Array.isArray(body.metadata))
        updates.metadata = body.metadata as Record<string, unknown>

      if (updates.title !== undefined && updates.title.length > 200) {
        throw createHttpError(400, 'INVALID_REQUEST', '标题不能超过 200 字符')
      }
      if (updates.content !== undefined && updates.content.length > 50000) {
        throw createHttpError(400, 'INVALID_REQUEST', '内容不能超过 50000 字符')
      }

      // 敏感词扫描编辑内容
      const editFilterResult = await scanContent(context.db, context.redis, updates.title ?? '', updates.content ?? '')
      if (editFilterResult.matched) {
        updates.status = 'pending_review'
        updates.metadata = {
          ...updates.metadata,
          contentFilter: {
            matchedAt: new Date().toISOString(),
            matches: editFilterResult.matches.slice(0, 20),
            categories: editFilterResult.categories,
          },
        }
      }

      const post = await updatePost(context.db, postId, ownershipParams, updates)
      if (!post) {
        throw createHttpError(404, 'NOT_FOUND', '帖子不存在或无权编辑')
      }

      if (editFilterResult.matched) {
        void recordSensitiveWordHits(context.db, editFilterResult.matches.slice(0, 20).map(m => ({
          word: m.word,
          category: m.category,
          targetType: 'post',
          targetId: postId,
          userId: authorUserId,
        }))).catch(err => logger.error({ msg: '敏感词命中日志记录失败', error: err instanceof Error ? err.message : String(err) }))
      }

      // 异步触发 AI 总结重新生成
      if (post && post.id) {
        void enqueuePostSummary(postId, String(post.boardId)).catch(err =>
          logger.error({ msg: 'AI 总结队列推送失败', error: err instanceof Error ? err.message : String(err) }),
        )
      }

      writeJson(context.response, 200, { data: post })
      return true
    }

    // DELETE /api/v1/posts/:id — 删除帖子（软删除）
    const delPostMatch = pathname.match(POST_ID_ROUTE_RE)
    if (method === 'DELETE' && delPostMatch?.[1] && UUID_PATTERN.test(delPostMatch[1])) {
      const postId = delPostMatch[1]
      const post = await softDeletePost(context.db, postId, ownershipParams)
      if (!post) {
        throw createHttpError(404, 'NOT_FOUND', '帖子不存在或无权删除')
      }
      writeJson(context.response, 200, { message: '已删除' })
      return true
    }

    // POST /api/v1/posts/:postId/comments — 创建评论
    const commentMatch = pathname.match(POST_COMMENTS_ROUTE_RE)
    if (method === 'POST' && commentMatch?.[1] && UUID_PATTERN.test(commentMatch[1])) {
      const postId = commentMatch[1]
      const body = await readJsonBody<Record<string, unknown>>(context.request)

      const content = typeof body.content === 'string' ? body.content.trim() : ''
      if (!content) {
        throw createHttpError(400, 'INVALID_REQUEST', '评论内容不能为空')
      }
      if (content.length > 5000) {
        throw createHttpError(400, 'INVALID_REQUEST', '评论不能超过 5000 字符')
      }

      const speakingMode = (rawIdentityId || body.speakingMode === 'anonymous') ? 'anonymous' as const : 'public' as const
      const parentCommentId = typeof body.parentCommentId === 'string' ? body.parentCommentId : undefined
      const replyToUserId = typeof body.replyToUserId === 'string' || typeof body.replyToUserId === 'number'
        ? BigInt(body.replyToUserId)
        : undefined
      const anonymousIdentityId = typeof body.anonymousIdentityId === 'string'
        ? body.anonymousIdentityId
        : (rawIdentityId || undefined)

      // 敏感词扫描
      const commentFilterResult = await scanContent(context.db, context.redis, '', content)
      const commentStatus = commentFilterResult.matched ? 'pending_review' as const : undefined
      const commentMetadata = commentFilterResult.matched
        ? {
            contentFilter: {
              matchedAt: new Date().toISOString(),
              matches: commentFilterResult.matches.slice(0, 20),
              categories: commentFilterResult.categories,
            },
          }
        : undefined

      const comment = await createComment(context.db, {
        postId,
        authorUserId,
        content,
        parentCommentId,
        replyToUserId: speakingMode === 'anonymous' ? undefined : replyToUserId,
        speakingMode,
        anonymousIdentityId,
        status: commentStatus,
        metadata: commentMetadata,
      })

      // 异步记录命中日志
      if (commentFilterResult.matched && comment) {
        void recordSensitiveWordHits(context.db, commentFilterResult.matches.slice(0, 20).map(m => ({
          word: m.word,
          category: m.category,
          targetType: 'comment',
          targetId: comment.id,
          userId: authorUserId,
        }))).catch(err => logger.error({ msg: '敏感词命中日志记录失败', error: err instanceof Error ? err.message : String(err) }))
      }

      // 异步触发通知（不阻塞响应）
      void (async () => {
        try {
          // 通知帖子作者
          const postAuthorId = await getPostAuthorUserId(context.db, postId)
          if (postAuthorId) {
            await createNotificationIfNotSelf(context.db, authorUserId, {
              userId: postAuthorId,
              type: 'reply',
              title: '有人回复了你的帖子',
              relatedPostId: postId,
              relatedCommentId: comment?.id,
              metadata: { actorUserId: String(authorUserId) },
            })
          }

          // 如果是回复评论，通知被回复的评论作者
          if (parentCommentId) {
            const parentAuthorId = await getCommentAuthorUserId(context.db, parentCommentId)
            if (parentAuthorId && parentAuthorId !== postAuthorId) {
              await createNotificationIfNotSelf(context.db, authorUserId, {
                userId: parentAuthorId,
                type: 'reply',
                title: '有人回复了你的评论',
                relatedPostId: postId,
                relatedCommentId: comment?.id,
                metadata: { actorUserId: String(authorUserId) },
              })
            }
          }
        }
        catch (err) {
          logger.error({ msg: '评论通知触发失败', error: err instanceof Error ? err.message : String(err) })
        }
      })()

      // 异步检查评论数阈值，触发 AI 总结刷新
      void (async () => {
        try {
          const rows = await context.db.select({
            boardId: schema.v1Posts.boardId,
            commentCount: schema.v1Posts.commentCount,
          })
            .from(schema.v1Posts)
            .where(eq(schema.v1Posts.id, postId))
            .limit(1)
          const row = rows[0]
          if (row) {
            const count = row.commentCount
            if (count === 5 || count === 10 || (count > 0 && count % 20 === 0)) {
              await enqueuePostSummary(postId, String(row.boardId))
            }
          }
        }
        catch (err) {
          logger.error({ msg: 'AI 总结评论阈值检查失败', error: err instanceof Error ? err.message : String(err) })
        }
      })()

      writeJson(context.response, 201, { data: comment })
      return true
    }

    // DELETE /api/v1/comments/:id — 删除评论（软删除）
    const delCommentMatch = pathname.match(COMMENT_ID_ROUTE_RE)
    if (method === 'DELETE' && delCommentMatch?.[1] && UUID_PATTERN.test(delCommentMatch[1])) {
      const commentId = delCommentMatch[1]
      const comment = await softDeleteComment(context.db, commentId, ownershipParams)
      if (!comment) {
        throw createHttpError(404, 'NOT_FOUND', '评论不存在或无权删除')
      }
      writeJson(context.response, 200, { message: '已删除' })
      return true
    }

    // POST /api/v1/posts/:id/vote — 投票
    const voteMatch = pathname.match(POST_VOTE_ROUTE_RE)
    if (method === 'POST' && voteMatch?.[1] && UUID_PATTERN.test(voteMatch[1])) {
      const postId = voteMatch[1]
      const body = await readJsonBody<Record<string, unknown>>(context.request)
      const optionIds = Array.isArray(body.optionIds)
        ? (body.optionIds as unknown[]).filter((o): o is string => typeof o === 'string')
        : []

      if (optionIds.length === 0) {
        throw createHttpError(400, 'INVALID_REQUEST', '请选择至少一个选项')
      }

      const result = await submitPollVote(context.db, authorUserId, postId, optionIds, rawIdentityId || undefined)
      if (!result) {
        throw createHttpError(404, 'NOT_FOUND', '帖子没有投票')
      }
      if ('expired' in result) {
        throw createHttpError(400, 'POLL_EXPIRED', '投票已截止')
      }
      if ('error' in result) {
        throw createHttpError(400, 'INVALID_REQUEST', '该投票只允许单选')
      }
      writeJson(context.response, 200, { data: result })
      return true
    }

    // POST /api/v1/tags — 创建标签
    if (method === 'POST' && pathname === TAGS_ROUTE) {
      const body = await readJsonBody<Record<string, unknown>>(context.request)
      const name = typeof body.name === 'string' ? body.name.trim() : ''
      if (!name || name.length > 50) {
        throw createHttpError(400, 'INVALID_REQUEST', '标签名称不能为空且不超过 50 字符')
      }
      const tag = await createTag(context.db, name)
      writeJson(context.response, tag.created ? 201 : 200, { data: tag })
      return true
    }

    return false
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
