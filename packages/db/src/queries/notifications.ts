import type { DatabaseClient } from '../client'
import { and, desc, eq, sql } from 'drizzle-orm'

import { v1Notifications, v1PostComments, v1Posts } from '../schema'

// ──────────────── 通知类型 ────────────────

/**
 * 通知类型（匹配数据库 notificationTypeEnum）
 * - reply: 回复了你的帖子/评论
 * - mention: 提及了你
 * - system: 系统通知
 * - review_result: 审核结果
 * - board_application_result: 版块申请结果
 * - circle_invite: 圈子邀请
 * - channel_invite: 频道邀请
 * - feedback_result: 反馈结果
 */
export type NotificationType
  = | 'reply'
    | 'mention'
    | 'like'
    | 'favorite'
    | 'system'
    | 'review_result'
    | 'board_application_result'
    | 'feedback_result'

// ──────────────── 创建通知 ────────────────

export interface CreateNotificationInput {
  userId: bigint
  type: NotificationType
  title: string
  body?: string | undefined
  relatedPostId?: string | undefined
  relatedCommentId?: string | undefined
  metadata?: Record<string, unknown> | undefined
}

export async function createNotification(db: DatabaseClient, input: CreateNotificationInput) {
  const [notification] = await db.insert(v1Notifications).values({
    userId: input.userId,
    type: input.type,
    title: input.title,
    body: input.body,
    relatedPostId: input.relatedPostId,
    relatedCommentId: input.relatedCommentId,
    metadata: input.metadata,
  }).returning()

  return notification!
}

/**
 * 创建通知（跳过自己给自己的通知）
 * actorUserId 是触发通知的用户，如果和 recipientUserId 相同则不发通知
 */
export async function createNotificationIfNotSelf(
  db: DatabaseClient,
  actorUserId: bigint,
  input: CreateNotificationInput,
) {
  if (actorUserId === input.userId)
    return null
  return createNotification(db, input)
}

// ──────────────── 查询通知列表 ────────────────

export async function getUserNotifications(
  db: DatabaseClient,
  userId: bigint,
  page: number,
  pageSize: number,
  typeFilter?: NotificationType,
) {
  const offset = (page - 1) * pageSize

  const conditions = [eq(v1Notifications.userId, userId)]
  if (typeFilter) {
    conditions.push(eq(v1Notifications.type, typeFilter))
  }

  const notifications = await db
    .select()
    .from(v1Notifications)
    .where(and(...conditions))
    .orderBy(desc(v1Notifications.createdAt))
    .limit(pageSize)
    .offset(offset)

  const [countResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(v1Notifications)
    .where(and(...conditions))

  return {
    items: notifications,
    total: countResult?.count ?? 0,
    page,
    pageSize,
  }
}

// ──────────────── 未读数 ────────────────

export async function getUnreadNotificationCount(db: DatabaseClient, userId: bigint) {
  const [result] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(v1Notifications)
    .where(
      and(
        eq(v1Notifications.userId, userId),
        eq(v1Notifications.isRead, false),
      ),
    )

  return result?.count ?? 0
}

// ──────────────── 标记已读 ────────────────

export async function markNotificationAsRead(
  db: DatabaseClient,
  userId: bigint,
  notificationId: bigint,
) {
  const [updated] = await db
    .update(v1Notifications)
    .set({ isRead: true })
    .where(
      and(
        eq(v1Notifications.id, notificationId),
        eq(v1Notifications.userId, userId),
      ),
    )
    .returning()

  return updated ?? null
}

// ──────────────── 全部标记已读 ────────────────

export async function markAllNotificationsAsRead(db: DatabaseClient, userId: bigint) {
  await db
    .update(v1Notifications)
    .set({ isRead: true })
    .where(
      and(
        eq(v1Notifications.userId, userId),
        eq(v1Notifications.isRead, false),
      ),
    )
}

// ──────────────── 通知触发辅助 ────────────────

export async function getPostAuthorUserId(db: DatabaseClient, postId: string) {
  const [row] = await db
    .select({ authorUserId: v1Posts.authorUserId })
    .from(v1Posts)
    .where(eq(v1Posts.id, postId))
    .limit(1)

  return row?.authorUserId ?? null
}

export async function getCommentAuthorUserId(db: DatabaseClient, commentId: string) {
  const [row] = await db
    .select({ authorUserId: v1PostComments.authorUserId })
    .from(v1PostComments)
    .where(eq(v1PostComments.id, commentId))
    .limit(1)

  return row?.authorUserId ?? null
}
