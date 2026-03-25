import { index, pgTable, primaryKey, uniqueIndex, varchar } from 'drizzle-orm/pg-core'

import { v1Users } from './identity'
import {
  authHistoryTargetTypeEnum,
  bigIntRef,
  createdAt,
  metadataField,
  oauthProviderEnum,
  shortText,
  updatedAt,
  uuidId,
} from './shared'

export const v1OAuthAccounts = pgTable('v1_auth_oauth_accounts', {
  id: uuidId(),
  userId: bigIntRef('user_id').notNull().references(() => v1Users.id, { onDelete: 'cascade' }),
  provider: oauthProviderEnum('provider').notNull(),
  providerUserId: varchar('provider_user_id', { length: 255 }).notNull(),
  providerEmail: varchar('provider_email', { length: 255 }),
  providerLogin: shortText('provider_login', 120),
  providerName: shortText('provider_name', 120),
  providerAvatarUrl: varchar('provider_avatar_url', { length: 1024 }),
  metadata: metadataField(),
  linkedAt: createdAt('linked_at'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  providerAccountUnique: uniqueIndex('v1_oauth_accounts_provider_user_unique').on(
    table.provider,
    table.providerUserId,
  ),
  userProviderUnique: uniqueIndex('v1_oauth_accounts_user_provider_unique').on(
    table.userId,
    table.provider,
  ),
  userIndex: index('v1_oauth_accounts_user_idx').on(table.userId),
}))

export const v1UserBlocks = pgTable('v1_auth_user_blocks', {
  userId: bigIntRef('user_id').notNull().references(() => v1Users.id, { onDelete: 'cascade' }),
  blockedUserId: bigIntRef('blocked_user_id').notNull().references(() => v1Users.id, { onDelete: 'cascade' }),
  createdAt: createdAt(),
}, table => ({
  pk: primaryKey({
    columns: [table.userId, table.blockedUserId],
    name: 'v1_user_blocks_pk',
  }),
  blockedIndex: index('v1_user_blocks_blocked_idx').on(table.blockedUserId, table.createdAt),
}))

export const v1BrowseHistories = pgTable('v1_auth_browse_histories', {
  id: uuidId(),
  userId: bigIntRef('user_id').notNull().references(() => v1Users.id, { onDelete: 'cascade' }),
  targetType: authHistoryTargetTypeEnum('target_type').notNull(),
  targetId: varchar('target_id', { length: 128 }).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  path: varchar('path', { length: 512 }).notNull(),
  metadata: metadataField(),
  lastViewedAt: createdAt('last_viewed_at'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  userViewedIndex: index('v1_browse_histories_user_viewed_idx').on(table.userId, table.lastViewedAt),
  userTargetUnique: uniqueIndex('v1_browse_histories_user_target_unique').on(
    table.userId,
    table.targetType,
    table.targetId,
  ),
}))
