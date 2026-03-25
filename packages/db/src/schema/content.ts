import type { AnyPgColumn } from 'drizzle-orm/pg-core'
import { date, index, pgTable, primaryKey, uniqueIndex, varchar } from 'drizzle-orm/pg-core'

import { v1Users } from './identity'
import {
  bigIntId,
  bigIntRef,
  boolField,
  contentStatusEnum,
  createdAt,
  intField,
  longText,
  mentionTargetTypeEnum,
  metadataField,
  nullableTimestamp,
  shortText,
  titleField,
  trustStatusEnum,
  updatedAt,
  uuidId,
  uuidRef,
  visibilityModeEnum,
} from './shared'
import {
  v1Boards,
  v1CircleChannels,
  v1Circles,
  v1Companies,
  v1Industries,
  v1Regions,
  v1RolesCatalog,
  v1Tags,
} from './taxonomy'

export const v1AnonymousIdentities = pgTable('v1_biz_anonymous_identities', {
  id: uuidId(),
  anonymousId: varchar('anonymous_id', { length: 16 }).notNull(),
  actived: boolField('actived', true),
  avatarSeed: shortText('avatar_seed', 64),
  lastIssuedAt: nullableTimestamp('last_issued_at'),
  deactivatedAt: nullableTimestamp('deactivated_at'),
  updatedAt: updatedAt(),
  createdAt: createdAt(),
}, table => ({
  anonymousIdUnique: uniqueIndex('v1_anonymous_identities_anonymous_id_unique').on(table.anonymousId),
}))

export const v1AnonymousTokens = pgTable('v1_biz_anonymous_tokens', {
  id: uuidId(),
  anonymousIdentityId: uuidRef('anonymous_identity_id')
    .notNull()
    .references(() => v1AnonymousIdentities.id, { onDelete: 'cascade' }),
  tokenHash: varchar('token_hash', { length: 128 }).notNull(),
  actived: boolField('actived', true),
  issuedAt: createdAt('issued_at'),
  expiredAt: nullableTimestamp('expired_at'),
  revokedAt: nullableTimestamp('revoked_at'),
  metadata: metadataField(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  tokenHashUnique: uniqueIndex('v1_anonymous_tokens_token_hash_unique').on(table.tokenHash),
  identityActiveIndex: index('v1_anonymous_tokens_identity_active_idx').on(table.anonymousIdentityId, table.actived),
}))

export const v1Posts = pgTable('v1_biz_posts', {
  id: uuidId(),
  boardId: bigIntRef('board_id').notNull().references(() => v1Boards.id, { onDelete: 'restrict' }),
  authorUserId: bigIntRef('author_user_id').references(() => v1Users.id, { onDelete: 'restrict' }),
  anonymousIdentityId: uuidRef('anonymous_identity_id').references(() => v1AnonymousIdentities.id, {
    onDelete: 'set null',
  }),
  title: titleField(),
  excerpt: shortText('excerpt', 500),
  content: longText('content').notNull(),
  speakingMode: visibilityModeEnum('speaking_mode').notNull(),
  status: contentStatusEnum('status').default('pending_review').notNull(),
  trustStatus: trustStatusEnum('trust_status').default('unknown').notNull(),
  trustScore: intField('trust_score'),
  commentCount: intField('comment_count'),
  reactionCount: intField('reaction_count'),
  dislikeCount: intField('dislike_count'),
  favoriteCount: intField('favorite_count'),
  viewCount: intField('view_count'),
  lastCommentAt: nullableTimestamp('last_comment_at'),
  publishedAt: nullableTimestamp('published_at'),
  metadata: metadataField(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  boardPublishedIndex: index('v1_posts_board_published_idx').on(table.boardId, table.publishedAt),
  authorIndex: index('v1_posts_author_idx').on(table.authorUserId),
  statusIndex: index('v1_posts_status_idx').on(table.status),
  statusPublishedIndex: index('v1_posts_status_published_idx').on(table.status, table.publishedAt),
  hotIndex: index('v1_posts_hot_idx').on(table.status, table.reactionCount, table.commentCount, table.publishedAt),
  activeIndex: index('v1_posts_active_idx').on(table.status, table.lastCommentAt, table.publishedAt),
  trustStatusIndex: index('v1_posts_trust_status_idx').on(table.trustStatus),
}))

export const v1PostComments = pgTable('v1_biz_post_comments', {
  id: uuidId(),
  postId: uuidRef('post_id').notNull().references(() => v1Posts.id, { onDelete: 'cascade' }),
  parentCommentId: uuidRef('parent_comment_id').references((): AnyPgColumn => v1PostComments.id, {
    onDelete: 'cascade',
  }),
  authorUserId: bigIntRef('author_user_id').references(() => v1Users.id, { onDelete: 'restrict' }),
  replyToUserId: bigIntRef('reply_to_user_id').references(() => v1Users.id, { onDelete: 'set null' }),
  anonymousIdentityId: uuidRef('anonymous_identity_id').references(() => v1AnonymousIdentities.id, {
    onDelete: 'set null',
  }),
  content: longText('content').notNull(),
  status: contentStatusEnum('status').default('pending_review').notNull(),
  speakingMode: visibilityModeEnum('speaking_mode').notNull(),
  reactionCount: intField('reaction_count'),
  dislikeCount: intField('dislike_count'),
  metadata: metadataField(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  postIndex: index('v1_post_comments_post_idx').on(table.postId, table.createdAt),
  parentIndex: index('v1_post_comments_parent_idx').on(table.parentCommentId),
}))

export const v1PostAttachments = pgTable('v1_biz_post_attachments', {
  id: uuidId(),
  postId: uuidRef('post_id').references(() => v1Posts.id, { onDelete: 'cascade' }),
  commentId: uuidRef('comment_id').references(() => v1PostComments.id, { onDelete: 'cascade' }),
  fileName: varchar('file_name', { length: 255 }).notNull(),
  fileUrl: varchar('file_url', { length: 1024 }).notNull(),
  mimeType: shortText('mime_type', 128),
  fileSize: intField('file_size'),
  metadata: metadataField(),
  createdAt: createdAt(),
}, table => ({
  postIndex: index('v1_post_attachments_post_idx').on(table.postId),
  commentIndex: index('v1_post_attachments_comment_idx').on(table.commentId),
}))

export const v1PostTags = pgTable('v1_biz_post_tags', {
  postId: uuidRef('post_id').notNull().references(() => v1Posts.id, { onDelete: 'cascade' }),
  tagId: bigIntRef('tag_id').notNull().references(() => v1Tags.id, { onDelete: 'cascade' }),
  createdAt: createdAt(),
}, table => ({
  pk: primaryKey({ columns: [table.postId, table.tagId], name: 'v1_post_tags_pk' }),
  tagIndex: index('v1_post_tags_tag_idx').on(table.tagId),
}))

export const v1PostCompanies = pgTable('v1_biz_post_companies', {
  postId: uuidRef('post_id').notNull().references(() => v1Posts.id, { onDelete: 'cascade' }),
  companyId: bigIntRef('company_id').notNull().references(() => v1Companies.id, { onDelete: 'cascade' }),
  createdAt: createdAt(),
}, table => ({
  pk: primaryKey({ columns: [table.postId, table.companyId], name: 'v1_post_companies_pk' }),
  companyIndex: index('v1_post_companies_company_idx').on(table.companyId),
}))

export const v1PostRegions = pgTable('v1_biz_post_regions', {
  postId: uuidRef('post_id').notNull().references(() => v1Posts.id, { onDelete: 'cascade' }),
  regionId: bigIntRef('region_id').notNull().references(() => v1Regions.id, { onDelete: 'cascade' }),
  createdAt: createdAt(),
}, table => ({
  pk: primaryKey({ columns: [table.postId, table.regionId], name: 'v1_post_regions_pk' }),
  regionIndex: index('v1_post_regions_region_idx').on(table.regionId),
}))

export const v1PostIndustries = pgTable('v1_biz_post_industries', {
  postId: uuidRef('post_id').notNull().references(() => v1Posts.id, { onDelete: 'cascade' }),
  industryId: bigIntRef('industry_id')
    .notNull()
    .references(() => v1Industries.id, { onDelete: 'cascade' }),
  createdAt: createdAt(),
}, table => ({
  pk: primaryKey({
    columns: [table.postId, table.industryId],
    name: 'v1_post_industries_pk',
  }),
  industryIndex: index('v1_post_industries_industry_idx').on(table.industryId),
}))

export const v1PostRoles = pgTable('v1_biz_post_roles', {
  postId: uuidRef('post_id').notNull().references(() => v1Posts.id, { onDelete: 'cascade' }),
  roleId: bigIntRef('role_id').notNull().references(() => v1RolesCatalog.id, { onDelete: 'cascade' }),
  createdAt: createdAt(),
}, table => ({
  pk: primaryKey({ columns: [table.postId, table.roleId], name: 'v1_post_roles_pk' }),
}))

export const v1PostCircles = pgTable('v1_biz_post_circles', {
  postId: uuidRef('post_id').notNull().references(() => v1Posts.id, { onDelete: 'cascade' }),
  circleId: bigIntRef('circle_id').notNull().references(() => v1Circles.id, { onDelete: 'cascade' }),
  createdAt: createdAt(),
}, table => ({
  pk: primaryKey({ columns: [table.postId, table.circleId], name: 'v1_post_circles_pk' }),
  circleIndex: index('v1_post_circles_circle_idx').on(table.circleId),
}))

export const v1PostChannels = pgTable('v1_biz_post_channels', {
  postId: uuidRef('post_id').notNull().references(() => v1Posts.id, { onDelete: 'cascade' }),
  channelId: bigIntRef('channel_id').notNull().references(() => v1CircleChannels.id, { onDelete: 'cascade' }),
  createdAt: createdAt(),
}, table => ({
  pk: primaryKey({ columns: [table.postId, table.channelId], name: 'v1_post_channels_pk' }),
}))

export const v1PostMentions = pgTable('v1_biz_post_mentions', {
  id: uuidId(),
  targetType: mentionTargetTypeEnum('target_type').notNull(),
  targetId: varchar('target_id', { length: 64 }).notNull(),
  mentionedUserId: bigIntRef('mentioned_user_id')
    .notNull()
    .references(() => v1Users.id, { onDelete: 'cascade' }),
  createdAt: createdAt(),
}, table => ({
  targetIndex: index('v1_post_mentions_target_idx').on(table.targetType, table.targetId),
  mentionedUserIndex: index('v1_post_mentions_user_idx').on(table.mentionedUserId),
}))

export const v1CommentReactions = pgTable('v1_biz_comment_reactions', {
  id: bigIntId(),
  commentId: uuidRef('comment_id').notNull().references(() => v1PostComments.id, { onDelete: 'cascade' }),
  userId: bigIntRef('user_id').references(() => v1Users.id, { onDelete: 'cascade' }),
  anonymousIdentityId: uuidRef('anonymous_identity_id').references(() => v1AnonymousIdentities.id, {
    onDelete: 'set null',
  }),
  reactionType: varchar('reaction_type', { length: 32 }).default('like').notNull(),
  createdAt: createdAt(),
}, table => ({
  userUnique: uniqueIndex('v1_comment_reactions_user_unique').on(table.commentId, table.userId, table.reactionType),
  anonUnique: uniqueIndex('v1_comment_reactions_anon_unique').on(table.commentId, table.anonymousIdentityId, table.reactionType),
  commentTypeIndex: index('v1_comment_reactions_comment_type_idx').on(table.commentId, table.reactionType),
}))

export const v1PostReactions = pgTable('v1_biz_post_reactions', {
  id: bigIntId(),
  postId: uuidRef('post_id').notNull().references(() => v1Posts.id, { onDelete: 'cascade' }),
  userId: bigIntRef('user_id').references(() => v1Users.id, { onDelete: 'cascade' }),
  anonymousIdentityId: uuidRef('anonymous_identity_id').references(() => v1AnonymousIdentities.id, {
    onDelete: 'set null',
  }),
  reactionType: varchar('reaction_type', { length: 32 }).default('like').notNull(),
  createdAt: createdAt(),
}, table => ({
  userUnique: uniqueIndex('v1_post_reactions_user_unique').on(table.postId, table.userId, table.reactionType),
  anonUnique: uniqueIndex('v1_post_reactions_anon_unique').on(table.postId, table.anonymousIdentityId, table.reactionType),
  postTypeIndex: index('v1_post_reactions_post_type_idx').on(table.postId, table.reactionType),
}))

export const v1PostFavorites = pgTable('v1_biz_post_favorites', {
  id: bigIntId(),
  postId: uuidRef('post_id').notNull().references(() => v1Posts.id, { onDelete: 'cascade' }),
  userId: bigIntRef('user_id').references(() => v1Users.id, { onDelete: 'cascade' }),
  anonymousIdentityId: uuidRef('anonymous_identity_id').references(() => v1AnonymousIdentities.id, {
    onDelete: 'set null',
  }),
  createdAt: createdAt(),
}, table => ({
  userUnique: uniqueIndex('v1_post_favorites_user_unique').on(table.postId, table.userId),
  anonUnique: uniqueIndex('v1_post_favorites_anon_unique').on(table.postId, table.anonymousIdentityId),
  userIndex: index('v1_post_favorites_user_idx').on(table.userId),
}))

export const v1PostPageVisits = pgTable('v1_biz_post_page_visits', {
  id: bigIntId(),
  postId: uuidRef('post_id').notNull().references(() => v1Posts.id, { onDelete: 'cascade' }),
  visitorId: varchar('visitor_id', { length: 64 }).notNull(),
  isAnonymous: boolField('is_anonymous', false),
  visitDate: date('visit_date', { mode: 'string' }).notNull(),
  createdAt: createdAt(),
}, table => ({
  visitUnique: uniqueIndex('v1_post_page_visits_unique').on(table.postId, table.visitorId, table.visitDate),
  visitorIndex: index('v1_post_page_visits_visitor_idx').on(table.visitorId),
  visitDateIndex: index('v1_post_page_visits_date_idx').on(table.visitDate),
}))

// ──────────────── 投票 ────────────────

export const v1PostPolls = pgTable('v1_biz_post_polls', {
  id: uuidId(),
  postId: uuidRef('post_id').notNull().references(() => v1Posts.id, { onDelete: 'cascade' }),
  allowMultiple: boolField('allow_multiple', false),
  votingDeadline: nullableTimestamp('voting_deadline'),
  totalVotes: intField('total_votes'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  postIndex: uniqueIndex('v1_post_polls_post_idx').on(table.postId),
}))

export const v1PollOptions = pgTable('v1_biz_poll_options', {
  id: uuidId(),
  pollId: uuidRef('poll_id').notNull().references(() => v1PostPolls.id, { onDelete: 'cascade' }),
  text: varchar('text', { length: 200 }).notNull(),
  voteCount: intField('vote_count'),
  sortOrder: intField('sort_order'),
  createdAt: createdAt(),
}, table => ({
  pollIndex: index('v1_poll_options_poll_idx').on(table.pollId, table.sortOrder),
}))

export const v1PollVotes = pgTable('v1_biz_poll_votes', {
  id: bigIntId(),
  pollId: uuidRef('poll_id').notNull().references(() => v1PostPolls.id, { onDelete: 'cascade' }),
  optionId: uuidRef('option_id').notNull().references(() => v1PollOptions.id, { onDelete: 'cascade' }),
  userId: bigIntRef('user_id').references(() => v1Users.id, { onDelete: 'cascade' }),
  anonymousIdentityId: uuidRef('anonymous_identity_id').references(() => v1AnonymousIdentities.id, {
    onDelete: 'set null',
  }),
  createdAt: createdAt(),
}, table => ({
  userUnique: uniqueIndex('v1_poll_votes_user_unique').on(table.pollId, table.userId, table.optionId),
  anonUnique: uniqueIndex('v1_poll_votes_anon_unique').on(table.pollId, table.anonymousIdentityId, table.optionId),
  optionIndex: index('v1_poll_votes_option_idx').on(table.optionId),
}))

export const v1TrustScores = pgTable('v1_biz_trust_scores', {
  id: uuidId(),
  postId: uuidRef('post_id').references(() => v1Posts.id, { onDelete: 'cascade' }),
  companyId: bigIntRef('company_id').references(() => v1Companies.id, { onDelete: 'cascade' }),
  trustStatus: trustStatusEnum('trust_status').default('unknown').notNull(),
  score: intField('score'),
  reason: longText('reason'),
  reviewedBy: bigIntRef('reviewed_by').references(() => v1Users.id, { onDelete: 'set null' }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  postIndex: index('v1_trust_scores_post_idx').on(table.postId),
  companyIndex: index('v1_trust_scores_company_idx').on(table.companyId),
}))

// ──────────────── 敏感词过滤 ────────────────

export const v1SensitiveWords = pgTable('v1_sys_sensitive_words', {
  id: bigIntId(),
  word: varchar('word', { length: 200 }).notNull(),
  category: varchar('category', { length: 50 }).notNull(),
  actived: boolField('actived', true),
  hitCount: intField('hit_count'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  wordCategoryUnique: uniqueIndex('v1_sensitive_words_word_category_unique').on(table.word, table.category),
  categoryActivedIndex: index('v1_sensitive_words_category_actived_idx').on(table.category, table.actived),
}))

export const v1SensitiveWordHits = pgTable('v1_sys_sensitive_word_hits', {
  id: bigIntId(),
  word: varchar('word', { length: 200 }).notNull(),
  category: varchar('category', { length: 50 }).notNull(),
  targetType: varchar('target_type', { length: 20 }).notNull(),
  targetId: varchar('target_id', { length: 64 }).notNull(),
  userId: bigIntRef('user_id'),
  createdAt: createdAt(),
}, table => ({
  targetIndex: index('v1_sensitive_word_hits_target_idx').on(table.targetType, table.targetId),
  wordIndex: index('v1_sensitive_word_hits_word_idx').on(table.word),
  createdAtIndex: index('v1_sensitive_word_hits_created_at_idx').on(table.createdAt),
}))
