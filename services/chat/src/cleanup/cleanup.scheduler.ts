import type { DatabaseClient } from '@goodjob/db'
import process from 'node:process'
import { cleanupExcessMessages, cleanupExpiredMessages, cleanupSoftDeletedMessages, getActiveChannelIds } from '@goodjob/db'
import { Inject, Injectable } from '@nestjs/common'
import { Cron } from '@nestjs/schedule'
import { DATABASE_CLIENT } from '../common/constants'

const MAX_MESSAGE_AGE_DAYS = 180
const MAX_MESSAGES_PER_CHANNEL = 5000
const SOFT_DELETE_RETENTION_DAYS = 7

@Injectable()
export class CleanupScheduler {
  constructor(
    @Inject(DATABASE_CLIENT) private readonly db: DatabaseClient,
  ) {}

  /**
   * Run daily at 03:00 — remove messages older than 180 days
   * and cap each channel at 5000 messages.
   */
  @Cron('0 3 * * *')
  async handleExpiredMessages() {
    try {
      await cleanupExpiredMessages(this.db, MAX_MESSAGE_AGE_DAYS)

      // Get all active channels and clean up excess messages
      const channelIds = await getActiveChannelIds(this.db)

      for (const channelId of channelIds) {
        await cleanupExcessMessages(this.db, channelId, MAX_MESSAGES_PER_CHANNEL)
      }

      process.stdout.write(`[cleanup] expired message cleanup complete, processed ${channelIds.length} channels\n`)
    }
    catch (error) {
      process.stderr.write(`[cleanup] expired message cleanup failed: ${error instanceof Error ? error.message : String(error)}\n`)
    }
  }

  /**
   * Run daily at 04:00 — permanently remove soft-deleted messages older than 7 days.
   */
  @Cron('0 4 * * *')
  async handleSoftDeleted() {
    try {
      await cleanupSoftDeletedMessages(this.db, SOFT_DELETE_RETENTION_DAYS)
      process.stdout.write(`[cleanup] soft-deleted message cleanup complete\n`)
    }
    catch (error) {
      process.stderr.write(`[cleanup] soft-deleted message cleanup failed: ${error instanceof Error ? error.message : String(error)}\n`)
    }
  }
}
