import type { DatabaseClient } from '../client'
import { and, count, desc, eq, gt, ilike, lt } from 'drizzle-orm'

import { v1ChannelIdentities, v1ChannelMessages, v1ChannelReadCursors } from '../schema/chat'
import { v1CircleMembers } from '../schema/engagement'
import { v1Users } from '../schema/identity'
import { v1CircleChannels, v1Circles } from '../schema/taxonomy'

// ──────────────── 用户基础信息 ────────────────

export async function getChatUserBasicInfo(
  db: DatabaseClient,
  userId: bigint,
) {
  const [row] = await db
    .select({
      username: v1Users.username,
      nickname: v1Users.nickname,
      avatarUrl: v1Users.avatarUrl,
    })
    .from(v1Users)
    .where(eq(v1Users.id, userId))
    .limit(1)

  return row ?? null
}

// ──────────────── 身份管理 ────────────────

export async function getChannelIdentityByMode(
  db: DatabaseClient,
  channelId: bigint,
  userId: bigint,
  mode: 'public' | 'anonymous',
) {
  const [row] = await db
    .select()
    .from(v1ChannelIdentities)
    .where(
      and(
        eq(v1ChannelIdentities.channelId, channelId),
        eq(v1ChannelIdentities.userId, userId),
        eq(v1ChannelIdentities.mode, mode),
      ),
    )
    .limit(1)

  return row ?? null
}

export async function getUserChannelIdentities(
  db: DatabaseClient,
  channelId: bigint,
  userId: bigint,
) {
  const rows = await db
    .select()
    .from(v1ChannelIdentities)
    .where(
      and(
        eq(v1ChannelIdentities.channelId, channelId),
        eq(v1ChannelIdentities.userId, userId),
      ),
    )

  return rows
}

export async function getChannelIdentity(
  db: DatabaseClient,
  channelId: bigint,
  userId: bigint,
) {
  const [row] = await db
    .select()
    .from(v1ChannelIdentities)
    .where(
      and(
        eq(v1ChannelIdentities.channelId, channelId),
        eq(v1ChannelIdentities.userId, userId),
        eq(v1ChannelIdentities.isActive, true),
      ),
    )
    .limit(1)

  return row ?? null
}

export async function getChannelIdentityById(
  db: DatabaseClient,
  identityId: bigint,
) {
  const [row] = await db
    .select()
    .from(v1ChannelIdentities)
    .where(eq(v1ChannelIdentities.id, identityId))
    .limit(1)

  return row ?? null
}

export interface CreateChannelIdentityInput {
  channelId: bigint
  userId: bigint
  mode: 'public' | 'anonymous'
  anonymousName?: string | undefined
  anonymousSeed?: string | undefined
}

export async function createChannelIdentity(
  db: DatabaseClient,
  input: CreateChannelIdentityInput,
) {
  const [identity] = await db
    .insert(v1ChannelIdentities)
    .values({
      channelId: input.channelId,
      userId: input.userId,
      mode: input.mode,
      isActive: true,
      anonymousName: input.anonymousName ?? null,
      anonymousSeed: input.anonymousSeed ?? null,
    })
    .returning()

  return identity!
}

export async function updateChannelIdentityActive(
  db: DatabaseClient,
  channelId: bigint,
  userId: bigint,
  mode: 'public' | 'anonymous',
) {
  // 先把该用户在该频道的所有身份设为非激活
  await db
    .update(v1ChannelIdentities)
    .set({ isActive: false, updatedAt: new Date() })
    .where(
      and(
        eq(v1ChannelIdentities.channelId, channelId),
        eq(v1ChannelIdentities.userId, userId),
      ),
    )

  // 再激活指定模式的身份
  await db
    .update(v1ChannelIdentities)
    .set({ isActive: true, updatedAt: new Date() })
    .where(
      and(
        eq(v1ChannelIdentities.channelId, channelId),
        eq(v1ChannelIdentities.userId, userId),
        eq(v1ChannelIdentities.mode, mode),
      ),
    )
}

export async function listChannelIdentities(
  db: DatabaseClient,
  channelId: bigint,
) {
  const rows = await db
    .select({
      id: v1ChannelIdentities.id,
      channelId: v1ChannelIdentities.channelId,
      userId: v1ChannelIdentities.userId,
      mode: v1ChannelIdentities.mode,
      isActive: v1ChannelIdentities.isActive,
      anonymousName: v1ChannelIdentities.anonymousName,
      anonymousSeed: v1ChannelIdentities.anonymousSeed,
      createdAt: v1ChannelIdentities.createdAt,
      username: v1Users.username,
      nickname: v1Users.nickname,
      avatarUrl: v1Users.avatarUrl,
    })
    .from(v1ChannelIdentities)
    .innerJoin(v1Users, eq(v1Users.id, v1ChannelIdentities.userId))
    .where(eq(v1ChannelIdentities.channelId, channelId))

  return rows
}

export async function listChannelAnonymousNames(
  db: DatabaseClient,
  channelId: bigint,
) {
  const rows = await db
    .select({ anonymousName: v1ChannelIdentities.anonymousName })
    .from(v1ChannelIdentities)
    .where(
      and(
        eq(v1ChannelIdentities.channelId, channelId),
        eq(v1ChannelIdentities.mode, 'anonymous'),
      ),
    )

  return new Set(rows.map(r => r.anonymousName).filter(Boolean))
}

// ──────────────── 消息 CRUD ────────────────

export interface CreateChannelMessageInput {
  channelId: bigint
  identityId: bigint
  type?: 'text' | 'image' | 'file' | 'voice' | 'system'
  content?: string | undefined
  replyToId?: bigint | undefined
  metadata?: Record<string, unknown> | undefined
}

export async function createChannelMessage(
  db: DatabaseClient,
  input: CreateChannelMessageInput,
) {
  const [message] = await db
    .insert(v1ChannelMessages)
    .values({
      channelId: input.channelId,
      identityId: input.identityId,
      type: input.type ?? 'text',
      content: input.content ?? null,
      replyToId: input.replyToId ?? null,
      metadata: input.metadata ?? null,
    })
    .returning()

  return message!
}

export interface GetChannelMessagesOptions {
  before?: bigint
  limit?: number
}

export async function getChannelMessages(
  db: DatabaseClient,
  channelId: bigint,
  options: GetChannelMessagesOptions = {},
) {
  const limit = options.limit ?? 50

  const conditions = [
    eq(v1ChannelMessages.channelId, channelId),
    eq(v1ChannelMessages.isDeleted, false),
  ]

  if (options.before) {
    conditions.push(lt(v1ChannelMessages.id, options.before))
  }

  const rows = await db
    .select({
      id: v1ChannelMessages.id,
      channelId: v1ChannelMessages.channelId,
      identityId: v1ChannelMessages.identityId,
      type: v1ChannelMessages.type,
      content: v1ChannelMessages.content,
      replyToId: v1ChannelMessages.replyToId,
      metadata: v1ChannelMessages.metadata,
      isPinned: v1ChannelMessages.isPinned,
      isAnnouncement: v1ChannelMessages.isAnnouncement,
      createdAt: v1ChannelMessages.createdAt,
      identityMode: v1ChannelIdentities.mode,
      anonymousName: v1ChannelIdentities.anonymousName,
      anonymousSeed: v1ChannelIdentities.anonymousSeed,
      userId: v1ChannelIdentities.userId,
      username: v1Users.username,
      nickname: v1Users.nickname,
      avatarUrl: v1Users.avatarUrl,
    })
    .from(v1ChannelMessages)
    .innerJoin(v1ChannelIdentities, eq(v1ChannelIdentities.id, v1ChannelMessages.identityId))
    .innerJoin(v1Users, eq(v1Users.id, v1ChannelIdentities.userId))
    .where(and(...conditions))
    .orderBy(desc(v1ChannelMessages.id))
    .limit(limit)

  return rows
}

export async function getMessageById(
  db: DatabaseClient,
  messageId: bigint,
) {
  const [row] = await db
    .select()
    .from(v1ChannelMessages)
    .where(eq(v1ChannelMessages.id, messageId))
    .limit(1)

  return row ?? null
}

export async function softDeleteMessage(
  db: DatabaseClient,
  messageId: bigint,
) {
  await db
    .update(v1ChannelMessages)
    .set({ isDeleted: true })
    .where(eq(v1ChannelMessages.id, messageId))
}

export async function updateMessagePin(
  db: DatabaseClient,
  messageId: bigint,
  isPinned: boolean,
) {
  await db
    .update(v1ChannelMessages)
    .set({ isPinned })
    .where(eq(v1ChannelMessages.id, messageId))
}

export async function updateMessageAnnouncement(
  db: DatabaseClient,
  messageId: bigint,
  isAnnouncement: boolean,
) {
  await db
    .update(v1ChannelMessages)
    .set({ isAnnouncement })
    .where(eq(v1ChannelMessages.id, messageId))
}

export async function getPinnedMessages(
  db: DatabaseClient,
  channelId: bigint,
) {
  const rows = await db
    .select({
      id: v1ChannelMessages.id,
      channelId: v1ChannelMessages.channelId,
      identityId: v1ChannelMessages.identityId,
      type: v1ChannelMessages.type,
      content: v1ChannelMessages.content,
      replyToId: v1ChannelMessages.replyToId,
      metadata: v1ChannelMessages.metadata,
      isPinned: v1ChannelMessages.isPinned,
      isAnnouncement: v1ChannelMessages.isAnnouncement,
      createdAt: v1ChannelMessages.createdAt,
      identityMode: v1ChannelIdentities.mode,
      anonymousName: v1ChannelIdentities.anonymousName,
      anonymousSeed: v1ChannelIdentities.anonymousSeed,
      userId: v1ChannelIdentities.userId,
      username: v1Users.username,
      nickname: v1Users.nickname,
      avatarUrl: v1Users.avatarUrl,
    })
    .from(v1ChannelMessages)
    .innerJoin(v1ChannelIdentities, eq(v1ChannelIdentities.id, v1ChannelMessages.identityId))
    .innerJoin(v1Users, eq(v1Users.id, v1ChannelIdentities.userId))
    .where(
      and(
        eq(v1ChannelMessages.channelId, channelId),
        eq(v1ChannelMessages.isPinned, true),
        eq(v1ChannelMessages.isDeleted, false),
      ),
    )
    .orderBy(desc(v1ChannelMessages.createdAt))

  return rows
}

export async function getAnnouncementMessages(
  db: DatabaseClient,
  channelId: bigint,
) {
  const rows = await db
    .select({
      id: v1ChannelMessages.id,
      channelId: v1ChannelMessages.channelId,
      identityId: v1ChannelMessages.identityId,
      type: v1ChannelMessages.type,
      content: v1ChannelMessages.content,
      replyToId: v1ChannelMessages.replyToId,
      metadata: v1ChannelMessages.metadata,
      isPinned: v1ChannelMessages.isPinned,
      isAnnouncement: v1ChannelMessages.isAnnouncement,
      createdAt: v1ChannelMessages.createdAt,
      identityMode: v1ChannelIdentities.mode,
      anonymousName: v1ChannelIdentities.anonymousName,
      anonymousSeed: v1ChannelIdentities.anonymousSeed,
      userId: v1ChannelIdentities.userId,
      username: v1Users.username,
      nickname: v1Users.nickname,
      avatarUrl: v1Users.avatarUrl,
    })
    .from(v1ChannelMessages)
    .innerJoin(v1ChannelIdentities, eq(v1ChannelIdentities.id, v1ChannelMessages.identityId))
    .innerJoin(v1Users, eq(v1Users.id, v1ChannelIdentities.userId))
    .where(
      and(
        eq(v1ChannelMessages.channelId, channelId),
        eq(v1ChannelMessages.isAnnouncement, true),
        eq(v1ChannelMessages.isDeleted, false),
      ),
    )
    .orderBy(desc(v1ChannelMessages.createdAt))

  return rows
}

// ──────────────── 搜索 ────────────────

export interface SearchChannelMessagesOptions {
  before?: bigint
  limit?: number
}

export async function searchChannelMessages(
  db: DatabaseClient,
  channelId: bigint,
  query: string,
  options: SearchChannelMessagesOptions = {},
) {
  const limit = options.limit ?? 50
  const pattern = `%${query}%`

  const conditions = [
    eq(v1ChannelMessages.channelId, channelId),
    eq(v1ChannelMessages.isDeleted, false),
    ilike(v1ChannelMessages.content, pattern),
  ]

  if (options.before) {
    conditions.push(lt(v1ChannelMessages.id, options.before))
  }

  const rows = await db
    .select({
      id: v1ChannelMessages.id,
      channelId: v1ChannelMessages.channelId,
      identityId: v1ChannelMessages.identityId,
      type: v1ChannelMessages.type,
      content: v1ChannelMessages.content,
      replyToId: v1ChannelMessages.replyToId,
      metadata: v1ChannelMessages.metadata,
      isPinned: v1ChannelMessages.isPinned,
      isAnnouncement: v1ChannelMessages.isAnnouncement,
      createdAt: v1ChannelMessages.createdAt,
      identityMode: v1ChannelIdentities.mode,
      anonymousName: v1ChannelIdentities.anonymousName,
      anonymousSeed: v1ChannelIdentities.anonymousSeed,
      userId: v1ChannelIdentities.userId,
      username: v1Users.username,
      nickname: v1Users.nickname,
      avatarUrl: v1Users.avatarUrl,
    })
    .from(v1ChannelMessages)
    .innerJoin(v1ChannelIdentities, eq(v1ChannelIdentities.id, v1ChannelMessages.identityId))
    .innerJoin(v1Users, eq(v1Users.id, v1ChannelIdentities.userId))
    .where(and(...conditions))
    .orderBy(desc(v1ChannelMessages.id))
    .limit(limit)

  return rows
}

// ──────────────── 未读游标 ────────────────

export async function getReadCursor(
  db: DatabaseClient,
  channelId: bigint,
  userId: bigint,
) {
  const [row] = await db
    .select()
    .from(v1ChannelReadCursors)
    .where(
      and(
        eq(v1ChannelReadCursors.channelId, channelId),
        eq(v1ChannelReadCursors.userId, userId),
      ),
    )
    .limit(1)

  return row ?? null
}

export async function upsertReadCursor(
  db: DatabaseClient,
  channelId: bigint,
  userId: bigint,
  lastReadMessageId: bigint,
) {
  await db
    .insert(v1ChannelReadCursors)
    .values({ channelId, userId, lastReadMessageId })
    .onConflictDoUpdate({
      target: [v1ChannelReadCursors.channelId, v1ChannelReadCursors.userId],
      set: { lastReadMessageId, updatedAt: new Date() },
      where: lt(v1ChannelReadCursors.lastReadMessageId, lastReadMessageId),
    })
}

export async function getUnreadCount(
  db: DatabaseClient,
  channelId: bigint,
  lastReadMessageId: bigint,
) {
  const [result] = await db
    .select({ count: count() })
    .from(v1ChannelMessages)
    .where(
      and(
        eq(v1ChannelMessages.channelId, channelId),
        eq(v1ChannelMessages.isDeleted, false),
        gt(v1ChannelMessages.id, lastReadMessageId),
      ),
    )

  return result?.count ?? 0
}

// ──────────────── 频道信息 ────────────────

interface ChannelCircleInfo {
  channelId: bigint
  channelName: string
  channelSlug: string
  channelStatus: string
  channelVisibility: string
  circleId: bigint
  circleName: string
  circleSlug: string
  circleStatus: string
}

export async function getChannelByCircleSlug(
  db: DatabaseClient,
  circleSlug: string,
): Promise<ChannelCircleInfo | null> {
  const [row] = await db
    .select({
      channelId: v1CircleChannels.id,
      channelName: v1CircleChannels.name,
      channelSlug: v1CircleChannels.slug,
      channelStatus: v1CircleChannels.status,
      channelVisibility: v1CircleChannels.visibility,
      circleId: v1Circles.id,
      circleName: v1Circles.name,
      circleSlug: v1Circles.slug,
      circleStatus: v1Circles.status,
    })
    .from(v1CircleChannels)
    .innerJoin(v1Circles, eq(v1Circles.id, v1CircleChannels.circleId))
    .where(
      and(
        eq(v1Circles.slug, circleSlug),
        eq(v1CircleChannels.slug, 'general'),
        eq(v1CircleChannels.status, 'active'),
        eq(v1Circles.status, 'active'),
      ),
    )
    .limit(1)

  if (row)
    return row

  // Auto-create general channel if circle exists but has no channel
  return ensureGeneralChannel(db, circleSlug)
}

/**
 * Auto-create a general channel for a circle that doesn't have one yet.
 * Returns the channel info or null if the circle doesn't exist / is inactive.
 */
export async function ensureGeneralChannel(
  db: DatabaseClient,
  circleSlug: string,
): Promise<ChannelCircleInfo | null> {
  const [circle] = await db
    .select({ id: v1Circles.id, name: v1Circles.name, slug: v1Circles.slug, status: v1Circles.status })
    .from(v1Circles)
    .where(and(eq(v1Circles.slug, circleSlug), eq(v1Circles.status, 'active')))
    .limit(1)

  if (!circle)
    return null

  // Check again in case of race condition
  const [existing] = await db
    .select({ id: v1CircleChannels.id })
    .from(v1CircleChannels)
    .where(and(eq(v1CircleChannels.circleId, circle.id), eq(v1CircleChannels.slug, 'general')))
    .limit(1)

  if (existing) {
    return getChannelByCircleSlug(db, circleSlug)
  }

  const [channel] = await db
    .insert(v1CircleChannels)
    .values({
      circleId: circle.id,
      name: '综合频道',
      slug: 'general',
      description: null,
      status: 'active',
      visibility: 'public',
      joinPolicy: 'open',
    })
    .returning()

  return {
    channelId: channel!.id,
    channelName: channel!.name,
    channelSlug: channel!.slug,
    channelStatus: channel!.status,
    channelVisibility: channel!.visibility,
    circleId: circle.id,
    circleName: circle.name,
    circleSlug: circle.slug,
    circleStatus: circle.status,
  }
}

export async function getUserUnreadChannels(
  db: DatabaseClient,
  userId: bigint,
) {
  // 先查用户加入的所有活跃圈子
  const memberCircles = await db
    .select({
      circleId: v1Circles.id,
      circleSlug: v1Circles.slug,
    })
    .from(v1CircleMembers)
    .innerJoin(v1Circles, eq(v1Circles.id, v1CircleMembers.circleId))
    .where(
      and(
        eq(v1CircleMembers.userId, userId),
        eq(v1CircleMembers.status, 'active'),
        eq(v1Circles.status, 'active'),
      ),
    )

  // 为没有频道的圈子自动创建 general 频道
  for (const mc of memberCircles) {
    await ensureGeneralChannel(db, mc.circleSlug)
  }

  // 获取用户加入的所有活跃圈子的默认频道
  const channels = await db
    .select({
      channelId: v1CircleChannels.id,
      channelName: v1CircleChannels.name,
      channelSlug: v1CircleChannels.slug,
      circleId: v1Circles.id,
      circleName: v1Circles.name,
      circleSlug: v1Circles.slug,
      circleIcon: v1Circles.icon,
      circleColor: v1Circles.color,
      memberRole: v1CircleMembers.role,
    })
    .from(v1CircleMembers)
    .innerJoin(v1Circles, eq(v1Circles.id, v1CircleMembers.circleId))
    .innerJoin(v1CircleChannels, eq(v1CircleChannels.circleId, v1Circles.id))
    .where(
      and(
        eq(v1CircleMembers.userId, userId),
        eq(v1CircleMembers.status, 'active'),
        eq(v1Circles.status, 'active'),
        eq(v1CircleChannels.status, 'active'),
        eq(v1CircleChannels.slug, 'general'),
      ),
    )

  // 批量获取每个频道的未读数和最新消息
  const result = await Promise.all(
    channels.map(async (channel) => {
      // 获取读取游标
      const cursor = await getReadCursor(db, channel.channelId, userId)
      const lastReadId = cursor?.lastReadMessageId ?? 0n

      // 未读数
      const unread = await getUnreadCount(db, channel.channelId, lastReadId)

      // 最新一条消息
      const [lastMessage] = await db
        .select({
          id: v1ChannelMessages.id,
          content: v1ChannelMessages.content,
          type: v1ChannelMessages.type,
          createdAt: v1ChannelMessages.createdAt,
        })
        .from(v1ChannelMessages)
        .where(
          and(
            eq(v1ChannelMessages.channelId, channel.channelId),
            eq(v1ChannelMessages.isDeleted, false),
          ),
        )
        .orderBy(desc(v1ChannelMessages.id))
        .limit(1)

      return {
        channelId: channel.channelId,
        channelName: channel.channelName,
        channelSlug: channel.channelSlug,
        circleId: channel.circleId,
        circleName: channel.circleName,
        circleSlug: channel.circleSlug,
        circleIcon: channel.circleIcon,
        circleColor: channel.circleColor,
        memberRole: channel.memberRole,
        unreadCount: unread,
        lastMessage: lastMessage
          ? { content: lastMessage.content, type: lastMessage.type }
          : null,
        lastMessageAt: lastMessage?.createdAt ?? null,
      }
    }),
  )

  return result
}

export async function isCircleMember(
  db: DatabaseClient,
  circleId: bigint,
  userId: bigint,
) {
  const [row] = await db
    .select({
      role: v1CircleMembers.role,
      status: v1CircleMembers.status,
    })
    .from(v1CircleMembers)
    .where(
      and(
        eq(v1CircleMembers.circleId, circleId),
        eq(v1CircleMembers.userId, userId),
        eq(v1CircleMembers.status, 'active'),
      ),
    )
    .limit(1)

  return row ?? null
}

export async function getCircleIdByChannelId(
  db: DatabaseClient,
  channelId: bigint,
): Promise<bigint | null> {
  const [row] = await db
    .select({ circleId: v1CircleChannels.circleId })
    .from(v1CircleChannels)
    .where(
      and(
        eq(v1CircleChannels.id, channelId),
        eq(v1CircleChannels.status, 'active'),
      ),
    )
    .limit(1)

  return row?.circleId ?? null
}

// ──────────────── 圈子成员 ────────────────

export async function getCircleMemberUserIds(
  db: DatabaseClient,
  circleId: bigint,
): Promise<bigint[]> {
  const rows = await db
    .select({ userId: v1CircleMembers.userId })
    .from(v1CircleMembers)
    .where(
      and(
        eq(v1CircleMembers.circleId, circleId),
        eq(v1CircleMembers.status, 'active'),
      ),
    )

  return rows.map(r => r.userId)
}

// ──────────────── 清理 ────────────────

export async function cleanupExpiredMessages(
  db: DatabaseClient,
  maxAgeDays: number,
) {
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - maxAgeDays)

  const result = await db
    .delete(v1ChannelMessages)
    .where(lt(v1ChannelMessages.createdAt, cutoff))
    .returning({ id: v1ChannelMessages.id })

  return result.length
}

export async function cleanupExcessMessages(
  db: DatabaseClient,
  channelId: bigint,
  maxCount: number,
) {
  // 找到第 maxCount 条消息的 id 作为截断点
  const rows = await db
    .select({ id: v1ChannelMessages.id })
    .from(v1ChannelMessages)
    .where(eq(v1ChannelMessages.channelId, channelId))
    .orderBy(desc(v1ChannelMessages.id))
    .limit(1)
    .offset(maxCount)

  const cutoffRow = rows[0]
  if (!cutoffRow) {
    return 0
  }

  const result = await db
    .delete(v1ChannelMessages)
    .where(
      and(
        eq(v1ChannelMessages.channelId, channelId),
        lt(v1ChannelMessages.id, cutoffRow.id),
      ),
    )
    .returning({ id: v1ChannelMessages.id })

  return result.length
}

export async function getActiveChannelIds(db: DatabaseClient) {
  const rows = await db
    .select({ id: v1CircleChannels.id })
    .from(v1CircleChannels)
    .where(eq(v1CircleChannels.status, 'active'))
  return rows.map(r => r.id)
}

export async function cleanupSoftDeletedMessages(
  db: DatabaseClient,
  olderThanDays: number,
) {
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - olderThanDays)

  const result = await db
    .delete(v1ChannelMessages)
    .where(
      and(
        eq(v1ChannelMessages.isDeleted, true),
        lt(v1ChannelMessages.createdAt, cutoff),
      ),
    )
    .returning({ id: v1ChannelMessages.id })

  return result.length
}
