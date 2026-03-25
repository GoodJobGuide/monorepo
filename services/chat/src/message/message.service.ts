import type { DatabaseClient } from '@goodjob/db'
import {
  createChannelMessage,
  getAnnouncementMessages,
  getChannelIdentityById,
  getChannelMessages,
  getMessageById,
  getPinnedMessages,
  getUserChannelIdentities,
  isCircleMember,
  searchChannelMessages,
  softDeleteMessage,
  updateMessageAnnouncement,
  updateMessagePin,
} from '@goodjob/db'
import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { DATABASE_CLIENT } from '../common/constants'

const PRIVILEGED_ROLES = new Set(['owner', 'admin', 'moderator'])

@Injectable()
export class MessageService {
  constructor(
    @Inject(DATABASE_CLIENT) private readonly db: DatabaseClient,
  ) {}

  async sendMessage(
    channelId: bigint,
    identityId: bigint,
    input: {
      type: 'text' | 'image' | 'file' | 'voice' | 'system'
      content?: string
      replyToId?: bigint
      metadata?: Record<string, unknown>
    },
  ) {
    return createChannelMessage(this.db, {
      channelId,
      identityId,
      type: input.type,
      content: input.content,
      replyToId: input.replyToId,
      metadata: input.metadata,
    })
  }

  async deleteMessage(messageId: bigint, userId: bigint, circleId: bigint) {
    const msg = await getMessageById(this.db, messageId)
    if (!msg || msg.isDeleted) {
      throw new NotFoundException('Message not found')
    }

    const member = await isCircleMember(this.db, circleId, userId)
    if (!member) {
      throw new ForbiddenException('Not a circle member')
    }

    const isPrivileged = PRIVILEGED_ROLES.has(member.role)
    if (!isPrivileged) {
      const isAuthor = await this.isMessageAuthor(msg.identityId, msg.channelId, userId)
      if (!isAuthor) {
        throw new ForbiddenException('No permission to delete this message')
      }
    }

    await softDeleteMessage(this.db, messageId)
  }

  async pinMessage(messageId: bigint, userId: bigint, circleId: bigint, pinned: boolean) {
    const msg = await getMessageById(this.db, messageId)
    if (!msg || msg.isDeleted) {
      throw new NotFoundException('Message not found')
    }

    await this.assertPrivilegedRole(circleId, userId)

    await updateMessagePin(this.db, messageId, pinned)
  }

  async announceMessage(messageId: bigint, userId: bigint, circleId: bigint, isAnnouncement: boolean) {
    const msg = await getMessageById(this.db, messageId)
    if (!msg || msg.isDeleted) {
      throw new NotFoundException('Message not found')
    }

    await this.assertPrivilegedRole(circleId, userId)

    await updateMessageAnnouncement(this.db, messageId, isAnnouncement)
  }

  async getHistory(channelId: bigint, before?: bigint, limit?: number) {
    const options: { before?: bigint, limit?: number } = {}
    if (before !== undefined)
      options.before = before
    if (limit !== undefined)
      options.limit = limit
    return getChannelMessages(this.db, channelId, options)
  }

  async getPinned(channelId: bigint) {
    return getPinnedMessages(this.db, channelId)
  }

  async getAnnouncements(channelId: bigint) {
    return getAnnouncementMessages(this.db, channelId)
  }

  async search(channelId: bigint, query: string, before?: bigint, limit?: number) {
    const options: { before?: bigint, limit?: number } = {}
    if (before !== undefined)
      options.before = before
    if (limit !== undefined)
      options.limit = limit
    return searchChannelMessages(this.db, channelId, query, options)
  }

  /**
   * Check whether the given userId owns the identity that sent the message.
   * Loads all of the user's identities in the channel and checks for a match.
   */
  private async isMessageAuthor(
    identityId: bigint,
    channelId: bigint,
    userId: bigint,
  ): Promise<boolean> {
    // Fast path: look up the identity directly
    const identity = await getChannelIdentityById(this.db, identityId)
    if (identity && identity.userId === userId) {
      return true
    }

    // Fallback: check all user identities in the channel
    const identities = await getUserChannelIdentities(this.db, channelId, userId)
    return identities.some(i => i.id === identityId)
  }

  /**
   * Assert that the user holds owner/admin/moderator role in the circle.
   */
  private async assertPrivilegedRole(circleId: bigint, userId: bigint): Promise<void> {
    const member = await isCircleMember(this.db, circleId, userId)
    if (!member) {
      throw new ForbiddenException('Not a circle member')
    }
    if (!PRIVILEGED_ROLES.has(member.role)) {
      throw new ForbiddenException('Insufficient permissions')
    }
  }
}
