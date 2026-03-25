import { index, pgTable, primaryKey, uniqueIndex, varchar } from 'drizzle-orm/pg-core'

import { v1AnonymousIdentities, v1PostComments, v1Posts } from './content'
import { v1Users } from './identity'
import {
  bigIntId,
  bigIntRef,
  boolField,
  createdAt,
  feedbackStatusEnum,
  feedbackTypeEnum,
  followTargetTypeEnum,
  longText,
  memberRoleEnum,
  memberStatusEnum,
  metadataField,
  notificationTypeEnum,
  nullableTimestamp,
  reportStatusEnum,
  reportTargetTypeEnum,
  titleField,
  updatedAt,
  uuidRef,
} from './shared'
import { v1Boards, v1CircleChannels, v1Circles, v1Companies, v1Industries, v1Regions, v1RolesCatalog } from './taxonomy'

export const v1UserPreferences = pgTable('v1_biz_user_preferences', {
  userId: bigIntRef('user_id').primaryKey().references(() => v1Users.id, { onDelete: 'cascade' }),
  preferredLanguageCode: varchar('preferred_language_code', { length: 16 }).default('zh-CN').notNull(),
  protectionModeEnabled: boolField('protection_mode_enabled', false),
  receiveReplies: boolField('receive_replies', true),
  receiveMentions: boolField('receive_mentions', true),
  receiveSystemNotifications: boolField('receive_system_notifications', true),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
})

export const v1UserPreferenceRegions = pgTable('v1_biz_user_preference_regions', {
  userId: bigIntRef('user_id').notNull().references(() => v1Users.id, { onDelete: 'cascade' }),
  regionId: bigIntRef('region_id').notNull().references(() => v1Regions.id, { onDelete: 'cascade' }),
  createdAt: createdAt(),
}, table => ({
  pk: primaryKey({
    columns: [table.userId, table.regionId],
    name: 'v1_user_preference_regions_pk',
  }),
}))

export const v1UserPreferenceIndustries = pgTable('v1_biz_user_preference_industries', {
  userId: bigIntRef('user_id').notNull().references(() => v1Users.id, { onDelete: 'cascade' }),
  industryId: bigIntRef('industry_id')
    .notNull()
    .references(() => v1Industries.id, { onDelete: 'cascade' }),
  createdAt: createdAt(),
}, table => ({
  pk: primaryKey({
    columns: [table.userId, table.industryId],
    name: 'v1_user_preference_industries_pk',
  }),
}))

export const v1UserPreferenceRoles = pgTable('v1_biz_user_preference_roles', {
  userId: bigIntRef('user_id').notNull().references(() => v1Users.id, { onDelete: 'cascade' }),
  roleId: bigIntRef('role_id').notNull().references(() => v1RolesCatalog.id, { onDelete: 'cascade' }),
  createdAt: createdAt(),
}, table => ({
  pk: primaryKey({ columns: [table.userId, table.roleId], name: 'v1_user_preference_roles_pk' }),
}))

export const v1UserPreferenceCompanies = pgTable('v1_biz_user_preference_companies', {
  userId: bigIntRef('user_id').notNull().references(() => v1Users.id, { onDelete: 'cascade' }),
  companyId: bigIntRef('company_id').notNull().references(() => v1Companies.id, { onDelete: 'cascade' }),
  createdAt: createdAt(),
}, table => ({
  pk: primaryKey({
    columns: [table.userId, table.companyId],
    name: 'v1_user_preference_companies_pk',
  }),
}))

export const v1UserPreferenceBoards = pgTable('v1_biz_user_preference_boards', {
  userId: bigIntRef('user_id').notNull().references(() => v1Users.id, { onDelete: 'cascade' }),
  boardId: bigIntRef('board_id').notNull().references(() => v1Boards.id, { onDelete: 'cascade' }),
  createdAt: createdAt(),
}, table => ({
  pk: primaryKey({ columns: [table.userId, table.boardId], name: 'v1_user_preference_boards_pk' }),
}))

export const v1UserPreferenceCircles = pgTable('v1_biz_user_preference_circles', {
  userId: bigIntRef('user_id').notNull().references(() => v1Users.id, { onDelete: 'cascade' }),
  circleId: bigIntRef('circle_id').notNull().references(() => v1Circles.id, { onDelete: 'cascade' }),
  createdAt: createdAt(),
}, table => ({
  pk: primaryKey({ columns: [table.userId, table.circleId], name: 'v1_user_preference_circles_pk' }),
}))

export const v1CircleMembers = pgTable('v1_biz_circle_members', {
  circleId: bigIntRef('circle_id').notNull().references(() => v1Circles.id, { onDelete: 'cascade' }),
  userId: bigIntRef('user_id').notNull().references(() => v1Users.id, { onDelete: 'cascade' }),
  role: memberRoleEnum('role').default('member').notNull(),
  status: memberStatusEnum('status').default('active').notNull(),
  invitedBy: bigIntRef('invited_by').references(() => v1Users.id, { onDelete: 'set null' }),
  joinedAt: createdAt('joined_at'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  pk: primaryKey({ columns: [table.circleId, table.userId], name: 'v1_circle_members_pk' }),
  userStatusIndex: index('v1_circle_members_user_status_idx').on(table.userId, table.status),
}))

export const v1CircleChannelMembers = pgTable('v1_biz_circle_channel_members', {
  channelId: bigIntRef('channel_id').notNull().references(() => v1CircleChannels.id, { onDelete: 'cascade' }),
  userId: bigIntRef('user_id').notNull().references(() => v1Users.id, { onDelete: 'cascade' }),
  role: memberRoleEnum('role').default('member').notNull(),
  status: memberStatusEnum('status').default('active').notNull(),
  invitedBy: bigIntRef('invited_by').references(() => v1Users.id, { onDelete: 'set null' }),
  joinedAt: createdAt('joined_at'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  pk: primaryKey({ columns: [table.channelId, table.userId], name: 'v1_circle_channel_members_pk' }),
  userStatusIndex: index('v1_circle_channel_members_user_status_idx').on(table.userId, table.status),
}))

export const v1UserFollows = pgTable('v1_biz_user_follows', {
  id: bigIntId(),
  userId: bigIntRef('user_id').references(() => v1Users.id, { onDelete: 'cascade' }),
  anonymousIdentityId: uuidRef('anonymous_identity_id').references(() => v1AnonymousIdentities.id, {
    onDelete: 'set null',
  }),
  targetType: followTargetTypeEnum('target_type').notNull(),
  targetId: varchar('target_id', { length: 64 }).notNull(),
  createdAt: createdAt(),
}, table => ({
  followUnique: uniqueIndex('v1_user_follows_user_target_unique').on(
    table.userId,
    table.targetType,
    table.targetId,
  ),
  anonFollowUnique: uniqueIndex('v1_user_follows_anon_target_unique').on(
    table.anonymousIdentityId,
    table.targetType,
    table.targetId,
  ),
  targetIndex: index('v1_user_follows_target_idx').on(table.targetType, table.targetId),
}))

export const v1Notifications = pgTable('v1_biz_notifications', {
  id: bigIntId(),
  userId: bigIntRef('user_id').notNull().references(() => v1Users.id, { onDelete: 'cascade' }),
  type: notificationTypeEnum('type').notNull(),
  title: titleField(),
  body: longText('body'),
  isRead: boolField('is_read', false),
  relatedPostId: uuidRef('related_post_id').references(() => v1Posts.id, { onDelete: 'set null' }),
  relatedCommentId: uuidRef('related_comment_id').references(() => v1PostComments.id, {
    onDelete: 'set null',
  }),
  metadata: metadataField(),
  createdAt: createdAt(),
}, table => ({
  userCreatedIndex: index('v1_notifications_user_created_idx').on(table.userId, table.createdAt),
}))

export const v1Feedback = pgTable('v1_biz_feedback', {
  id: bigIntId(),
  userId: bigIntRef('user_id').references(() => v1Users.id, { onDelete: 'set null' }),
  type: feedbackTypeEnum('type').notNull(),
  status: feedbackStatusEnum('status').default('open').notNull(),
  title: titleField(),
  content: longText('content').notNull(),
  contactEmail: varchar('contact_email', { length: 255 }),
  handledBy: bigIntRef('handled_by').references(() => v1Users.id, { onDelete: 'set null' }),
  handledAt: nullableTimestamp('handled_at'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  statusIndex: index('v1_feedback_status_idx').on(table.status),
}))

export const v1Reports = pgTable('v1_biz_reports', {
  id: bigIntId(),
  reporterUserId: bigIntRef('reporter_user_id').references(() => v1Users.id, { onDelete: 'set null' }),
  targetType: reportTargetTypeEnum('target_type').notNull(),
  targetId: varchar('target_id', { length: 64 }).notNull(),
  reason: longText('reason').notNull(),
  status: reportStatusEnum('status').default('pending').notNull(),
  handledBy: bigIntRef('handled_by').references(() => v1Users.id, { onDelete: 'set null' }),
  handledAt: nullableTimestamp('handled_at'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  targetIndex: index('v1_reports_target_idx').on(table.targetType, table.targetId),
  statusIndex: index('v1_reports_status_idx').on(table.status),
  reporterTypeIndex: index('v1_reports_reporter_type_idx').on(table.reporterUserId, table.targetType),
}))

export const v1AuditLogs = pgTable('v1_sys_audit_logs', {
  id: bigIntId(),
  actorUserId: bigIntRef('actor_user_id').references(() => v1Users.id, { onDelete: 'set null' }),
  action: varchar('action', { length: 128 }).notNull(),
  entityType: varchar('entity_type', { length: 64 }).notNull(),
  entityId: varchar('entity_id', { length: 64 }).notNull(),
  changes: metadataField('changes'),
  metadata: metadataField(),
  createdAt: createdAt(),
}, table => ({
  entityIndex: index('v1_audit_logs_entity_idx').on(table.entityType, table.entityId),
}))
