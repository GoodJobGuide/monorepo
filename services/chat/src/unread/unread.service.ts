import type { DatabaseClient } from '@goodjob/db'
import type { Redis } from 'ioredis'
import { getReadCursor, getUnreadCount, getUserUnreadChannels, upsertReadCursor } from '@goodjob/db'
import { Inject, Injectable } from '@nestjs/common'
import { DATABASE_CLIENT, REDIS_CLIENT } from '../common/constants'

const UNREAD_TTL = 3600

function cacheKey(userId: bigint, channelId: bigint): string {
  return `chat:unread:${userId}:${channelId}`
}

@Injectable()
export class UnreadService {
  constructor(
    @Inject(DATABASE_CLIENT) private readonly db: DatabaseClient,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {}

  /**
   * Mark messages as read for a user in a channel.
   * Updates both Redis cache (set to 0) and DB cursor.
   */
  async markRead(channelId: bigint, userId: bigint, messageId: bigint): Promise<void> {
    const key = cacheKey(userId, channelId)
    await this.redis.set(key, '0', 'EX', UNREAD_TTL)
    await upsertReadCursor(this.db, channelId, userId, messageId)
  }

  /**
   * Get unread count for a user in a channel.
   * Checks Redis cache first, falls back to DB.
   */
  async getUnread(channelId: bigint, userId: bigint): Promise<number> {
    const key = cacheKey(userId, channelId)
    const cached = await this.redis.get(key)
    if (cached !== null)
      return Number(cached)

    // Fall back to DB
    const cursor = await getReadCursor(this.db, channelId, userId)
    const lastReadId = cursor?.lastReadMessageId ?? 0n
    const count = await getUnreadCount(this.db, channelId, lastReadId)
    await this.redis.set(key, String(count), 'EX', UNREAD_TTL)
    return count
  }

  /**
   * Increment unread count for all channel members except the sender.
   * Called when a new message is sent.
   * Uses Redis pipeline for efficiency.
   */
  async incrementUnread(
    channelId: bigint,
    excludeUserId: bigint,
    memberUserIds: bigint[],
    onlineUserIds?: Set<bigint>,
  ): Promise<void> {
    const pipeline = this.redis.pipeline()
    for (const uid of memberUserIds) {
      if (uid !== excludeUserId && !onlineUserIds?.has(uid)) {
        const key = cacheKey(uid, channelId)
        pipeline.incr(key)
        pipeline.expire(key, UNREAD_TTL)
      }
    }
    await pipeline.exec()
  }

  /**
   * Get all channels with unread counts for a user.
   * Delegates to the DB query which handles the full join.
   */
  async getUserUnreadChannels(userId: bigint) {
    return getUserUnreadChannels(this.db, userId)
  }

  /**
   * Invalidate cached unread count for a user in a channel.
   * Used when messages are deleted or other events change the count.
   */
  async invalidateCache(channelId: bigint, userId: bigint): Promise<void> {
    const key = cacheKey(userId, channelId)
    await this.redis.del(key)
  }

  /**
   * Invalidate all cached unread counts for a channel.
   * Used when a message is deleted, which changes counts for all users.
   */
  async invalidateChannelCache(channelId: bigint): Promise<void> {
    const pattern = `chat:unread:*:${channelId}`
    let cursor = '0'
    do {
      const [nextCursor, keys] = await this.redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100)
      cursor = nextCursor
      if (keys.length > 0) {
        await this.redis.del(...keys)
      }
    } while (cursor !== '0')
  }
}
