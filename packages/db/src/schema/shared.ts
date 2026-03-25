import {
  bigint,
  bigserial,
  boolean,
  integer,
  jsonb,
  pgEnum,
  smallint,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'

export const visibilityModeEnum = pgEnum('v1_visibility_mode', ['public', 'anonymous'])
export const boardStatusEnum = pgEnum('v1_board_status', ['draft', 'active', 'archived'])
export const reviewStatusEnum = pgEnum('v1_review_status', ['pending', 'approved', 'rejected'])
export const contentStatusEnum = pgEnum('v1_content_status', [
  'draft',
  'pending_review',
  'published',
  'rejected',
  'hidden',
  'archived',
])
export const trustStatusEnum = pgEnum('v1_trust_status', ['unknown', 'low', 'medium', 'high', 'verified'])
export const notificationTypeEnum = pgEnum('v1_notification_type', [
  'reply',
  'mention',
  'like',
  'favorite',
  'system',
  'review_result',
  'board_application_result',
  'feedback_result',
])
export const feedbackTypeEnum = pgEnum('v1_feedback_type', ['bug', 'suggestion', 'complaint', 'data_fix', 'other'])
export const feedbackStatusEnum = pgEnum('v1_feedback_status', ['open', 'in_progress', 'resolved', 'closed'])
export const followTargetTypeEnum = pgEnum('v1_follow_target_type', [
  'user',
  'board',
  'circle',
  'channel',
  'company',
  'region',
  'industry',
  'post',
  'post_hide',
])
export const reportStatusEnum = pgEnum('v1_report_status', ['pending', 'reviewing', 'resolved', 'rejected'])
export const reportTargetTypeEnum = pgEnum('v1_report_target_type', [
  'post',
  'comment',
  'user',
  'company',
  'circle',
  'channel',
])
export const mentionTargetTypeEnum = pgEnum('v1_mention_target_type', ['post', 'comment'])
export const circleStatusEnum = pgEnum('v1_circle_status', ['pending', 'active', 'archived', 'rejected'])
export const channelStatusEnum = pgEnum('v1_channel_status', ['active', 'archived'])
export const communityVisibilityEnum = pgEnum('v1_community_visibility', ['public', 'restricted', 'private'])
export const joinPolicyEnum = pgEnum('v1_join_policy', ['open', 'approval', 'invite_only'])
export const memberRoleEnum = pgEnum('v1_member_role', ['owner', 'admin', 'moderator', 'member'])
export const memberStatusEnum = pgEnum('v1_member_status', ['active', 'pending', 'rejected', 'banned', 'left'])
export const circleRegionRelationEnum = pgEnum('v1_circle_region_relation', ['primary', 'parent'])
export const oauthProviderEnum = pgEnum('v1_oauth_provider', ['google', 'github'])
export const authHistoryTargetTypeEnum = pgEnum('v1_auth_history_target_type', ['post', 'board', 'circle', 'company'])
export const cronTaskStatusEnum = pgEnum('v1_cron_task_status', ['running', 'success', 'failed'])
export const announcementStatusEnum = pgEnum('v1_announcement_status', ['draft', 'published', 'archived'])
export const channelMessageTypeEnum = pgEnum('v1_channel_message_type', ['text', 'image', 'file', 'voice', 'system'])
export const channelIdentityModeEnum = pgEnum('v1_channel_identity_mode', ['public', 'anonymous'])

export const bigIntId = () => bigserial('id', { mode: 'bigint' }).primaryKey()
export const bigIntRef = (name: string) => bigint(name, { mode: 'bigint' })
export const uuidId = (name = 'id') => uuid(name).defaultRandom().primaryKey()
export const uuidRef = (name: string) => uuid(name)
export function createdAt(name = 'created_at') {
  return timestamp(name, { withTimezone: true }).defaultNow().notNull()
}
export function updatedAt(name = 'updated_at') {
  return timestamp(name, { withTimezone: true }).defaultNow().notNull()
}
export const nullableTimestamp = (name: string) => timestamp(name, { withTimezone: true })
export const nameField = (name = 'name', length = 128) => varchar(name, { length }).notNull()
export const slugField = (name = 'slug', length = 128) => varchar(name, { length }).notNull()
export const titleField = (name = 'title', length = 200) => varchar(name, { length }).notNull()
export const shortText = (name: string, length = 255) => varchar(name, { length })
export const longText = (name: string) => text(name)
export function boolField(name: string, defaultValue: boolean) {
  return boolean(name).default(defaultValue).notNull()
}
export const intField = (name: string, defaultValue = 0) => integer(name).default(defaultValue).notNull()
export const smallIntField = (name: string, defaultValue = 0) => smallint(name).default(defaultValue).notNull()
export const metadataField = (name = 'metadata') => jsonb(name).$type<Record<string, unknown>>()
