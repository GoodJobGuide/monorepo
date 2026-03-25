import type { DatabaseClient } from '../client'
import { and, asc, desc, eq, gte, like, lte } from 'drizzle-orm'

import {
  v1PostComments,
  v1Posts,
  v1SystemConfigs,
} from '../schema'

/** 获取帖子基础数据用于 AI 总结 */
export async function getPostForAiSummary(db: DatabaseClient, postId: string) {
  const postRows = await db
    .select({
      boardId: v1Posts.boardId,
      commentCount: v1Posts.commentCount,
      content: v1Posts.content,
      title: v1Posts.title,
      updatedAt: v1Posts.updatedAt,
    })
    .from(v1Posts)
    .where(eq(v1Posts.id, postId))
    .limit(1)

  const post = postRows[0]
  if (!post) {
    return null
  }

  const commentRows = await db
    .select({
      content: v1PostComments.content,
      createdAt: v1PostComments.createdAt,
    })
    .from(v1PostComments)
    .where(and(
      eq(v1PostComments.postId, postId),
      eq(v1PostComments.status, 'published'),
    ))
    .orderBy(asc(v1PostComments.createdAt))
    .limit(20)

  const lastCommentRows = await db
    .select({
      createdAt: v1PostComments.createdAt,
    })
    .from(v1PostComments)
    .where(and(
      eq(v1PostComments.postId, postId),
      eq(v1PostComments.status, 'published'),
    ))
    .orderBy(desc(v1PostComments.createdAt))
    .limit(1)

  return {
    ...post,
    comments: commentRows.map(c => c.content),
    lastCommentAt: lastCommentRows[0]?.createdAt ?? null,
  }
}

/** 批量获取板块时间范围内的帖子（用于聚合） */
export async function listPostsForAggregation(
  db: DatabaseClient,
  boardId: bigint,
  startDate: Date,
  endDate: Date,
  limit = 200,
) {
  const rows = await db
    .select({
      excerpt: v1Posts.excerpt,
      id: v1Posts.id,
      publishedAt: v1Posts.publishedAt,
      title: v1Posts.title,
    })
    .from(v1Posts)
    .where(and(
      eq(v1Posts.boardId, boardId),
      eq(v1Posts.status, 'published'),
      gte(v1Posts.publishedAt, startDate),
      lte(v1Posts.publishedAt, endDate),
    ))
    .orderBy(desc(v1Posts.publishedAt))
    .limit(limit)

  return rows
}

/** 获取 ai_* 系统配置 */
export async function getAiSystemConfigs(db: DatabaseClient): Promise<Map<string, string>> {
  const rows = await db
    .select({
      key: v1SystemConfigs.key,
      value: v1SystemConfigs.value,
    })
    .from(v1SystemConfigs)
    .where(like(v1SystemConfigs.key, 'ai_%'))

  const map = new Map<string, string>()
  for (const row of rows) {
    if (row.value != null) {
      map.set(row.key, row.value)
    }
  }
  return map
}

/** 获取单个系统配置值 */
export async function getSystemConfigValue(db: DatabaseClient, key: string): Promise<string | null> {
  const rows = await db
    .select({
      value: v1SystemConfigs.value,
    })
    .from(v1SystemConfigs)
    .where(eq(v1SystemConfigs.key, key))
    .limit(1)

  return rows[0]?.value ?? null
}
