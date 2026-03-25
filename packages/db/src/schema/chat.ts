import { index, pgTable, primaryKey, uniqueIndex } from 'drizzle-orm/pg-core'

import { v1Users } from './identity'
import {
  bigIntId,
  bigIntRef,
  boolField,
  channelIdentityModeEnum,
  channelMessageTypeEnum,
  createdAt,
  longText,
  metadataField,
  shortText,
  updatedAt,
} from './shared'
import { v1CircleChannels } from './taxonomy'

export const v1ChannelIdentities = pgTable('v1_biz_channel_identities', {
  id: bigIntId(),
  channelId: bigIntRef('channel_id').notNull().references(() => v1CircleChannels.id, { onDelete: 'cascade' }),
  userId: bigIntRef('user_id').notNull().references(() => v1Users.id, { onDelete: 'cascade' }),
  mode: channelIdentityModeEnum('mode').default('public').notNull(),
  isActive: boolField('is_active', true),
  anonymousName: shortText('anonymous_name', 50),
  anonymousSeed: shortText('anonymous_seed', 50),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  channelUserModeUnique: uniqueIndex('v1_channel_identities_channel_user_mode_unique').on(table.channelId, table.userId, table.mode),
  channelIndex: index('v1_channel_identities_channel_idx').on(table.channelId),
  channelUserActiveIndex: index('v1_channel_identities_channel_user_active_idx').on(table.channelId, table.userId, table.isActive),
}))

export const v1ChannelMessages = pgTable('v1_biz_channel_messages', {
  id: bigIntId(),
  channelId: bigIntRef('channel_id').notNull().references(() => v1CircleChannels.id, { onDelete: 'cascade' }),
  identityId: bigIntRef('identity_id').notNull().references(() => v1ChannelIdentities.id, { onDelete: 'cascade' }),
  type: channelMessageTypeEnum('type').default('text').notNull(),
  content: longText('content'),
  replyToId: bigIntRef('reply_to_id'),
  metadata: metadataField(),
  isPinned: boolField('is_pinned', false),
  isAnnouncement: boolField('is_announcement', false),
  isDeleted: boolField('is_deleted', false),
  createdAt: createdAt(),
}, table => ({
  channelCreatedIndex: index('v1_channel_messages_channel_created_idx').on(table.channelId, table.createdAt),
  channelPinnedIndex: index('v1_channel_messages_channel_pinned_idx').on(table.channelId, table.isPinned),
  channelAnnouncementIndex: index('v1_channel_messages_channel_announcement_idx').on(table.channelId, table.isAnnouncement),
}))

export const v1ChannelReadCursors = pgTable('v1_biz_channel_read_cursors', {
  channelId: bigIntRef('channel_id').notNull().references(() => v1CircleChannels.id, { onDelete: 'cascade' }),
  userId: bigIntRef('user_id').notNull().references(() => v1Users.id, { onDelete: 'cascade' }),
  lastReadMessageId: bigIntRef('last_read_message_id').notNull(),
  updatedAt: updatedAt(),
}, table => ({
  pk: primaryKey({ columns: [table.channelId, table.userId], name: 'v1_channel_read_cursors_pk' }),
}))
