import type { DatabaseClient } from '../client'
import { and, count, desc, eq } from 'drizzle-orm'

import { v1BrowseHistories, v1Notifications } from '../schema'

export type AuthHistoryTargetType = 'post' | 'board' | 'circle' | 'company'

export interface BrowseHistoryItem {
  createdAt: string
  id: string
  lastViewedAt: string
  metadata: Record<string, unknown> | null
  path: string
  targetId: string
  targetType: AuthHistoryTargetType
  title: string
}

export interface AuthNotificationItem {
  body: string | null
  createdAt: string
  id: string
  isRead: boolean
  metadata: Record<string, unknown> | null
  title: string
  type: string
}

export async function countUnreadNotificationsByUserId(db: DatabaseClient, userId: string) {
  const rows = await db.select({
    total: count(),
  }).from(v1Notifications).where(and(
    eq(v1Notifications.userId, BigInt(userId)),
    eq(v1Notifications.isRead, false),
  ))

  return rows[0]?.total ?? 0
}

export async function listNotificationsByUserId(
  db: DatabaseClient,
  params: {
    limit?: number
    onlyUnread?: boolean
    userId: string
  },
): Promise<AuthNotificationItem[]> {
  const limit = Math.min(Math.max(params.limit ?? 30, 1), 100)
  const conditions = [eq(v1Notifications.userId, BigInt(params.userId))]

  if (params.onlyUnread) {
    conditions.push(eq(v1Notifications.isRead, false))
  }

  const rows = await db.select({
    body: v1Notifications.body,
    createdAt: v1Notifications.createdAt,
    id: v1Notifications.id,
    isRead: v1Notifications.isRead,
    metadata: v1Notifications.metadata,
    title: v1Notifications.title,
    type: v1Notifications.type,
  }).from(v1Notifications).where(and(...conditions)).orderBy(
    desc(v1Notifications.createdAt),
    desc(v1Notifications.id),
  ).limit(limit)

  return rows.map(row => ({
    body: row.body,
    createdAt: row.createdAt.toISOString(),
    id: row.id.toString(),
    isRead: row.isRead,
    metadata: row.metadata ?? null,
    title: row.title,
    type: row.type,
  }))
}

export async function markAllNotificationsReadByUserId(db: DatabaseClient, userId: string) {
  const rows = await db.update(v1Notifications).set({
    isRead: true,
  }).where(and(
    eq(v1Notifications.userId, BigInt(userId)),
    eq(v1Notifications.isRead, false),
  )).returning({
    id: v1Notifications.id,
  })

  return rows.length
}

export async function createSystemNotification(
  db: DatabaseClient,
  params: {
    body?: string | null
    metadata?: Record<string, unknown>
    title: string
    userId: string
  },
) {
  await db.insert(v1Notifications).values({
    body: params.body ?? null,
    metadata: params.metadata,
    title: params.title,
    type: 'system',
    userId: BigInt(params.userId),
  })
}

export async function recordBrowseHistory(
  db: DatabaseClient,
  params: {
    metadata?: Record<string, unknown>
    path: string
    targetId: string
    targetType: AuthHistoryTargetType
    title: string
    userId: string
  },
) {
  const now = new Date()
  await db.insert(v1BrowseHistories).values({
    lastViewedAt: now,
    metadata: params.metadata,
    path: params.path,
    targetId: params.targetId,
    targetType: params.targetType,
    title: params.title,
    updatedAt: now,
    userId: BigInt(params.userId),
  }).onConflictDoUpdate({
    set: {
      lastViewedAt: now,
      metadata: params.metadata,
      path: params.path,
      title: params.title,
      updatedAt: now,
    },
    target: [v1BrowseHistories.userId, v1BrowseHistories.targetType, v1BrowseHistories.targetId],
  })
}

export async function listBrowseHistoriesByUserId(
  db: DatabaseClient,
  params: {
    limit?: number
    targetType?: AuthHistoryTargetType
    userId: string
  },
): Promise<BrowseHistoryItem[]> {
  const limit = Math.min(Math.max(params.limit ?? 40, 1), 100)
  const conditions = [eq(v1BrowseHistories.userId, BigInt(params.userId))]

  if (params.targetType) {
    conditions.push(eq(v1BrowseHistories.targetType, params.targetType))
  }

  const rows = await db.select({
    createdAt: v1BrowseHistories.createdAt,
    id: v1BrowseHistories.id,
    lastViewedAt: v1BrowseHistories.lastViewedAt,
    metadata: v1BrowseHistories.metadata,
    path: v1BrowseHistories.path,
    targetId: v1BrowseHistories.targetId,
    targetType: v1BrowseHistories.targetType,
    title: v1BrowseHistories.title,
  }).from(v1BrowseHistories).where(and(...conditions)).orderBy(
    desc(v1BrowseHistories.lastViewedAt),
    desc(v1BrowseHistories.createdAt),
  ).limit(limit)

  return rows.map(row => ({
    createdAt: row.createdAt.toISOString(),
    id: row.id,
    lastViewedAt: row.lastViewedAt.toISOString(),
    metadata: row.metadata ?? null,
    path: row.path,
    targetId: row.targetId,
    targetType: row.targetType,
    title: row.title,
  }))
}

export async function countBrowseHistoriesByUserId(db: DatabaseClient, userId: string) {
  const rows = await db.select({
    targetType: v1BrowseHistories.targetType,
    total: count(),
  }).from(v1BrowseHistories).where(eq(v1BrowseHistories.userId, BigInt(userId))).groupBy(v1BrowseHistories.targetType)

  const counts: Record<AuthHistoryTargetType, number> = {
    board: 0,
    circle: 0,
    company: 0,
    post: 0,
  }

  for (const row of rows) {
    counts[row.targetType] = row.total
  }

  return counts
}

export async function clearBrowseHistoriesByUserId(
  db: DatabaseClient,
  params: {
    targetType?: AuthHistoryTargetType
    userId: string
  },
) {
  const conditions = [eq(v1BrowseHistories.userId, BigInt(params.userId))]

  if (params.targetType) {
    conditions.push(eq(v1BrowseHistories.targetType, params.targetType))
  }

  const rows = await db.delete(v1BrowseHistories).where(and(...conditions)).returning({
    id: v1BrowseHistories.id,
  })

  return rows.length
}
