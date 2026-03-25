/*
 Navicat Premium Dump SQL

 Source Server         : GJ-prod
 Source Server Type    : PostgreSQL
 Source Server Version : 160013 (160013)
 Source Catalog        : goodjob_v1
 Source Schema         : public

 Target Server Type    : PostgreSQL
 Target Server Version : 160013 (160013)
 File Encoding         : 65001

 Date: 25/03/2026 13:33:38
*/


-- ----------------------------
-- Type structure for dblink_pkey_results
-- ----------------------------
DROP TYPE IF EXISTS "public"."dblink_pkey_results";
CREATE TYPE "public"."dblink_pkey_results" AS (
  "position" int4,
  "colname" text COLLATE "pg_catalog"."default"
);
ALTER TYPE "public"."dblink_pkey_results" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_announcement_status
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_announcement_status";
CREATE TYPE "public"."v1_announcement_status" AS ENUM (
  'draft',
  'published',
  'archived'
);
ALTER TYPE "public"."v1_announcement_status" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_auth_history_target_type
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_auth_history_target_type";
CREATE TYPE "public"."v1_auth_history_target_type" AS ENUM (
  'post',
  'board',
  'circle',
  'company'
);
ALTER TYPE "public"."v1_auth_history_target_type" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_board_status
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_board_status";
CREATE TYPE "public"."v1_board_status" AS ENUM (
  'draft',
  'active',
  'archived'
);
ALTER TYPE "public"."v1_board_status" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_channel_identity_mode
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_channel_identity_mode";
CREATE TYPE "public"."v1_channel_identity_mode" AS ENUM (
  'public',
  'anonymous'
);
ALTER TYPE "public"."v1_channel_identity_mode" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_channel_message_type
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_channel_message_type";
CREATE TYPE "public"."v1_channel_message_type" AS ENUM (
  'text',
  'image',
  'file',
  'voice',
  'system'
);
ALTER TYPE "public"."v1_channel_message_type" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_channel_status
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_channel_status";
CREATE TYPE "public"."v1_channel_status" AS ENUM (
  'active',
  'archived'
);
ALTER TYPE "public"."v1_channel_status" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_circle_region_relation
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_circle_region_relation";
CREATE TYPE "public"."v1_circle_region_relation" AS ENUM (
  'primary',
  'parent'
);
ALTER TYPE "public"."v1_circle_region_relation" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_circle_status
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_circle_status";
CREATE TYPE "public"."v1_circle_status" AS ENUM (
  'pending',
  'active',
  'archived',
  'rejected'
);
ALTER TYPE "public"."v1_circle_status" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_community_visibility
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_community_visibility";
CREATE TYPE "public"."v1_community_visibility" AS ENUM (
  'public',
  'restricted',
  'private'
);
ALTER TYPE "public"."v1_community_visibility" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_content_status
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_content_status";
CREATE TYPE "public"."v1_content_status" AS ENUM (
  'draft',
  'pending_review',
  'published',
  'rejected',
  'hidden',
  'archived'
);
ALTER TYPE "public"."v1_content_status" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_cron_task_status
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_cron_task_status";
CREATE TYPE "public"."v1_cron_task_status" AS ENUM (
  'running',
  'success',
  'failed'
);
ALTER TYPE "public"."v1_cron_task_status" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_feedback_status
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_feedback_status";
CREATE TYPE "public"."v1_feedback_status" AS ENUM (
  'open',
  'in_progress',
  'resolved',
  'closed'
);
ALTER TYPE "public"."v1_feedback_status" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_feedback_type
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_feedback_type";
CREATE TYPE "public"."v1_feedback_type" AS ENUM (
  'bug',
  'suggestion',
  'complaint',
  'data_fix',
  'other'
);
ALTER TYPE "public"."v1_feedback_type" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_follow_target_type
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_follow_target_type";
CREATE TYPE "public"."v1_follow_target_type" AS ENUM (
  'user',
  'board',
  'circle',
  'channel',
  'company',
  'region',
  'industry',
  'post',
  'post_hide'
);
ALTER TYPE "public"."v1_follow_target_type" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_join_policy
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_join_policy";
CREATE TYPE "public"."v1_join_policy" AS ENUM (
  'open',
  'approval',
  'invite_only'
);
ALTER TYPE "public"."v1_join_policy" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_member_role
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_member_role";
CREATE TYPE "public"."v1_member_role" AS ENUM (
  'owner',
  'admin',
  'moderator',
  'member'
);
ALTER TYPE "public"."v1_member_role" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_member_status
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_member_status";
CREATE TYPE "public"."v1_member_status" AS ENUM (
  'active',
  'pending',
  'rejected',
  'banned',
  'left'
);
ALTER TYPE "public"."v1_member_status" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_mention_target_type
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_mention_target_type";
CREATE TYPE "public"."v1_mention_target_type" AS ENUM (
  'post',
  'comment'
);
ALTER TYPE "public"."v1_mention_target_type" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_notification_type
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_notification_type";
CREATE TYPE "public"."v1_notification_type" AS ENUM (
  'reply',
  'mention',
  'like',
  'favorite',
  'system',
  'review_result',
  'board_application_result',
  'feedback_result'
);
ALTER TYPE "public"."v1_notification_type" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_oauth_provider
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_oauth_provider";
CREATE TYPE "public"."v1_oauth_provider" AS ENUM (
  'google',
  'github'
);
ALTER TYPE "public"."v1_oauth_provider" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_report_status
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_report_status";
CREATE TYPE "public"."v1_report_status" AS ENUM (
  'pending',
  'reviewing',
  'resolved',
  'rejected'
);
ALTER TYPE "public"."v1_report_status" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_report_target_type
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_report_target_type";
CREATE TYPE "public"."v1_report_target_type" AS ENUM (
  'post',
  'comment',
  'user',
  'company',
  'circle',
  'channel'
);
ALTER TYPE "public"."v1_report_target_type" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_review_status
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_review_status";
CREATE TYPE "public"."v1_review_status" AS ENUM (
  'pending',
  'approved',
  'rejected'
);
ALTER TYPE "public"."v1_review_status" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_trust_status
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_trust_status";
CREATE TYPE "public"."v1_trust_status" AS ENUM (
  'unknown',
  'low',
  'medium',
  'high',
  'verified'
);
ALTER TYPE "public"."v1_trust_status" OWNER TO "postgres";

-- ----------------------------
-- Type structure for v1_visibility_mode
-- ----------------------------
DROP TYPE IF EXISTS "public"."v1_visibility_mode";
CREATE TYPE "public"."v1_visibility_mode" AS ENUM (
  'public',
  'anonymous'
);
ALTER TYPE "public"."v1_visibility_mode" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_analytics_events_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_analytics_events_id_seq";
CREATE SEQUENCE "public"."v1_analytics_events_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_analytics_events_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_basic_circle_themes_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_basic_circle_themes_id_seq";
CREATE SEQUENCE "public"."v1_basic_circle_themes_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_basic_circle_themes_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_basic_companies_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_basic_companies_id_seq";
CREATE SEQUENCE "public"."v1_basic_companies_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_basic_companies_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_basic_industries_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_basic_industries_id_seq";
CREATE SEQUENCE "public"."v1_basic_industries_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_basic_industries_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_basic_regions_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_basic_regions_id_seq";
CREATE SEQUENCE "public"."v1_basic_regions_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_basic_regions_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_basic_roles_catalog_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_basic_roles_catalog_id_seq";
CREATE SEQUENCE "public"."v1_basic_roles_catalog_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_basic_roles_catalog_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_basic_tags_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_basic_tags_id_seq";
CREATE SEQUENCE "public"."v1_basic_tags_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_basic_tags_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_biz_ai_aggregations_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_biz_ai_aggregations_id_seq";
CREATE SEQUENCE "public"."v1_biz_ai_aggregations_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_biz_ai_aggregations_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_biz_ai_deep_analyses_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_biz_ai_deep_analyses_id_seq";
CREATE SEQUENCE "public"."v1_biz_ai_deep_analyses_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_biz_ai_deep_analyses_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_biz_ai_summaries_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_biz_ai_summaries_id_seq";
CREATE SEQUENCE "public"."v1_biz_ai_summaries_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_biz_ai_summaries_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_biz_ai_usage_logs_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_biz_ai_usage_logs_id_seq";
CREATE SEQUENCE "public"."v1_biz_ai_usage_logs_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_biz_ai_usage_logs_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_biz_board_applications_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_biz_board_applications_id_seq";
CREATE SEQUENCE "public"."v1_biz_board_applications_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_biz_board_applications_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_biz_boards_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_biz_boards_id_seq";
CREATE SEQUENCE "public"."v1_biz_boards_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_biz_boards_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_biz_channel_identities_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_biz_channel_identities_id_seq";
CREATE SEQUENCE "public"."v1_biz_channel_identities_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_biz_channel_identities_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_biz_channel_messages_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_biz_channel_messages_id_seq";
CREATE SEQUENCE "public"."v1_biz_channel_messages_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_biz_channel_messages_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_biz_circle_channels_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_biz_circle_channels_id_seq";
CREATE SEQUENCE "public"."v1_biz_circle_channels_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_biz_circle_channels_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_biz_circles_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_biz_circles_id_seq";
CREATE SEQUENCE "public"."v1_biz_circles_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_biz_circles_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_biz_comment_reactions_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_biz_comment_reactions_id_seq";
CREATE SEQUENCE "public"."v1_biz_comment_reactions_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_biz_comment_reactions_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_biz_feedback_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_biz_feedback_id_seq";
CREATE SEQUENCE "public"."v1_biz_feedback_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_biz_feedback_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_biz_notifications_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_biz_notifications_id_seq";
CREATE SEQUENCE "public"."v1_biz_notifications_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_biz_notifications_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_biz_poll_votes_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_biz_poll_votes_id_seq";
CREATE SEQUENCE "public"."v1_biz_poll_votes_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_biz_poll_votes_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_biz_post_favorites_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_biz_post_favorites_id_seq";
CREATE SEQUENCE "public"."v1_biz_post_favorites_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_biz_post_favorites_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_biz_post_page_visits_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_biz_post_page_visits_id_seq";
CREATE SEQUENCE "public"."v1_biz_post_page_visits_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_biz_post_page_visits_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_biz_post_reactions_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_biz_post_reactions_id_seq";
CREATE SEQUENCE "public"."v1_biz_post_reactions_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_biz_post_reactions_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_biz_reports_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_biz_reports_id_seq";
CREATE SEQUENCE "public"."v1_biz_reports_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_biz_reports_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_biz_user_follows_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_biz_user_follows_id_seq";
CREATE SEQUENCE "public"."v1_biz_user_follows_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_biz_user_follows_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_biz_users_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_biz_users_id_seq";
CREATE SEQUENCE "public"."v1_biz_users_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_biz_users_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_sys_ai_prompt_templates_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_sys_ai_prompt_templates_id_seq";
CREATE SEQUENCE "public"."v1_sys_ai_prompt_templates_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_sys_ai_prompt_templates_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_sys_announcements_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_sys_announcements_id_seq";
CREATE SEQUENCE "public"."v1_sys_announcements_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_sys_announcements_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_sys_audit_logs_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_sys_audit_logs_id_seq";
CREATE SEQUENCE "public"."v1_sys_audit_logs_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_sys_audit_logs_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_sys_cron_task_logs_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_sys_cron_task_logs_id_seq";
CREATE SEQUENCE "public"."v1_sys_cron_task_logs_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_sys_cron_task_logs_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_sys_cron_tasks_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_sys_cron_tasks_id_seq";
CREATE SEQUENCE "public"."v1_sys_cron_tasks_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_sys_cron_tasks_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_sys_dict_items_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_sys_dict_items_id_seq";
CREATE SEQUENCE "public"."v1_sys_dict_items_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_sys_dict_items_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_sys_migration_batches_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_sys_migration_batches_id_seq";
CREATE SEQUENCE "public"."v1_sys_migration_batches_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_sys_migration_batches_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_sys_migration_mappings_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_sys_migration_mappings_id_seq";
CREATE SEQUENCE "public"."v1_sys_migration_mappings_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_sys_migration_mappings_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_sys_permissions_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_sys_permissions_id_seq";
CREATE SEQUENCE "public"."v1_sys_permissions_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_sys_permissions_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_sys_roles_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_sys_roles_id_seq";
CREATE SEQUENCE "public"."v1_sys_roles_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_sys_roles_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_sys_sensitive_word_hits_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_sys_sensitive_word_hits_id_seq";
CREATE SEQUENCE "public"."v1_sys_sensitive_word_hits_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_sys_sensitive_word_hits_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_sys_sensitive_words_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_sys_sensitive_words_id_seq";
CREATE SEQUENCE "public"."v1_sys_sensitive_words_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_sys_sensitive_words_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Sequence structure for v1_sys_system_configs_id_seq
-- ----------------------------
DROP SEQUENCE IF EXISTS "public"."v1_sys_system_configs_id_seq";
CREATE SEQUENCE "public"."v1_sys_system_configs_id_seq" 
INCREMENT 1
MINVALUE  1
MAXVALUE 9223372036854775807
START 1
CACHE 1;
ALTER SEQUENCE "public"."v1_sys_system_configs_id_seq" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_analytics_daily_stats
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_analytics_daily_stats";
CREATE TABLE "public"."v1_analytics_daily_stats" (
  "date" date NOT NULL,
  "app" text COLLATE "pg_catalog"."default" NOT NULL DEFAULT ''::text,
  "event" text COLLATE "pg_catalog"."default" NOT NULL,
  "page" text COLLATE "pg_catalog"."default" NOT NULL DEFAULT ''::text,
  "pv" int8 NOT NULL DEFAULT 0,
  "uv" int8 NOT NULL DEFAULT 0,
  "sessions" int8 NOT NULL DEFAULT 0,
  "avg_duration_ms" int8 NOT NULL DEFAULT 0
)
;
ALTER TABLE "public"."v1_analytics_daily_stats" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_analytics_events
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_analytics_events";
CREATE TABLE "public"."v1_analytics_events" (
  "id" int8 NOT NULL DEFAULT nextval('v1_analytics_events_id_seq'::regclass),
  "visitor_id" text COLLATE "pg_catalog"."default" NOT NULL,
  "user_id" int8,
  "session_id" text COLLATE "pg_catalog"."default" NOT NULL,
  "event" text COLLATE "pg_catalog"."default" NOT NULL,
  "category" text COLLATE "pg_catalog"."default" NOT NULL,
  "properties" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "page" text COLLATE "pg_catalog"."default" NOT NULL DEFAULT ''::text,
  "referrer" text COLLATE "pg_catalog"."default" NOT NULL DEFAULT ''::text,
  "country" text COLLATE "pg_catalog"."default" NOT NULL DEFAULT ''::text,
  "device_type" text COLLATE "pg_catalog"."default" NOT NULL DEFAULT ''::text,
  "browser" text COLLATE "pg_catalog"."default" NOT NULL DEFAULT ''::text,
  "os" text COLLATE "pg_catalog"."default" NOT NULL DEFAULT ''::text,
  "screen" text COLLATE "pg_catalog"."default" NOT NULL DEFAULT ''::text,
  "locale" text COLLATE "pg_catalog"."default" NOT NULL DEFAULT ''::text,
  "client_ts" timestamptz(6) NOT NULL,
  "server_ts" timestamptz(6) NOT NULL DEFAULT now(),
  "app" text COLLATE "pg_catalog"."default" NOT NULL DEFAULT ''::text
)
;
ALTER TABLE "public"."v1_analytics_events" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_analytics_user_daily
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_analytics_user_daily";
CREATE TABLE "public"."v1_analytics_user_daily" (
  "date" date NOT NULL,
  "user_id" int8 NOT NULL,
  "page_views" int8 NOT NULL DEFAULT 0,
  "interactions" int8 NOT NULL DEFAULT 0,
  "posts" int8 NOT NULL DEFAULT 0,
  "comments" int8 NOT NULL DEFAULT 0,
  "searches" int8 NOT NULL DEFAULT 0,
  "duration_ms" int8 NOT NULL DEFAULT 0
)
;
ALTER TABLE "public"."v1_analytics_user_daily" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_analytics_user_profiles
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_analytics_user_profiles";
CREATE TABLE "public"."v1_analytics_user_profiles" (
  "user_id" int8 NOT NULL,
  "activity_level" text COLLATE "pg_catalog"."default" NOT NULL DEFAULT 'silent'::text,
  "behavior_type" text COLLATE "pg_catalog"."default" NOT NULL DEFAULT 'lurker'::text,
  "value_tier" text COLLATE "pg_catalog"."default" NOT NULL DEFAULT 'dormant'::text,
  "preferred_boards" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "preferred_tags" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "active_hours" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "device_pref" text COLLATE "pg_catalog"."default" NOT NULL DEFAULT 'desktop'::text,
  "first_seen_at" timestamptz(6),
  "last_seen_at" timestamptz(6),
  "computed_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_analytics_user_profiles" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_auth_browse_histories
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_auth_browse_histories";
CREATE TABLE "public"."v1_auth_browse_histories" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "user_id" int8 NOT NULL,
  "target_type" "public"."v1_auth_history_target_type" NOT NULL,
  "target_id" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "title" varchar(255) COLLATE "pg_catalog"."default" NOT NULL,
  "path" varchar(512) COLLATE "pg_catalog"."default" NOT NULL,
  "metadata" jsonb,
  "last_viewed_at" timestamptz(6) NOT NULL DEFAULT now(),
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_auth_browse_histories" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_auth_oauth_accounts
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_auth_oauth_accounts";
CREATE TABLE "public"."v1_auth_oauth_accounts" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "user_id" int8 NOT NULL,
  "provider" "public"."v1_oauth_provider" NOT NULL,
  "provider_user_id" varchar(255) COLLATE "pg_catalog"."default" NOT NULL,
  "provider_email" varchar(255) COLLATE "pg_catalog"."default",
  "provider_login" varchar(120) COLLATE "pg_catalog"."default",
  "provider_name" varchar(120) COLLATE "pg_catalog"."default",
  "provider_avatar_url" varchar(1024) COLLATE "pg_catalog"."default",
  "metadata" jsonb,
  "linked_at" timestamptz(6) NOT NULL DEFAULT now(),
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_auth_oauth_accounts" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_auth_user_blocks
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_auth_user_blocks";
CREATE TABLE "public"."v1_auth_user_blocks" (
  "user_id" int8 NOT NULL,
  "blocked_user_id" int8 NOT NULL,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_auth_user_blocks" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_basic_circle_themes
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_basic_circle_themes";
CREATE TABLE "public"."v1_basic_circle_themes" (
  "id" int8 NOT NULL DEFAULT nextval('v1_basic_circle_themes_id_seq'::regclass),
  "name" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "slug" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "icon" varchar(128) COLLATE "pg_catalog"."default",
  "sort_order" int4 NOT NULL DEFAULT 0,
  "is_active" bool NOT NULL DEFAULT true,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_basic_circle_themes" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_basic_companies
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_basic_companies";
CREATE TABLE "public"."v1_basic_companies" (
  "id" int8 NOT NULL DEFAULT nextval('v1_basic_companies_id_seq'::regclass),
  "name" varchar(200) COLLATE "pg_catalog"."default" NOT NULL,
  "slug" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "legal_name" varchar(200) COLLATE "pg_catalog"."default",
  "website" varchar(255) COLLATE "pg_catalog"."default",
  "logo_url" varchar(512) COLLATE "pg_catalog"."default",
  "summary" text COLLATE "pg_catalog"."default",
  "trust_status" "public"."v1_trust_status" NOT NULL DEFAULT 'unknown'::v1_trust_status,
  "is_active" bool NOT NULL DEFAULT true,
  "metadata" jsonb,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_basic_companies" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_basic_company_i18n
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_basic_company_i18n";
CREATE TABLE "public"."v1_basic_company_i18n" (
  "company_id" int8 NOT NULL,
  "language_code" varchar(16) COLLATE "pg_catalog"."default" NOT NULL,
  "name" varchar(200) COLLATE "pg_catalog"."default" NOT NULL,
  "description" text COLLATE "pg_catalog"."default",
  "aliases" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_basic_company_i18n" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_basic_company_industries
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_basic_company_industries";
CREATE TABLE "public"."v1_basic_company_industries" (
  "company_id" int8 NOT NULL,
  "industry_id" int8 NOT NULL,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_basic_company_industries" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_basic_company_regions
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_basic_company_regions";
CREATE TABLE "public"."v1_basic_company_regions" (
  "company_id" int8 NOT NULL,
  "region_id" int8 NOT NULL,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_basic_company_regions" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_basic_industries
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_basic_industries";
CREATE TABLE "public"."v1_basic_industries" (
  "id" int8 NOT NULL DEFAULT nextval('v1_basic_industries_id_seq'::regclass),
  "name" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "slug" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "parent_id" int8,
  "sort_order" int4 NOT NULL DEFAULT 0,
  "is_active" bool NOT NULL DEFAULT true,
  "metadata" jsonb,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_basic_industries" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_basic_industry_i18n
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_basic_industry_i18n";
CREATE TABLE "public"."v1_basic_industry_i18n" (
  "industry_id" int8 NOT NULL,
  "language_code" varchar(16) COLLATE "pg_catalog"."default" NOT NULL,
  "name" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "description" text COLLATE "pg_catalog"."default",
  "aliases" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_basic_industry_i18n" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_basic_region_i18n
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_basic_region_i18n";
CREATE TABLE "public"."v1_basic_region_i18n" (
  "region_id" int8 NOT NULL,
  "language_code" varchar(16) COLLATE "pg_catalog"."default" NOT NULL,
  "name" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "description" text COLLATE "pg_catalog"."default",
  "aliases" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_basic_region_i18n" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_basic_regions
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_basic_regions";
CREATE TABLE "public"."v1_basic_regions" (
  "id" int8 NOT NULL DEFAULT nextval('v1_basic_regions_id_seq'::regclass),
  "name" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "slug" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "parent_id" int8,
  "level" varchar(32) COLLATE "pg_catalog"."default" NOT NULL,
  "code" varchar(64) COLLATE "pg_catalog"."default",
  "sort_order" int4 NOT NULL DEFAULT 0,
  "is_active" bool NOT NULL DEFAULT true,
  "metadata" jsonb,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_basic_regions" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_basic_roles_catalog
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_basic_roles_catalog";
CREATE TABLE "public"."v1_basic_roles_catalog" (
  "id" int8 NOT NULL DEFAULT nextval('v1_basic_roles_catalog_id_seq'::regclass),
  "name" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "slug" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "parent_id" int8,
  "sort_order" int4 NOT NULL DEFAULT 0,
  "is_active" bool NOT NULL DEFAULT true,
  "metadata" jsonb,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_basic_roles_catalog" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_basic_roles_catalog_i18n
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_basic_roles_catalog_i18n";
CREATE TABLE "public"."v1_basic_roles_catalog_i18n" (
  "role_id" int8 NOT NULL,
  "language_code" varchar(16) COLLATE "pg_catalog"."default" NOT NULL,
  "name" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "description" text COLLATE "pg_catalog"."default",
  "aliases" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_basic_roles_catalog_i18n" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_basic_tag_i18n
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_basic_tag_i18n";
CREATE TABLE "public"."v1_basic_tag_i18n" (
  "tag_id" int8 NOT NULL,
  "language_code" varchar(16) COLLATE "pg_catalog"."default" NOT NULL,
  "name" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "description" text COLLATE "pg_catalog"."default",
  "aliases" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_basic_tag_i18n" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_basic_tags
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_basic_tags";
CREATE TABLE "public"."v1_basic_tags" (
  "id" int8 NOT NULL DEFAULT nextval('v1_basic_tags_id_seq'::regclass),
  "name" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "slug" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "description" text COLLATE "pg_catalog"."default",
  "sort_order" int4 NOT NULL DEFAULT 0,
  "is_active" bool NOT NULL DEFAULT true,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_basic_tags" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_ai_aggregations
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_ai_aggregations";
CREATE TABLE "public"."v1_biz_ai_aggregations" (
  "id" int8 NOT NULL DEFAULT nextval('v1_biz_ai_aggregations_id_seq'::regclass),
  "target_type" varchar(20) COLLATE "pg_catalog"."default" NOT NULL DEFAULT 'board'::character varying,
  "target_id" int8 NOT NULL,
  "period_type" varchar(20) COLLATE "pg_catalog"."default" NOT NULL,
  "period_start" timestamptz(6),
  "period_end" timestamptz(6),
  "summary" text COLLATE "pg_catalog"."default",
  "hot_topics" jsonb,
  "trend_analysis" jsonb,
  "stats" jsonb,
  "content_fingerprint" varchar(64) COLLATE "pg_catalog"."default" NOT NULL,
  "model" varchar(50) COLLATE "pg_catalog"."default" NOT NULL,
  "token_usage" int4 NOT NULL DEFAULT 0,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_ai_aggregations" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_ai_deep_analyses
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_ai_deep_analyses";
CREATE TABLE "public"."v1_biz_ai_deep_analyses" (
  "id" int8 NOT NULL DEFAULT nextval('v1_biz_ai_deep_analyses_id_seq'::regclass),
  "post_id" uuid NOT NULL,
  "requested_by" int8,
  "search_results" jsonb,
  "verification" jsonb,
  "credibility_score" int4 NOT NULL DEFAULT 0,
  "board_strategy" varchar(30) COLLATE "pg_catalog"."default",
  "content_fingerprint" varchar(64) COLLATE "pg_catalog"."default" NOT NULL,
  "model" varchar(50) COLLATE "pg_catalog"."default" NOT NULL,
  "token_usage" int4 NOT NULL DEFAULT 0,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_ai_deep_analyses" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_ai_summaries
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_ai_summaries";
CREATE TABLE "public"."v1_biz_ai_summaries" (
  "id" int8 NOT NULL DEFAULT nextval('v1_biz_ai_summaries_id_seq'::regclass),
  "post_id" uuid NOT NULL,
  "summary" text COLLATE "pg_catalog"."default",
  "key_points" jsonb,
  "dimensions" jsonb,
  "quality_label" varchar(50) COLLATE "pg_catalog"."default",
  "content_fingerprint" varchar(64) COLLATE "pg_catalog"."default" NOT NULL,
  "model" varchar(50) COLLATE "pg_catalog"."default" NOT NULL,
  "token_usage" int4 NOT NULL DEFAULT 0,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_ai_summaries" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_ai_usage_logs
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_ai_usage_logs";
CREATE TABLE "public"."v1_biz_ai_usage_logs" (
  "id" int8 NOT NULL DEFAULT nextval('v1_biz_ai_usage_logs_id_seq'::regclass),
  "category" varchar(30) COLLATE "pg_catalog"."default" NOT NULL,
  "target_id" varchar(50) COLLATE "pg_catalog"."default",
  "requested_by" int8,
  "model" varchar(50) COLLATE "pg_catalog"."default" NOT NULL,
  "provider" varchar(30) COLLATE "pg_catalog"."default" NOT NULL,
  "input_tokens" int4 NOT NULL DEFAULT 0,
  "output_tokens" int4 NOT NULL DEFAULT 0,
  "latency_ms" int4 NOT NULL DEFAULT 0,
  "success" bool NOT NULL DEFAULT true,
  "error_message" text COLLATE "pg_catalog"."default",
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_ai_usage_logs" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_anonymous_identities
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_anonymous_identities";
CREATE TABLE "public"."v1_biz_anonymous_identities" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "anonymous_id" varchar(16) COLLATE "pg_catalog"."default" NOT NULL,
  "actived" bool NOT NULL DEFAULT true,
  "avatar_seed" varchar(64) COLLATE "pg_catalog"."default",
  "last_issued_at" timestamptz(6),
  "deactivated_at" timestamptz(6),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now(),
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_anonymous_identities" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_anonymous_tokens
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_anonymous_tokens";
CREATE TABLE "public"."v1_biz_anonymous_tokens" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "anonymous_identity_id" uuid NOT NULL,
  "token_hash" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "actived" bool NOT NULL DEFAULT true,
  "issued_at" timestamptz(6) NOT NULL DEFAULT now(),
  "expired_at" timestamptz(6),
  "revoked_at" timestamptz(6),
  "metadata" jsonb,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_anonymous_tokens" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_board_applications
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_board_applications";
CREATE TABLE "public"."v1_biz_board_applications" (
  "id" int8 NOT NULL DEFAULT nextval('v1_biz_board_applications_id_seq'::regclass),
  "applicant_user_id" int8 NOT NULL,
  "board_name" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "board_slug" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "proposed_speaking_mode" "public"."v1_visibility_mode" NOT NULL,
  "reason" text COLLATE "pg_catalog"."default",
  "status" "public"."v1_review_status" NOT NULL DEFAULT 'pending'::v1_review_status,
  "reviewed_by" int8,
  "reviewed_at" timestamptz(6),
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_board_applications" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_boards
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_boards";
CREATE TABLE "public"."v1_biz_boards" (
  "id" int8 NOT NULL DEFAULT nextval('v1_biz_boards_id_seq'::regclass),
  "name" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "slug" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "description" text COLLATE "pg_catalog"."default",
  "speaking_mode" "public"."v1_visibility_mode" NOT NULL,
  "status" "public"."v1_board_status" NOT NULL DEFAULT 'draft'::v1_board_status,
  "allow_posting" bool NOT NULL DEFAULT true,
  "allow_commenting" bool NOT NULL DEFAULT true,
  "allow_external_links" bool NOT NULL DEFAULT false,
  "allow_attachments" bool NOT NULL DEFAULT true,
  "require_manual_review" bool NOT NULL DEFAULT false,
  "is_fixed" bool NOT NULL DEFAULT true,
  "color" varchar(16) COLLATE "pg_catalog"."default",
  "icon" varchar(128) COLLATE "pg_catalog"."default",
  "sort_order" int4 NOT NULL DEFAULT 0,
  "created_by" int8,
  "metadata" jsonb,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_boards" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_channel_identities
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_channel_identities";
CREATE TABLE "public"."v1_biz_channel_identities" (
  "id" int8 NOT NULL DEFAULT nextval('v1_biz_channel_identities_id_seq'::regclass),
  "channel_id" int8 NOT NULL,
  "user_id" int8 NOT NULL,
  "mode" "public"."v1_channel_identity_mode" NOT NULL DEFAULT 'public'::v1_channel_identity_mode,
  "is_active" bool NOT NULL DEFAULT true,
  "anonymous_name" varchar(50) COLLATE "pg_catalog"."default",
  "anonymous_seed" varchar(50) COLLATE "pg_catalog"."default",
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_channel_identities" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_channel_messages
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_channel_messages";
CREATE TABLE "public"."v1_biz_channel_messages" (
  "id" int8 NOT NULL DEFAULT nextval('v1_biz_channel_messages_id_seq'::regclass),
  "channel_id" int8 NOT NULL,
  "identity_id" int8 NOT NULL,
  "type" "public"."v1_channel_message_type" NOT NULL DEFAULT 'text'::v1_channel_message_type,
  "content" text COLLATE "pg_catalog"."default",
  "reply_to_id" int8,
  "metadata" jsonb,
  "is_pinned" bool NOT NULL DEFAULT false,
  "is_announcement" bool NOT NULL DEFAULT false,
  "is_deleted" bool NOT NULL DEFAULT false,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_channel_messages" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_channel_read_cursors
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_channel_read_cursors";
CREATE TABLE "public"."v1_biz_channel_read_cursors" (
  "channel_id" int8 NOT NULL,
  "user_id" int8 NOT NULL,
  "last_read_message_id" int8 NOT NULL,
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_channel_read_cursors" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_circle_channel_members
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_circle_channel_members";
CREATE TABLE "public"."v1_biz_circle_channel_members" (
  "channel_id" int8 NOT NULL,
  "user_id" int8 NOT NULL,
  "role" "public"."v1_member_role" NOT NULL DEFAULT 'member'::v1_member_role,
  "status" "public"."v1_member_status" NOT NULL DEFAULT 'active'::v1_member_status,
  "invited_by" int8,
  "joined_at" timestamptz(6) NOT NULL DEFAULT now(),
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_circle_channel_members" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_circle_channels
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_circle_channels";
CREATE TABLE "public"."v1_biz_circle_channels" (
  "id" int8 NOT NULL DEFAULT nextval('v1_biz_circle_channels_id_seq'::regclass),
  "circle_id" int8 NOT NULL,
  "name" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "slug" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "description" text COLLATE "pg_catalog"."default",
  "status" "public"."v1_channel_status" NOT NULL DEFAULT 'active'::v1_channel_status,
  "visibility" "public"."v1_community_visibility" NOT NULL DEFAULT 'public'::v1_community_visibility,
  "join_policy" "public"."v1_join_policy" NOT NULL DEFAULT 'open'::v1_join_policy,
  "allow_posting" bool NOT NULL DEFAULT true,
  "allow_commenting" bool NOT NULL DEFAULT true,
  "require_manual_review" bool NOT NULL DEFAULT false,
  "sort_order" int4 NOT NULL DEFAULT 0,
  "created_by" int8,
  "metadata" jsonb,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_circle_channels" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_circle_members
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_circle_members";
CREATE TABLE "public"."v1_biz_circle_members" (
  "circle_id" int8 NOT NULL,
  "user_id" int8 NOT NULL,
  "role" "public"."v1_member_role" NOT NULL DEFAULT 'member'::v1_member_role,
  "status" "public"."v1_member_status" NOT NULL DEFAULT 'active'::v1_member_status,
  "invited_by" int8,
  "joined_at" timestamptz(6) NOT NULL DEFAULT now(),
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_circle_members" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_circle_regions
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_circle_regions";
CREATE TABLE "public"."v1_biz_circle_regions" (
  "circle_id" int8 NOT NULL,
  "region_id" int8 NOT NULL,
  "relation" "public"."v1_circle_region_relation" NOT NULL DEFAULT 'primary'::v1_circle_region_relation,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_circle_regions" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_circles
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_circles";
CREATE TABLE "public"."v1_biz_circles" (
  "id" int8 NOT NULL DEFAULT nextval('v1_biz_circles_id_seq'::regclass),
  "name" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "slug" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "description" text COLLATE "pg_catalog"."default",
  "theme_id" int8 NOT NULL,
  "status" "public"."v1_circle_status" NOT NULL DEFAULT 'active'::v1_circle_status,
  "visibility" "public"."v1_community_visibility" NOT NULL DEFAULT 'public'::v1_community_visibility,
  "join_policy" "public"."v1_join_policy" NOT NULL DEFAULT 'open'::v1_join_policy,
  "allow_channels" bool NOT NULL DEFAULT true,
  "allow_posting" bool NOT NULL DEFAULT true,
  "allow_commenting" bool NOT NULL DEFAULT true,
  "require_manual_review" bool NOT NULL DEFAULT false,
  "color" varchar(16) COLLATE "pg_catalog"."default",
  "icon" varchar(128) COLLATE "pg_catalog"."default",
  "sort_order" int4 NOT NULL DEFAULT 0,
  "owner_user_id" int8,
  "created_by" int8,
  "reviewed_by" int8,
  "reviewed_at" timestamptz(6),
  "metadata" jsonb,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_circles" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_comment_reactions
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_comment_reactions";
CREATE TABLE "public"."v1_biz_comment_reactions" (
  "id" int8 NOT NULL DEFAULT nextval('v1_biz_comment_reactions_id_seq'::regclass),
  "comment_id" uuid NOT NULL,
  "user_id" int8,
  "anonymous_identity_id" uuid,
  "reaction_type" varchar(32) COLLATE "pg_catalog"."default" NOT NULL DEFAULT 'like'::character varying,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_comment_reactions" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_feedback
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_feedback";
CREATE TABLE "public"."v1_biz_feedback" (
  "id" int8 NOT NULL DEFAULT nextval('v1_biz_feedback_id_seq'::regclass),
  "user_id" int8,
  "type" "public"."v1_feedback_type" NOT NULL,
  "status" "public"."v1_feedback_status" NOT NULL DEFAULT 'open'::v1_feedback_status,
  "title" varchar(200) COLLATE "pg_catalog"."default" NOT NULL,
  "content" text COLLATE "pg_catalog"."default" NOT NULL,
  "contact_email" varchar(255) COLLATE "pg_catalog"."default",
  "handled_by" int8,
  "handled_at" timestamptz(6),
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_feedback" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_notifications
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_notifications";
CREATE TABLE "public"."v1_biz_notifications" (
  "id" int8 NOT NULL DEFAULT nextval('v1_biz_notifications_id_seq'::regclass),
  "user_id" int8 NOT NULL,
  "type" "public"."v1_notification_type" NOT NULL,
  "title" varchar(200) COLLATE "pg_catalog"."default" NOT NULL,
  "body" text COLLATE "pg_catalog"."default",
  "is_read" bool NOT NULL DEFAULT false,
  "related_post_id" uuid,
  "related_comment_id" uuid,
  "metadata" jsonb,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_notifications" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_poll_options
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_poll_options";
CREATE TABLE "public"."v1_biz_poll_options" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "poll_id" uuid NOT NULL,
  "text" varchar(200) COLLATE "pg_catalog"."default" NOT NULL,
  "vote_count" int4 NOT NULL DEFAULT 0,
  "sort_order" int4 NOT NULL DEFAULT 0,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_poll_options" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_poll_votes
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_poll_votes";
CREATE TABLE "public"."v1_biz_poll_votes" (
  "id" int8 NOT NULL DEFAULT nextval('v1_biz_poll_votes_id_seq'::regclass),
  "poll_id" uuid NOT NULL,
  "option_id" uuid NOT NULL,
  "user_id" int8,
  "anonymous_identity_id" uuid,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_poll_votes" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_post_attachments
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_post_attachments";
CREATE TABLE "public"."v1_biz_post_attachments" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "post_id" uuid,
  "comment_id" uuid,
  "file_name" varchar(255) COLLATE "pg_catalog"."default" NOT NULL,
  "file_url" varchar(1024) COLLATE "pg_catalog"."default" NOT NULL,
  "mime_type" varchar(128) COLLATE "pg_catalog"."default",
  "file_size" int4 NOT NULL DEFAULT 0,
  "metadata" jsonb,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_post_attachments" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_post_channels
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_post_channels";
CREATE TABLE "public"."v1_biz_post_channels" (
  "post_id" uuid NOT NULL,
  "channel_id" int8 NOT NULL,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_post_channels" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_post_circles
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_post_circles";
CREATE TABLE "public"."v1_biz_post_circles" (
  "post_id" uuid NOT NULL,
  "circle_id" int8 NOT NULL,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_post_circles" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_post_comments
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_post_comments";
CREATE TABLE "public"."v1_biz_post_comments" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "post_id" uuid NOT NULL,
  "parent_comment_id" uuid,
  "author_user_id" int8,
  "reply_to_user_id" int8,
  "anonymous_identity_id" uuid,
  "content" text COLLATE "pg_catalog"."default" NOT NULL,
  "status" "public"."v1_content_status" NOT NULL DEFAULT 'pending_review'::v1_content_status,
  "speaking_mode" "public"."v1_visibility_mode" NOT NULL,
  "reaction_count" int4 NOT NULL DEFAULT 0,
  "dislike_count" int4 NOT NULL DEFAULT 0,
  "metadata" jsonb,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_post_comments" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_post_companies
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_post_companies";
CREATE TABLE "public"."v1_biz_post_companies" (
  "post_id" uuid NOT NULL,
  "company_id" int8 NOT NULL,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_post_companies" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_post_favorites
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_post_favorites";
CREATE TABLE "public"."v1_biz_post_favorites" (
  "id" int8 NOT NULL DEFAULT nextval('v1_biz_post_favorites_id_seq'::regclass),
  "post_id" uuid NOT NULL,
  "user_id" int8,
  "anonymous_identity_id" uuid,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_post_favorites" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_post_industries
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_post_industries";
CREATE TABLE "public"."v1_biz_post_industries" (
  "post_id" uuid NOT NULL,
  "industry_id" int8 NOT NULL,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_post_industries" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_post_mentions
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_post_mentions";
CREATE TABLE "public"."v1_biz_post_mentions" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "target_type" "public"."v1_mention_target_type" NOT NULL,
  "target_id" varchar(64) COLLATE "pg_catalog"."default" NOT NULL,
  "mentioned_user_id" int8 NOT NULL,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_post_mentions" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_post_page_visits
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_post_page_visits";
CREATE TABLE "public"."v1_biz_post_page_visits" (
  "id" int8 NOT NULL DEFAULT nextval('v1_biz_post_page_visits_id_seq'::regclass),
  "post_id" uuid NOT NULL,
  "visitor_id" varchar(64) COLLATE "pg_catalog"."default" NOT NULL,
  "is_anonymous" bool NOT NULL DEFAULT false,
  "visit_date" date NOT NULL,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_post_page_visits" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_post_polls
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_post_polls";
CREATE TABLE "public"."v1_biz_post_polls" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "post_id" uuid NOT NULL,
  "allow_multiple" bool NOT NULL DEFAULT false,
  "voting_deadline" timestamptz(6),
  "total_votes" int4 NOT NULL DEFAULT 0,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_post_polls" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_post_reactions
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_post_reactions";
CREATE TABLE "public"."v1_biz_post_reactions" (
  "id" int8 NOT NULL DEFAULT nextval('v1_biz_post_reactions_id_seq'::regclass),
  "post_id" uuid NOT NULL,
  "user_id" int8,
  "anonymous_identity_id" uuid,
  "reaction_type" varchar(32) COLLATE "pg_catalog"."default" NOT NULL DEFAULT 'like'::character varying,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_post_reactions" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_post_regions
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_post_regions";
CREATE TABLE "public"."v1_biz_post_regions" (
  "post_id" uuid NOT NULL,
  "region_id" int8 NOT NULL,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_post_regions" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_post_roles
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_post_roles";
CREATE TABLE "public"."v1_biz_post_roles" (
  "post_id" uuid NOT NULL,
  "role_id" int8 NOT NULL,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_post_roles" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_post_tags
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_post_tags";
CREATE TABLE "public"."v1_biz_post_tags" (
  "post_id" uuid NOT NULL,
  "tag_id" int8 NOT NULL,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_post_tags" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_posts
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_posts";
CREATE TABLE "public"."v1_biz_posts" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "board_id" int8 NOT NULL,
  "author_user_id" int8,
  "anonymous_identity_id" uuid,
  "title" varchar(200) COLLATE "pg_catalog"."default" NOT NULL,
  "excerpt" varchar(500) COLLATE "pg_catalog"."default",
  "content" text COLLATE "pg_catalog"."default" NOT NULL,
  "speaking_mode" "public"."v1_visibility_mode" NOT NULL,
  "status" "public"."v1_content_status" NOT NULL DEFAULT 'pending_review'::v1_content_status,
  "trust_status" "public"."v1_trust_status" NOT NULL DEFAULT 'unknown'::v1_trust_status,
  "trust_score" int4 NOT NULL DEFAULT 0,
  "comment_count" int4 NOT NULL DEFAULT 0,
  "reaction_count" int4 NOT NULL DEFAULT 0,
  "dislike_count" int4 NOT NULL DEFAULT 0,
  "favorite_count" int4 NOT NULL DEFAULT 0,
  "view_count" int4 NOT NULL DEFAULT 0,
  "last_comment_at" timestamptz(6),
  "published_at" timestamptz(6),
  "metadata" jsonb,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_posts" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_reports
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_reports";
CREATE TABLE "public"."v1_biz_reports" (
  "id" int8 NOT NULL DEFAULT nextval('v1_biz_reports_id_seq'::regclass),
  "reporter_user_id" int8,
  "target_type" "public"."v1_report_target_type" NOT NULL,
  "target_id" varchar(64) COLLATE "pg_catalog"."default" NOT NULL,
  "reason" text COLLATE "pg_catalog"."default" NOT NULL,
  "status" "public"."v1_report_status" NOT NULL DEFAULT 'pending'::v1_report_status,
  "handled_by" int8,
  "handled_at" timestamptz(6),
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_reports" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_trust_scores
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_trust_scores";
CREATE TABLE "public"."v1_biz_trust_scores" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "post_id" uuid,
  "company_id" int8,
  "trust_status" "public"."v1_trust_status" NOT NULL DEFAULT 'unknown'::v1_trust_status,
  "score" int4 NOT NULL DEFAULT 0,
  "reason" text COLLATE "pg_catalog"."default",
  "reviewed_by" int8,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_trust_scores" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_user_follows
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_user_follows";
CREATE TABLE "public"."v1_biz_user_follows" (
  "id" int8 NOT NULL DEFAULT nextval('v1_biz_user_follows_id_seq'::regclass),
  "user_id" int8,
  "anonymous_identity_id" uuid,
  "target_type" "public"."v1_follow_target_type" NOT NULL,
  "target_id" varchar(64) COLLATE "pg_catalog"."default" NOT NULL,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_user_follows" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_user_preference_boards
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_user_preference_boards";
CREATE TABLE "public"."v1_biz_user_preference_boards" (
  "user_id" int8 NOT NULL,
  "board_id" int8 NOT NULL,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_user_preference_boards" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_user_preference_circles
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_user_preference_circles";
CREATE TABLE "public"."v1_biz_user_preference_circles" (
  "user_id" int8 NOT NULL,
  "circle_id" int8 NOT NULL,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_user_preference_circles" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_user_preference_companies
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_user_preference_companies";
CREATE TABLE "public"."v1_biz_user_preference_companies" (
  "user_id" int8 NOT NULL,
  "company_id" int8 NOT NULL,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_user_preference_companies" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_user_preference_industries
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_user_preference_industries";
CREATE TABLE "public"."v1_biz_user_preference_industries" (
  "user_id" int8 NOT NULL,
  "industry_id" int8 NOT NULL,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_user_preference_industries" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_user_preference_regions
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_user_preference_regions";
CREATE TABLE "public"."v1_biz_user_preference_regions" (
  "user_id" int8 NOT NULL,
  "region_id" int8 NOT NULL,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_user_preference_regions" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_user_preference_roles
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_user_preference_roles";
CREATE TABLE "public"."v1_biz_user_preference_roles" (
  "user_id" int8 NOT NULL,
  "role_id" int8 NOT NULL,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_user_preference_roles" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_user_preferences
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_user_preferences";
CREATE TABLE "public"."v1_biz_user_preferences" (
  "user_id" int8 NOT NULL,
  "preferred_language_code" varchar(16) COLLATE "pg_catalog"."default" NOT NULL DEFAULT 'zh-CN'::character varying,
  "protection_mode_enabled" bool NOT NULL DEFAULT false,
  "receive_replies" bool NOT NULL DEFAULT true,
  "receive_mentions" bool NOT NULL DEFAULT true,
  "receive_system_notifications" bool NOT NULL DEFAULT true,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_user_preferences" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_biz_users
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_biz_users";
CREATE TABLE "public"."v1_biz_users" (
  "id" int8 NOT NULL DEFAULT nextval('v1_biz_users_id_seq'::regclass),
  "username" varchar(50) COLLATE "pg_catalog"."default" NOT NULL,
  "nickname" varchar(80) COLLATE "pg_catalog"."default" NOT NULL,
  "email" varchar(255) COLLATE "pg_catalog"."default" NOT NULL,
  "password_hash" varchar(255) COLLATE "pg_catalog"."default",
  "pwd_hash_version" int2 NOT NULL DEFAULT 0,
  "user_salt" uuid NOT NULL DEFAULT gen_random_uuid(),
  "pwd_change_count" int4 NOT NULL DEFAULT 0,
  "last_pwd_change_at" timestamptz(6),
  "pwd_reset_count" int4 NOT NULL DEFAULT 0,
  "last_pwd_reset_at" timestamptz(6),
  "avatar_url" text COLLATE "pg_catalog"."default",
  "bio" text COLLATE "pg_catalog"."default",
  "is_verified" bool NOT NULL DEFAULT false,
  "is_banned" bool NOT NULL DEFAULT false,
  "deleted_at" timestamptz(6),
  "metadata" text COLLATE "pg_catalog"."default",
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_biz_users" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_sys_ai_prompt_templates
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_sys_ai_prompt_templates";
CREATE TABLE "public"."v1_sys_ai_prompt_templates" (
  "id" int8 NOT NULL DEFAULT nextval('v1_sys_ai_prompt_templates_id_seq'::regclass),
  "key" varchar(100) COLLATE "pg_catalog"."default" NOT NULL,
  "name" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "category" varchar(30) COLLATE "pg_catalog"."default" NOT NULL,
  "target_type" varchar(20) COLLATE "pg_catalog"."default",
  "target_id" int8,
  "system_prompt" text COLLATE "pg_catalog"."default",
  "user_prompt_template" text COLLATE "pg_catalog"."default",
  "output_schema" jsonb,
  "dimensions" jsonb,
  "is_active" bool NOT NULL DEFAULT true,
  "version" int4 NOT NULL DEFAULT 1,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_sys_ai_prompt_templates" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_sys_announcements
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_sys_announcements";
CREATE TABLE "public"."v1_sys_announcements" (
  "id" int8 NOT NULL DEFAULT nextval('v1_sys_announcements_id_seq'::regclass),
  "title" varchar(200) COLLATE "pg_catalog"."default" NOT NULL,
  "content" text COLLATE "pg_catalog"."default" NOT NULL,
  "status" "public"."v1_announcement_status" NOT NULL DEFAULT 'draft'::v1_announcement_status,
  "priority" int4 NOT NULL DEFAULT 0,
  "published_at" timestamptz(6),
  "created_by" int8 NOT NULL,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_sys_announcements" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_sys_audit_logs
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_sys_audit_logs";
CREATE TABLE "public"."v1_sys_audit_logs" (
  "id" int8 NOT NULL DEFAULT nextval('v1_sys_audit_logs_id_seq'::regclass),
  "actor_user_id" int8,
  "action" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "entity_type" varchar(64) COLLATE "pg_catalog"."default" NOT NULL,
  "entity_id" varchar(64) COLLATE "pg_catalog"."default" NOT NULL,
  "changes" jsonb,
  "metadata" jsonb,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_sys_audit_logs" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_sys_cron_task_logs
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_sys_cron_task_logs";
CREATE TABLE "public"."v1_sys_cron_task_logs" (
  "id" int8 NOT NULL DEFAULT nextval('v1_sys_cron_task_logs_id_seq'::regclass),
  "task_id" int8 NOT NULL,
  "status" "public"."v1_cron_task_status" NOT NULL,
  "started_at" timestamptz(6),
  "finished_at" timestamptz(6),
  "result" jsonb,
  "error_message" text COLLATE "pg_catalog"."default",
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_sys_cron_task_logs" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_sys_cron_tasks
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_sys_cron_tasks";
CREATE TABLE "public"."v1_sys_cron_tasks" (
  "id" int8 NOT NULL DEFAULT nextval('v1_sys_cron_tasks_id_seq'::regclass),
  "name" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "description" varchar(255) COLLATE "pg_catalog"."default",
  "cron_expression" varchar(100) COLLATE "pg_catalog"."default" NOT NULL,
  "task_type" varchar(50) COLLATE "pg_catalog"."default" NOT NULL,
  "task_config" jsonb,
  "enabled" bool NOT NULL DEFAULT true,
  "last_run_at" timestamptz(6),
  "next_run_at" timestamptz(6),
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_sys_cron_tasks" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_sys_dict_items
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_sys_dict_items";
CREATE TABLE "public"."v1_sys_dict_items" (
  "id" int8 NOT NULL DEFAULT nextval('v1_sys_dict_items_id_seq'::regclass),
  "dict_type" varchar(64) COLLATE "pg_catalog"."default" NOT NULL,
  "label" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "value" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "sort_order" int4 NOT NULL DEFAULT 0,
  "is_active" bool NOT NULL DEFAULT true,
  "metadata" jsonb,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_sys_dict_items" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_sys_migration_batches
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_sys_migration_batches";
CREATE TABLE "public"."v1_sys_migration_batches" (
  "id" int8 NOT NULL DEFAULT nextval('v1_sys_migration_batches_id_seq'::regclass),
  "key" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "source" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "status" varchar(32) COLLATE "pg_catalog"."default" NOT NULL,
  "summary" jsonb,
  "started_at" timestamptz(6) NOT NULL DEFAULT now(),
  "finished_at" timestamptz(6),
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_sys_migration_batches" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_sys_migration_mappings
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_sys_migration_mappings";
CREATE TABLE "public"."v1_sys_migration_mappings" (
  "id" int8 NOT NULL DEFAULT nextval('v1_sys_migration_mappings_id_seq'::regclass),
  "batch_id" int8 NOT NULL,
  "source_table" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "source_id" varchar(64) COLLATE "pg_catalog"."default" NOT NULL,
  "target_table" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "target_id" varchar(64) COLLATE "pg_catalog"."default" NOT NULL,
  "payload" jsonb,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_sys_migration_mappings" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_sys_permissions
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_sys_permissions";
CREATE TABLE "public"."v1_sys_permissions" (
  "id" int8 NOT NULL DEFAULT nextval('v1_sys_permissions_id_seq'::regclass),
  "code" varchar(96) COLLATE "pg_catalog"."default" NOT NULL,
  "name" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "description" text COLLATE "pg_catalog"."default",
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_sys_permissions" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_sys_role_permissions
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_sys_role_permissions";
CREATE TABLE "public"."v1_sys_role_permissions" (
  "role_id" int8 NOT NULL,
  "permission_id" int8 NOT NULL,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_sys_role_permissions" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_sys_roles
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_sys_roles";
CREATE TABLE "public"."v1_sys_roles" (
  "id" int8 NOT NULL DEFAULT nextval('v1_sys_roles_id_seq'::regclass),
  "code" varchar(64) COLLATE "pg_catalog"."default" NOT NULL,
  "name" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "description" text COLLATE "pg_catalog"."default",
  "is_active" bool NOT NULL DEFAULT true,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_sys_roles" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_sys_sensitive_word_hits
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_sys_sensitive_word_hits";
CREATE TABLE "public"."v1_sys_sensitive_word_hits" (
  "id" int8 NOT NULL DEFAULT nextval('v1_sys_sensitive_word_hits_id_seq'::regclass),
  "word" varchar(200) COLLATE "pg_catalog"."default" NOT NULL,
  "category" varchar(50) COLLATE "pg_catalog"."default" NOT NULL,
  "target_type" varchar(20) COLLATE "pg_catalog"."default" NOT NULL,
  "target_id" varchar(64) COLLATE "pg_catalog"."default" NOT NULL,
  "user_id" int8,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_sys_sensitive_word_hits" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_sys_sensitive_words
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_sys_sensitive_words";
CREATE TABLE "public"."v1_sys_sensitive_words" (
  "id" int8 NOT NULL DEFAULT nextval('v1_sys_sensitive_words_id_seq'::regclass),
  "word" varchar(200) COLLATE "pg_catalog"."default" NOT NULL,
  "category" varchar(50) COLLATE "pg_catalog"."default" NOT NULL,
  "actived" bool NOT NULL DEFAULT true,
  "hit_count" int4 NOT NULL DEFAULT 0,
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_sys_sensitive_words" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_sys_system_configs
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_sys_system_configs";
CREATE TABLE "public"."v1_sys_system_configs" (
  "id" int8 NOT NULL DEFAULT nextval('v1_sys_system_configs_id_seq'::regclass),
  "key" varchar(128) COLLATE "pg_catalog"."default" NOT NULL,
  "value" text COLLATE "pg_catalog"."default",
  "description" text COLLATE "pg_catalog"."default",
  "created_at" timestamptz(6) NOT NULL DEFAULT now(),
  "updated_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_sys_system_configs" OWNER TO "postgres";

-- ----------------------------
-- Table structure for v1_sys_user_roles
-- ----------------------------
DROP TABLE IF EXISTS "public"."v1_sys_user_roles";
CREATE TABLE "public"."v1_sys_user_roles" (
  "user_id" int8 NOT NULL,
  "role_id" int8 NOT NULL,
  "assigned_by" int8,
  "created_at" timestamptz(6) NOT NULL DEFAULT now()
)
;
ALTER TABLE "public"."v1_sys_user_roles" OWNER TO "postgres";

-- ----------------------------
-- Procedure structure for add_columnstore_policy
-- ----------------------------
DROP PROCEDURE IF EXISTS "public"."add_columnstore_policy"("hypertable" regclass, "after" any, "if_not_exists" bool, "schedule_interval" interval, "initial_start" timestamptz, "timezone" text, "created_before" interval);
CREATE OR REPLACE PROCEDURE "public"."add_columnstore_policy"("hypertable" regclass, "after" any=NULL::unknown, "if_not_exists" bool=false, "schedule_interval" interval=NULL::interval, "initial_start" timestamptz=NULL::timestamp with time zone, "timezone" text=NULL::text, "created_before" interval=NULL::interval)
 AS '$libdir/timescaledb-2.25.2', 'ts_policy_compression_add'
  LANGUAGE c;
ALTER PROCEDURE "public"."add_columnstore_policy"("hypertable" regclass, "after" any, "if_not_exists" bool, "schedule_interval" interval, "initial_start" timestamptz, "timezone" text, "created_before" interval) OWNER TO "postgres";

-- ----------------------------
-- Function structure for add_compression_policy
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."add_compression_policy"("hypertable" regclass, "compress_after" any, "if_not_exists" bool, "schedule_interval" interval, "initial_start" timestamptz, "timezone" text, "compress_created_before" interval);
CREATE OR REPLACE FUNCTION "public"."add_compression_policy"("hypertable" regclass, "compress_after" any=NULL::unknown, "if_not_exists" bool=false, "schedule_interval" interval=NULL::interval, "initial_start" timestamptz=NULL::timestamp with time zone, "timezone" text=NULL::text, "compress_created_before" interval=NULL::interval)
  RETURNS "pg_catalog"."int4" AS '$libdir/timescaledb-2.25.2', 'ts_policy_compression_add'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."add_compression_policy"("hypertable" regclass, "compress_after" any, "if_not_exists" bool, "schedule_interval" interval, "initial_start" timestamptz, "timezone" text, "compress_created_before" interval) OWNER TO "postgres";

-- ----------------------------
-- Function structure for add_continuous_aggregate_policy
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."add_continuous_aggregate_policy"("continuous_aggregate" regclass, "start_offset" any, "end_offset" any, "schedule_interval" interval, "if_not_exists" bool, "initial_start" timestamptz, "timezone" text, "include_tiered_data" bool, "buckets_per_batch" int4, "max_batches_per_execution" int4, "refresh_newest_first" bool);
CREATE OR REPLACE FUNCTION "public"."add_continuous_aggregate_policy"("continuous_aggregate" regclass, "start_offset" any, "end_offset" any, "schedule_interval" interval, "if_not_exists" bool=false, "initial_start" timestamptz=NULL::timestamp with time zone, "timezone" text=NULL::text, "include_tiered_data" bool=NULL::boolean, "buckets_per_batch" int4=NULL::integer, "max_batches_per_execution" int4=NULL::integer, "refresh_newest_first" bool=NULL::boolean)
  RETURNS "pg_catalog"."int4" AS '$libdir/timescaledb-2.25.2', 'ts_policy_refresh_cagg_add'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."add_continuous_aggregate_policy"("continuous_aggregate" regclass, "start_offset" any, "end_offset" any, "schedule_interval" interval, "if_not_exists" bool, "initial_start" timestamptz, "timezone" text, "include_tiered_data" bool, "buckets_per_batch" int4, "max_batches_per_execution" int4, "refresh_newest_first" bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for add_dimension
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."add_dimension"("hypertable" regclass, "dimension" "_timescaledb_internal"."dimension_info", "if_not_exists" bool);
CREATE OR REPLACE FUNCTION "public"."add_dimension"("hypertable" regclass, "dimension" "_timescaledb_internal"."dimension_info", "if_not_exists" bool=false)
  RETURNS TABLE("dimension_id" int4, "created" bool) AS '$libdir/timescaledb-2.25.2', 'ts_dimension_add_general'
  LANGUAGE c VOLATILE
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."add_dimension"("hypertable" regclass, "dimension" "_timescaledb_internal"."dimension_info", "if_not_exists" bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for add_dimension
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."add_dimension"("hypertable" regclass, "column_name" name, "number_partitions" int4, "chunk_time_interval" anyelement, "partitioning_func" regproc, "if_not_exists" bool);
CREATE OR REPLACE FUNCTION "public"."add_dimension"("hypertable" regclass, "column_name" name, "number_partitions" int4=NULL::integer, "chunk_time_interval" anyelement=NULL::bigint, "partitioning_func" regproc=NULL::regproc, "if_not_exists" bool=false)
  RETURNS TABLE("dimension_id" int4, "schema_name" name, "table_name" name, "column_name" name, "created" bool) AS '$libdir/timescaledb-2.25.2', 'ts_dimension_add'
  LANGUAGE c VOLATILE
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."add_dimension"("hypertable" regclass, "column_name" name, "number_partitions" int4, "chunk_time_interval" anyelement, "partitioning_func" regproc, "if_not_exists" bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for add_job
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."add_job"("proc" regproc, "schedule_interval" interval, "config" jsonb, "initial_start" timestamptz, "scheduled" bool, "check_config" regproc, "fixed_schedule" bool, "timezone" text, "job_name" text);
CREATE OR REPLACE FUNCTION "public"."add_job"("proc" regproc, "schedule_interval" interval, "config" jsonb=NULL::jsonb, "initial_start" timestamptz=NULL::timestamp with time zone, "scheduled" bool=true, "check_config" regproc=NULL::regproc, "fixed_schedule" bool=true, "timezone" text=NULL::text, "job_name" text=NULL::text)
  RETURNS "pg_catalog"."int4" AS '$libdir/timescaledb-2.25.2', 'ts_job_add'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."add_job"("proc" regproc, "schedule_interval" interval, "config" jsonb, "initial_start" timestamptz, "scheduled" bool, "check_config" regproc, "fixed_schedule" bool, "timezone" text, "job_name" text) OWNER TO "postgres";

-- ----------------------------
-- Procedure structure for add_process_hypertable_invalidations_policy
-- ----------------------------
DROP PROCEDURE IF EXISTS "public"."add_process_hypertable_invalidations_policy"("hypertable" regclass, "schedule_interval" interval, "if_not_exists" bool, "initial_start" timestamptz, "timezone" text);
CREATE OR REPLACE PROCEDURE "public"."add_process_hypertable_invalidations_policy"("hypertable" regclass, "schedule_interval" interval, "if_not_exists" bool=false, "initial_start" timestamptz=NULL::timestamp with time zone, "timezone" text=NULL::text)
 AS '$libdir/timescaledb-2.25.2', 'ts_policy_process_hyper_inval_add'
  LANGUAGE c;
ALTER PROCEDURE "public"."add_process_hypertable_invalidations_policy"("hypertable" regclass, "schedule_interval" interval, "if_not_exists" bool, "initial_start" timestamptz, "timezone" text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for add_reorder_policy
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."add_reorder_policy"("hypertable" regclass, "index_name" name, "if_not_exists" bool, "initial_start" timestamptz, "timezone" text);
CREATE OR REPLACE FUNCTION "public"."add_reorder_policy"("hypertable" regclass, "index_name" name, "if_not_exists" bool=false, "initial_start" timestamptz=NULL::timestamp with time zone, "timezone" text=NULL::text)
  RETURNS "pg_catalog"."int4" AS '$libdir/timescaledb-2.25.2', 'ts_policy_reorder_add'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."add_reorder_policy"("hypertable" regclass, "index_name" name, "if_not_exists" bool, "initial_start" timestamptz, "timezone" text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for add_retention_policy
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."add_retention_policy"("relation" regclass, "drop_after" any, "if_not_exists" bool, "schedule_interval" interval, "initial_start" timestamptz, "timezone" text, "drop_created_before" interval);
CREATE OR REPLACE FUNCTION "public"."add_retention_policy"("relation" regclass, "drop_after" any=NULL::unknown, "if_not_exists" bool=false, "schedule_interval" interval=NULL::interval, "initial_start" timestamptz=NULL::timestamp with time zone, "timezone" text=NULL::text, "drop_created_before" interval=NULL::interval)
  RETURNS "pg_catalog"."int4" AS '$libdir/timescaledb-2.25.2', 'ts_policy_retention_add'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."add_retention_policy"("relation" regclass, "drop_after" any, "if_not_exists" bool, "schedule_interval" interval, "initial_start" timestamptz, "timezone" text, "drop_created_before" interval) OWNER TO "postgres";

-- ----------------------------
-- Function structure for alter_job
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."alter_job"("job_id" int4, "schedule_interval" interval, "max_runtime" interval, "max_retries" int4, "retry_period" interval, "scheduled" bool, "config" jsonb, "next_start" timestamptz, "if_exists" bool, "check_config" regproc, "fixed_schedule" bool, "initial_start" timestamptz, "timezone" text, "job_name" text);
CREATE OR REPLACE FUNCTION "public"."alter_job"("job_id" int4, "schedule_interval" interval=NULL::interval, "max_runtime" interval=NULL::interval, "max_retries" int4=NULL::integer, "retry_period" interval=NULL::interval, "scheduled" bool=NULL::boolean, "config" jsonb=NULL::jsonb, "next_start" timestamptz=NULL::timestamp with time zone, "if_exists" bool=false, "check_config" regproc=NULL::regproc, "fixed_schedule" bool=NULL::boolean, "initial_start" timestamptz=NULL::timestamp with time zone, "timezone" text=NULL::text, "job_name" text=NULL::text)
  RETURNS TABLE("job_id" int4, "schedule_interval" interval, "max_runtime" interval, "max_retries" int4, "retry_period" interval, "scheduled" bool, "config" jsonb, "next_start" timestamptz, "check_config" text, "fixed_schedule" bool, "initial_start" timestamptz, "timezone" text, "application_name" name) AS '$libdir/timescaledb-2.25.2', 'ts_job_alter'
  LANGUAGE c VOLATILE
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."alter_job"("job_id" int4, "schedule_interval" interval, "max_runtime" interval, "max_retries" int4, "retry_period" interval, "scheduled" bool, "config" jsonb, "next_start" timestamptz, "if_exists" bool, "check_config" regproc, "fixed_schedule" bool, "initial_start" timestamptz, "timezone" text, "job_name" text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for approximate_row_count
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."approximate_row_count"("relation" regclass);
CREATE OR REPLACE FUNCTION "public"."approximate_row_count"("relation" regclass)
  RETURNS "pg_catalog"."int8" AS $BODY$
DECLARE
    v_mat_ht REGCLASS = NULL;
    v_name NAME = NULL;
    v_schema NAME = NULL;
    v_hypertable_id INTEGER;
BEGIN
    -- Check if input relation is continuous aggregate view then
    -- get the corresponding materialized hypertable and schema name
    SELECT format('%I.%I', ht.schema_name, ht.table_name)::regclass INTO v_mat_ht
      FROM pg_class c
      JOIN pg_namespace n ON (n.OID = c.relnamespace)
      JOIN _timescaledb_catalog.continuous_agg a ON (a.user_view_schema = n.nspname AND a.user_view_name = c.relname)
      JOIN _timescaledb_catalog.hypertable ht ON (a.mat_hypertable_id = ht.id)
      WHERE c.OID = relation;

    IF FOUND THEN
        relation = v_mat_ht;
    END IF;

    SELECT nspname, relname FROM pg_class c
    INNER JOIN pg_namespace n ON (n.OID = c.relnamespace)
    INTO v_schema, v_name
    WHERE c.OID = relation;

    -- for hypertables return the sum of the row counts of all chunks
    SELECT id FROM _timescaledb_catalog.hypertable INTO v_hypertable_id WHERE table_name = v_name AND schema_name = v_schema;
    IF FOUND THEN
        RETURN (SELECT coalesce(sum(_timescaledb_functions.get_approx_row_count(format('%I.%I',schema_name,table_name))),0)
          FROM _timescaledb_catalog.chunk
          WHERE hypertable_id = v_hypertable_id AND NOT dropped);
    END IF;

		IF EXISTS (SELECT FROM pg_inherits WHERE inhparent = relation) THEN
		RETURN (
        SELECT _timescaledb_functions.get_approx_row_count(relation) + COALESCE(SUM(public.approximate_row_count(i.inhrelid)),0) FROM pg_inherits i
        WHERE i.inhparent = relation
     );
    END IF;

    -- Check for input relation is Plain RELATION
    RETURN _timescaledb_functions.get_approx_row_count(relation);
END;
$BODY$
  LANGUAGE plpgsql VOLATILE STRICT
  COST 100
  SET "search_path"="pg_catalog, pg_temp";
ALTER FUNCTION "public"."approximate_row_count"("relation" regclass) OWNER TO "postgres";

-- ----------------------------
-- Procedure structure for attach_chunk
-- ----------------------------
DROP PROCEDURE IF EXISTS "public"."attach_chunk"("hypertable" regclass, "chunk" regclass, "slices" jsonb);
CREATE OR REPLACE PROCEDURE "public"."attach_chunk"("hypertable" regclass, "chunk" regclass, "slices" jsonb)
 AS '$libdir/timescaledb-2.25.2', 'ts_attach_chunk'
  LANGUAGE c;
ALTER PROCEDURE "public"."attach_chunk"("hypertable" regclass, "chunk" regclass, "slices" jsonb) OWNER TO "postgres";

-- ----------------------------
-- Function structure for attach_tablespace
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."attach_tablespace"("tablespace" name, "hypertable" regclass, "if_not_attached" bool);
CREATE OR REPLACE FUNCTION "public"."attach_tablespace"("tablespace" name, "hypertable" regclass, "if_not_attached" bool=false)
  RETURNS "pg_catalog"."void" AS '$libdir/timescaledb-2.25.2', 'ts_tablespace_attach'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."attach_tablespace"("tablespace" name, "hypertable" regclass, "if_not_attached" bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for by_hash
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."by_hash"("column_name" name, "number_partitions" int4, "partition_func" regproc);
CREATE OR REPLACE FUNCTION "public"."by_hash"("column_name" name, "number_partitions" int4, "partition_func" regproc=NULL::regproc)
  RETURNS "_timescaledb_internal"."dimension_info" AS '$libdir/timescaledb-2.25.2', 'ts_hash_dimension'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."by_hash"("column_name" name, "number_partitions" int4, "partition_func" regproc) OWNER TO "postgres";

-- ----------------------------
-- Function structure for by_range
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."by_range"("column_name" name, "partition_interval" anyelement, "partition_func" regproc);
CREATE OR REPLACE FUNCTION "public"."by_range"("column_name" name, "partition_interval" anyelement=NULL::bigint, "partition_func" regproc=NULL::regproc)
  RETURNS "_timescaledb_internal"."dimension_info" AS '$libdir/timescaledb-2.25.2', 'ts_range_dimension'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."by_range"("column_name" name, "partition_interval" anyelement, "partition_func" regproc) OWNER TO "postgres";

-- ----------------------------
-- Function structure for chunk_columnstore_stats
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."chunk_columnstore_stats"("hypertable" regclass);
CREATE OR REPLACE FUNCTION "public"."chunk_columnstore_stats"("hypertable" regclass)
  RETURNS TABLE("chunk_schema" name, "chunk_name" name, "compression_status" text, "before_compression_table_bytes" int8, "before_compression_index_bytes" int8, "before_compression_toast_bytes" int8, "before_compression_total_bytes" int8, "after_compression_table_bytes" int8, "after_compression_index_bytes" int8, "after_compression_toast_bytes" int8, "after_compression_total_bytes" int8, "node_name" name) AS $BODY$SELECT * FROM public.chunk_compression_stats($1)$BODY$
  LANGUAGE sql STABLE STRICT
  COST 100
  ROWS 1000
  SET "search_path"="pg_catalog, pg_temp";
ALTER FUNCTION "public"."chunk_columnstore_stats"("hypertable" regclass) OWNER TO "postgres";

-- ----------------------------
-- Function structure for chunk_compression_stats
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."chunk_compression_stats"("hypertable" regclass);
CREATE OR REPLACE FUNCTION "public"."chunk_compression_stats"("hypertable" regclass)
  RETURNS TABLE("chunk_schema" name, "chunk_name" name, "compression_status" text, "before_compression_table_bytes" int8, "before_compression_index_bytes" int8, "before_compression_toast_bytes" int8, "before_compression_total_bytes" int8, "after_compression_table_bytes" int8, "after_compression_index_bytes" int8, "after_compression_toast_bytes" int8, "after_compression_total_bytes" int8, "node_name" name) AS $BODY$
DECLARE
    table_name name;
    schema_name name;
BEGIN
    SELECT
      relname, nspname
    INTO
	    table_name, schema_name
    FROM
        pg_class c
        INNER JOIN pg_namespace n ON (n.OID = c.relnamespace)
        INNER JOIN _timescaledb_catalog.hypertable ht ON (ht.schema_name = n.nspname
                AND ht.table_name = c.relname)
    WHERE
        c.OID = hypertable;

    IF table_name IS NULL THEN
	    RETURN;
	END IF;

  RETURN QUERY
  SELECT
      *,
      NULL::name
  FROM
      _timescaledb_functions.compressed_chunk_local_stats(schema_name, table_name);
END;
$BODY$
  LANGUAGE plpgsql STABLE STRICT
  COST 100
  ROWS 1000
  SET "search_path"="pg_catalog, pg_temp";
ALTER FUNCTION "public"."chunk_compression_stats"("hypertable" regclass) OWNER TO "postgres";

-- ----------------------------
-- Function structure for chunks_detailed_size
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."chunks_detailed_size"("hypertable" regclass);
CREATE OR REPLACE FUNCTION "public"."chunks_detailed_size"("hypertable" regclass)
  RETURNS TABLE("chunk_schema" name, "chunk_name" name, "table_bytes" int8, "index_bytes" int8, "toast_bytes" int8, "total_bytes" int8, "node_name" name) AS $BODY$
DECLARE
        table_name       NAME;
        schema_name      NAME;
BEGIN
        SELECT relname, nspname
        INTO table_name, schema_name
        FROM pg_class c
        INNER JOIN pg_namespace n ON (n.OID = c.relnamespace)
        INNER JOIN _timescaledb_catalog.hypertable ht ON (ht.schema_name = n.nspname AND ht.table_name = c.relname)
        WHERE c.OID = hypertable;

        IF table_name IS NULL THEN
            SELECT h.schema_name, h.table_name
            INTO schema_name, table_name
            FROM pg_class c
            INNER JOIN pg_namespace n ON (n.OID = c.relnamespace)
            INNER JOIN _timescaledb_catalog.continuous_agg a ON (a.user_view_schema = n.nspname AND a.user_view_name = c.relname)
            INNER JOIN _timescaledb_catalog.hypertable h ON h.id = a.mat_hypertable_id
            WHERE c.OID = hypertable;

            IF table_name IS NULL THEN
                RETURN;
            END IF;
		END IF;

    RETURN QUERY SELECT chl.chunk_schema, chl.chunk_name, chl.table_bytes, chl.index_bytes,
                        chl.toast_bytes, chl.total_bytes, NULL::NAME
            FROM _timescaledb_functions.chunks_local_size(schema_name, table_name) chl;
END;
$BODY$
  LANGUAGE plpgsql VOLATILE STRICT
  COST 100
  ROWS 1000
  SET "search_path"="pg_catalog, pg_temp";
ALTER FUNCTION "public"."chunks_detailed_size"("hypertable" regclass) OWNER TO "postgres";

-- ----------------------------
-- Function structure for compress_chunk
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."compress_chunk"("uncompressed_chunk" regclass, "if_not_compressed" bool, "recompress" bool);
CREATE OR REPLACE FUNCTION "public"."compress_chunk"("uncompressed_chunk" regclass, "if_not_compressed" bool=true, "recompress" bool=false)
  RETURNS "pg_catalog"."regclass" AS '$libdir/timescaledb-2.25.2', 'ts_compress_chunk'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."compress_chunk"("uncompressed_chunk" regclass, "if_not_compressed" bool, "recompress" bool) OWNER TO "postgres";

-- ----------------------------
-- Procedure structure for convert_to_columnstore
-- ----------------------------
DROP PROCEDURE IF EXISTS "public"."convert_to_columnstore"("chunk" regclass, "if_not_columnstore" bool, "recompress" bool);
CREATE OR REPLACE PROCEDURE "public"."convert_to_columnstore"("chunk" regclass, "if_not_columnstore" bool=true, "recompress" bool=false)
 AS '$libdir/timescaledb-2.25.2', 'ts_compress_chunk'
  LANGUAGE c;
ALTER PROCEDURE "public"."convert_to_columnstore"("chunk" regclass, "if_not_columnstore" bool, "recompress" bool) OWNER TO "postgres";

-- ----------------------------
-- Procedure structure for convert_to_rowstore
-- ----------------------------
DROP PROCEDURE IF EXISTS "public"."convert_to_rowstore"("chunk" regclass, "if_columnstore" bool);
CREATE OR REPLACE PROCEDURE "public"."convert_to_rowstore"("chunk" regclass, "if_columnstore" bool=true)
 AS '$libdir/timescaledb-2.25.2', 'ts_decompress_chunk'
  LANGUAGE c;
ALTER PROCEDURE "public"."convert_to_rowstore"("chunk" regclass, "if_columnstore" bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for create_hypertable
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."create_hypertable"("relation" regclass, "dimension" "_timescaledb_internal"."dimension_info", "create_default_indexes" bool, "if_not_exists" bool, "migrate_data" bool);
CREATE OR REPLACE FUNCTION "public"."create_hypertable"("relation" regclass, "dimension" "_timescaledb_internal"."dimension_info", "create_default_indexes" bool=true, "if_not_exists" bool=false, "migrate_data" bool=false)
  RETURNS TABLE("hypertable_id" int4, "created" bool) AS '$libdir/timescaledb-2.25.2', 'ts_hypertable_create_general'
  LANGUAGE c VOLATILE
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."create_hypertable"("relation" regclass, "dimension" "_timescaledb_internal"."dimension_info", "create_default_indexes" bool, "if_not_exists" bool, "migrate_data" bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for create_hypertable
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."create_hypertable"("relation" regclass, "time_column_name" name, "partitioning_column" name, "number_partitions" int4, "associated_schema_name" name, "associated_table_prefix" name, "chunk_time_interval" anyelement, "create_default_indexes" bool, "if_not_exists" bool, "partitioning_func" regproc, "migrate_data" bool, "chunk_target_size" text, "chunk_sizing_func" regproc, "time_partitioning_func" regproc);
CREATE OR REPLACE FUNCTION "public"."create_hypertable"("relation" regclass, "time_column_name" name, "partitioning_column" name=NULL::name, "number_partitions" int4=NULL::integer, "associated_schema_name" name=NULL::name, "associated_table_prefix" name=NULL::name, "chunk_time_interval" anyelement=NULL::bigint, "create_default_indexes" bool=true, "if_not_exists" bool=false, "partitioning_func" regproc=NULL::regproc, "migrate_data" bool=false, "chunk_target_size" text=NULL::text, "chunk_sizing_func" regproc='_timescaledb_functions.calculate_chunk_interval'::regproc, "time_partitioning_func" regproc=NULL::regproc)
  RETURNS TABLE("hypertable_id" int4, "schema_name" name, "table_name" name, "created" bool) AS '$libdir/timescaledb-2.25.2', 'ts_hypertable_create'
  LANGUAGE c VOLATILE
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."create_hypertable"("relation" regclass, "time_column_name" name, "partitioning_column" name, "number_partitions" int4, "associated_schema_name" name, "associated_table_prefix" name, "chunk_time_interval" anyelement, "create_default_indexes" bool, "if_not_exists" bool, "partitioning_func" regproc, "migrate_data" bool, "chunk_target_size" text, "chunk_sizing_func" regproc, "time_partitioning_func" regproc) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink"(text, text);
CREATE OR REPLACE FUNCTION "public"."dblink"(text, text)
  RETURNS SETOF "pg_catalog"."record" AS '$libdir/dblink', 'dblink_record'
  LANGUAGE c VOLATILE STRICT
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."dblink"(text, text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink"(text);
CREATE OR REPLACE FUNCTION "public"."dblink"(text)
  RETURNS SETOF "pg_catalog"."record" AS '$libdir/dblink', 'dblink_record'
  LANGUAGE c VOLATILE STRICT
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."dblink"(text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink"(text, bool);
CREATE OR REPLACE FUNCTION "public"."dblink"(text, bool)
  RETURNS SETOF "pg_catalog"."record" AS '$libdir/dblink', 'dblink_record'
  LANGUAGE c VOLATILE STRICT
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."dblink"(text, bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink"(text, text, bool);
CREATE OR REPLACE FUNCTION "public"."dblink"(text, text, bool)
  RETURNS SETOF "pg_catalog"."record" AS '$libdir/dblink', 'dblink_record'
  LANGUAGE c VOLATILE STRICT
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."dblink"(text, text, bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_build_sql_delete
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_build_sql_delete"(text, int2vector, int4, _text);
CREATE OR REPLACE FUNCTION "public"."dblink_build_sql_delete"(text, int2vector, int4, _text)
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_build_sql_delete'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_build_sql_delete"(text, int2vector, int4, _text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_build_sql_insert
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_build_sql_insert"(text, int2vector, int4, _text, _text);
CREATE OR REPLACE FUNCTION "public"."dblink_build_sql_insert"(text, int2vector, int4, _text, _text)
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_build_sql_insert'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_build_sql_insert"(text, int2vector, int4, _text, _text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_build_sql_update
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_build_sql_update"(text, int2vector, int4, _text, _text);
CREATE OR REPLACE FUNCTION "public"."dblink_build_sql_update"(text, int2vector, int4, _text, _text)
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_build_sql_update'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_build_sql_update"(text, int2vector, int4, _text, _text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_cancel_query
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_cancel_query"(text);
CREATE OR REPLACE FUNCTION "public"."dblink_cancel_query"(text)
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_cancel_query'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_cancel_query"(text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_close
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_close"(text);
CREATE OR REPLACE FUNCTION "public"."dblink_close"(text)
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_close'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_close"(text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_close
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_close"(text, text, bool);
CREATE OR REPLACE FUNCTION "public"."dblink_close"(text, text, bool)
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_close'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_close"(text, text, bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_close
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_close"(text, text);
CREATE OR REPLACE FUNCTION "public"."dblink_close"(text, text)
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_close'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_close"(text, text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_close
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_close"(text, bool);
CREATE OR REPLACE FUNCTION "public"."dblink_close"(text, bool)
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_close'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_close"(text, bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_connect
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_connect"(text, text);
CREATE OR REPLACE FUNCTION "public"."dblink_connect"(text, text)
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_connect'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_connect"(text, text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_connect
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_connect"(text);
CREATE OR REPLACE FUNCTION "public"."dblink_connect"(text)
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_connect'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_connect"(text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_connect_u
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_connect_u"(text, text);
CREATE OR REPLACE FUNCTION "public"."dblink_connect_u"(text, text)
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_connect'
  LANGUAGE c VOLATILE STRICT SECURITY DEFINER
  COST 1;
ALTER FUNCTION "public"."dblink_connect_u"(text, text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_connect_u
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_connect_u"(text);
CREATE OR REPLACE FUNCTION "public"."dblink_connect_u"(text)
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_connect'
  LANGUAGE c VOLATILE STRICT SECURITY DEFINER
  COST 1;
ALTER FUNCTION "public"."dblink_connect_u"(text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_current_query
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_current_query"();
CREATE OR REPLACE FUNCTION "public"."dblink_current_query"()
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_current_query'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."dblink_current_query"() OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_disconnect
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_disconnect"(text);
CREATE OR REPLACE FUNCTION "public"."dblink_disconnect"(text)
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_disconnect'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_disconnect"(text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_disconnect
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_disconnect"();
CREATE OR REPLACE FUNCTION "public"."dblink_disconnect"()
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_disconnect'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_disconnect"() OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_error_message
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_error_message"(text);
CREATE OR REPLACE FUNCTION "public"."dblink_error_message"(text)
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_error_message'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_error_message"(text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_exec
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_exec"(text);
CREATE OR REPLACE FUNCTION "public"."dblink_exec"(text)
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_exec'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_exec"(text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_exec
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_exec"(text, text);
CREATE OR REPLACE FUNCTION "public"."dblink_exec"(text, text)
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_exec'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_exec"(text, text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_exec
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_exec"(text, text, bool);
CREATE OR REPLACE FUNCTION "public"."dblink_exec"(text, text, bool)
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_exec'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_exec"(text, text, bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_exec
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_exec"(text, bool);
CREATE OR REPLACE FUNCTION "public"."dblink_exec"(text, bool)
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_exec'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_exec"(text, bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_fdw_validator
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_fdw_validator"("options" _text, "catalog" oid);
CREATE OR REPLACE FUNCTION "public"."dblink_fdw_validator"("options" _text, "catalog" oid)
  RETURNS "pg_catalog"."void" AS '$libdir/dblink', 'dblink_fdw_validator'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_fdw_validator"("options" _text, "catalog" oid) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_fetch
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_fetch"(text, int4, bool);
CREATE OR REPLACE FUNCTION "public"."dblink_fetch"(text, int4, bool)
  RETURNS SETOF "pg_catalog"."record" AS '$libdir/dblink', 'dblink_fetch'
  LANGUAGE c VOLATILE STRICT
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."dblink_fetch"(text, int4, bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_fetch
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_fetch"(text, int4);
CREATE OR REPLACE FUNCTION "public"."dblink_fetch"(text, int4)
  RETURNS SETOF "pg_catalog"."record" AS '$libdir/dblink', 'dblink_fetch'
  LANGUAGE c VOLATILE STRICT
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."dblink_fetch"(text, int4) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_fetch
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_fetch"(text, text, int4, bool);
CREATE OR REPLACE FUNCTION "public"."dblink_fetch"(text, text, int4, bool)
  RETURNS SETOF "pg_catalog"."record" AS '$libdir/dblink', 'dblink_fetch'
  LANGUAGE c VOLATILE STRICT
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."dblink_fetch"(text, text, int4, bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_fetch
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_fetch"(text, text, int4);
CREATE OR REPLACE FUNCTION "public"."dblink_fetch"(text, text, int4)
  RETURNS SETOF "pg_catalog"."record" AS '$libdir/dblink', 'dblink_fetch'
  LANGUAGE c VOLATILE STRICT
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."dblink_fetch"(text, text, int4) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_get_connections
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_get_connections"();
CREATE OR REPLACE FUNCTION "public"."dblink_get_connections"()
  RETURNS "pg_catalog"."_text" AS '$libdir/dblink', 'dblink_get_connections'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."dblink_get_connections"() OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_get_notify
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_get_notify"(OUT "notify_name" text, OUT "be_pid" int4, OUT "extra" text);
CREATE OR REPLACE FUNCTION "public"."dblink_get_notify"(OUT "notify_name" text, OUT "be_pid" int4, OUT "extra" text)
  RETURNS SETOF "pg_catalog"."record" AS '$libdir/dblink', 'dblink_get_notify'
  LANGUAGE c VOLATILE STRICT
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."dblink_get_notify"(OUT "notify_name" text, OUT "be_pid" int4, OUT "extra" text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_get_notify
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_get_notify"("conname" text, OUT "notify_name" text, OUT "be_pid" int4, OUT "extra" text);
CREATE OR REPLACE FUNCTION "public"."dblink_get_notify"(IN "conname" text, OUT "notify_name" text, OUT "be_pid" int4, OUT "extra" text)
  RETURNS SETOF "pg_catalog"."record" AS '$libdir/dblink', 'dblink_get_notify'
  LANGUAGE c VOLATILE STRICT
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."dblink_get_notify"("conname" text, OUT "notify_name" text, OUT "be_pid" int4, OUT "extra" text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_get_pkey
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_get_pkey"(text);
CREATE OR REPLACE FUNCTION "public"."dblink_get_pkey"(text)
  RETURNS SETOF "public"."dblink_pkey_results" AS '$libdir/dblink', 'dblink_get_pkey'
  LANGUAGE c VOLATILE STRICT
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."dblink_get_pkey"(text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_get_result
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_get_result"(text, bool);
CREATE OR REPLACE FUNCTION "public"."dblink_get_result"(text, bool)
  RETURNS SETOF "pg_catalog"."record" AS '$libdir/dblink', 'dblink_get_result'
  LANGUAGE c VOLATILE STRICT
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."dblink_get_result"(text, bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_get_result
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_get_result"(text);
CREATE OR REPLACE FUNCTION "public"."dblink_get_result"(text)
  RETURNS SETOF "pg_catalog"."record" AS '$libdir/dblink', 'dblink_get_result'
  LANGUAGE c VOLATILE STRICT
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."dblink_get_result"(text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_is_busy
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_is_busy"(text);
CREATE OR REPLACE FUNCTION "public"."dblink_is_busy"(text)
  RETURNS "pg_catalog"."int4" AS '$libdir/dblink', 'dblink_is_busy'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_is_busy"(text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_open
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_open"(text, text, text);
CREATE OR REPLACE FUNCTION "public"."dblink_open"(text, text, text)
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_open'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_open"(text, text, text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_open
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_open"(text, text, text, bool);
CREATE OR REPLACE FUNCTION "public"."dblink_open"(text, text, text, bool)
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_open'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_open"(text, text, text, bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_open
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_open"(text, text);
CREATE OR REPLACE FUNCTION "public"."dblink_open"(text, text)
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_open'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_open"(text, text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_open
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_open"(text, text, bool);
CREATE OR REPLACE FUNCTION "public"."dblink_open"(text, text, bool)
  RETURNS "pg_catalog"."text" AS '$libdir/dblink', 'dblink_open'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_open"(text, text, bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for dblink_send_query
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."dblink_send_query"(text, text);
CREATE OR REPLACE FUNCTION "public"."dblink_send_query"(text, text)
  RETURNS "pg_catalog"."int4" AS '$libdir/dblink', 'dblink_send_query'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."dblink_send_query"(text, text) OWNER TO "postgres";

-- ----------------------------
-- Function structure for decompress_chunk
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."decompress_chunk"("uncompressed_chunk" regclass, "if_compressed" bool);
CREATE OR REPLACE FUNCTION "public"."decompress_chunk"("uncompressed_chunk" regclass, "if_compressed" bool=true)
  RETURNS "pg_catalog"."regclass" AS '$libdir/timescaledb-2.25.2', 'ts_decompress_chunk'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."decompress_chunk"("uncompressed_chunk" regclass, "if_compressed" bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for delete_job
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."delete_job"("job_id" int4);
CREATE OR REPLACE FUNCTION "public"."delete_job"("job_id" int4)
  RETURNS "pg_catalog"."void" AS '$libdir/timescaledb-2.25.2', 'ts_job_delete'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."delete_job"("job_id" int4) OWNER TO "postgres";

-- ----------------------------
-- Procedure structure for detach_chunk
-- ----------------------------
DROP PROCEDURE IF EXISTS "public"."detach_chunk"("chunk" regclass);
CREATE OR REPLACE PROCEDURE "public"."detach_chunk"("chunk" regclass)
 AS '$libdir/timescaledb-2.25.2', 'ts_detach_chunk'
  LANGUAGE c;
ALTER PROCEDURE "public"."detach_chunk"("chunk" regclass) OWNER TO "postgres";

-- ----------------------------
-- Function structure for detach_tablespace
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."detach_tablespace"("tablespace" name, "hypertable" regclass, "if_attached" bool);
CREATE OR REPLACE FUNCTION "public"."detach_tablespace"("tablespace" name, "hypertable" regclass=NULL::regclass, "if_attached" bool=false)
  RETURNS "pg_catalog"."int4" AS '$libdir/timescaledb-2.25.2', 'ts_tablespace_detach'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."detach_tablespace"("tablespace" name, "hypertable" regclass, "if_attached" bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for detach_tablespaces
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."detach_tablespaces"("hypertable" regclass);
CREATE OR REPLACE FUNCTION "public"."detach_tablespaces"("hypertable" regclass)
  RETURNS "pg_catalog"."int4" AS '$libdir/timescaledb-2.25.2', 'ts_tablespace_detach_all_from_hypertable'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."detach_tablespaces"("hypertable" regclass) OWNER TO "postgres";

-- ----------------------------
-- Function structure for disable_chunk_skipping
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."disable_chunk_skipping"("hypertable" regclass, "column_name" name, "if_not_exists" bool);
CREATE OR REPLACE FUNCTION "public"."disable_chunk_skipping"("hypertable" regclass, "column_name" name, "if_not_exists" bool=false)
  RETURNS TABLE("hypertable_id" int4, "column_name" name, "disabled" bool) AS '$libdir/timescaledb-2.25.2', 'ts_chunk_column_stats_disable'
  LANGUAGE c VOLATILE
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."disable_chunk_skipping"("hypertable" regclass, "column_name" name, "if_not_exists" bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for drop_chunks
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."drop_chunks"("relation" regclass, "older_than" any, "newer_than" any, "verbose" bool, "created_before" any, "created_after" any);
CREATE OR REPLACE FUNCTION "public"."drop_chunks"("relation" regclass, "older_than" any=NULL::unknown, "newer_than" any=NULL::unknown, "verbose" bool=false, "created_before" any=NULL::unknown, "created_after" any=NULL::unknown)
  RETURNS SETOF "pg_catalog"."text" AS '$libdir/timescaledb-2.25.2', 'ts_chunk_drop_chunks'
  LANGUAGE c VOLATILE
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."drop_chunks"("relation" regclass, "older_than" any, "newer_than" any, "verbose" bool, "created_before" any, "created_after" any) OWNER TO "postgres";

-- ----------------------------
-- Function structure for enable_chunk_skipping
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."enable_chunk_skipping"("hypertable" regclass, "column_name" name, "if_not_exists" bool);
CREATE OR REPLACE FUNCTION "public"."enable_chunk_skipping"("hypertable" regclass, "column_name" name, "if_not_exists" bool=false)
  RETURNS TABLE("column_stats_id" int4, "enabled" bool) AS '$libdir/timescaledb-2.25.2', 'ts_chunk_column_stats_enable'
  LANGUAGE c VOLATILE
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."enable_chunk_skipping"("hypertable" regclass, "column_name" name, "if_not_exists" bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for generate_uuidv7
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."generate_uuidv7"();
CREATE OR REPLACE FUNCTION "public"."generate_uuidv7"()
  RETURNS "pg_catalog"."uuid" AS '$libdir/timescaledb-2.25.2', 'ts_uuid_generate_v7'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."generate_uuidv7"() OWNER TO "postgres";

-- ----------------------------
-- Function structure for get_telemetry_report
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."get_telemetry_report"();
CREATE OR REPLACE FUNCTION "public"."get_telemetry_report"()
  RETURNS "pg_catalog"."jsonb" AS '$libdir/timescaledb-2.25.2', 'ts_telemetry_get_report_jsonb'
  LANGUAGE c STABLE
  COST 1;
ALTER FUNCTION "public"."get_telemetry_report"() OWNER TO "postgres";

-- ----------------------------
-- Function structure for hypertable_approximate_detailed_size
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."hypertable_approximate_detailed_size"("relation" regclass);
CREATE OR REPLACE FUNCTION "public"."hypertable_approximate_detailed_size"("relation" regclass)
  RETURNS TABLE("table_bytes" int8, "index_bytes" int8, "toast_bytes" int8, "total_bytes" int8) AS '$libdir/timescaledb-2.25.2', 'ts_hypertable_approximate_size'
  LANGUAGE c VOLATILE
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."hypertable_approximate_detailed_size"("relation" regclass) OWNER TO "postgres";

-- ----------------------------
-- Function structure for hypertable_approximate_size
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."hypertable_approximate_size"("hypertable" regclass);
CREATE OR REPLACE FUNCTION "public"."hypertable_approximate_size"("hypertable" regclass)
  RETURNS "pg_catalog"."int8" AS $BODY$
   SELECT sum(total_bytes)::bigint
   FROM public.hypertable_approximate_detailed_size(hypertable);
$BODY$
  LANGUAGE sql VOLATILE STRICT
  COST 100
  SET "search_path"="pg_catalog, pg_temp";
ALTER FUNCTION "public"."hypertable_approximate_size"("hypertable" regclass) OWNER TO "postgres";

-- ----------------------------
-- Function structure for hypertable_columnstore_stats
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."hypertable_columnstore_stats"("hypertable" regclass);
CREATE OR REPLACE FUNCTION "public"."hypertable_columnstore_stats"("hypertable" regclass)
  RETURNS TABLE("total_chunks" int8, "number_compressed_chunks" int8, "before_compression_table_bytes" int8, "before_compression_index_bytes" int8, "before_compression_toast_bytes" int8, "before_compression_total_bytes" int8, "after_compression_table_bytes" int8, "after_compression_index_bytes" int8, "after_compression_toast_bytes" int8, "after_compression_total_bytes" int8, "node_name" name) AS $BODY$SELECT * FROM public.hypertable_compression_stats($1)$BODY$
  LANGUAGE sql STABLE STRICT
  COST 100
  ROWS 1000
  SET "search_path"="pg_catalog, pg_temp";
ALTER FUNCTION "public"."hypertable_columnstore_stats"("hypertable" regclass) OWNER TO "postgres";

-- ----------------------------
-- Function structure for hypertable_compression_stats
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."hypertable_compression_stats"("hypertable" regclass);
CREATE OR REPLACE FUNCTION "public"."hypertable_compression_stats"("hypertable" regclass)
  RETURNS TABLE("total_chunks" int8, "number_compressed_chunks" int8, "before_compression_table_bytes" int8, "before_compression_index_bytes" int8, "before_compression_toast_bytes" int8, "before_compression_total_bytes" int8, "after_compression_table_bytes" int8, "after_compression_index_bytes" int8, "after_compression_toast_bytes" int8, "after_compression_total_bytes" int8, "node_name" name) AS $BODY$
	SELECT
        count(*)::bigint AS total_chunks,
        (count(*) FILTER (WHERE ch.compression_status = 'Compressed'))::bigint AS number_compressed_chunks,
        sum(ch.before_compression_table_bytes)::bigint AS before_compression_table_bytes,
        sum(ch.before_compression_index_bytes)::bigint AS before_compression_index_bytes,
        sum(ch.before_compression_toast_bytes)::bigint AS before_compression_toast_bytes,
        sum(ch.before_compression_total_bytes)::bigint AS before_compression_total_bytes,
        sum(ch.after_compression_table_bytes)::bigint AS after_compression_table_bytes,
        sum(ch.after_compression_index_bytes)::bigint AS after_compression_index_bytes,
        sum(ch.after_compression_toast_bytes)::bigint AS after_compression_toast_bytes,
        sum(ch.after_compression_total_bytes)::bigint AS after_compression_total_bytes,
        ch.node_name
    FROM
	    public.chunk_compression_stats(hypertable) ch
    GROUP BY
        ch.node_name;
$BODY$
  LANGUAGE sql STABLE STRICT
  COST 100
  ROWS 1000
  SET "search_path"="pg_catalog, pg_temp";
ALTER FUNCTION "public"."hypertable_compression_stats"("hypertable" regclass) OWNER TO "postgres";

-- ----------------------------
-- Function structure for hypertable_detailed_size
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."hypertable_detailed_size"("hypertable" regclass);
CREATE OR REPLACE FUNCTION "public"."hypertable_detailed_size"("hypertable" regclass)
  RETURNS TABLE("table_bytes" int8, "index_bytes" int8, "toast_bytes" int8, "total_bytes" int8, "node_name" name) AS $BODY$
DECLARE
        table_name       NAME = NULL;
        schema_name      NAME = NULL;
BEGIN
        SELECT relname, nspname
        INTO table_name, schema_name
        FROM pg_class c
        INNER JOIN pg_namespace n ON (n.OID = c.relnamespace)
        INNER JOIN _timescaledb_catalog.hypertable ht ON (ht.schema_name = n.nspname AND ht.table_name = c.relname)
        WHERE c.OID = hypertable;

        IF table_name IS NULL THEN
                SELECT h.schema_name, h.table_name
                INTO schema_name, table_name
                FROM pg_class c
                INNER JOIN pg_namespace n ON (n.OID = c.relnamespace)
                INNER JOIN _timescaledb_catalog.continuous_agg a ON (a.user_view_schema = n.nspname AND a.user_view_name = c.relname)
                INNER JOIN _timescaledb_catalog.hypertable h ON h.id = a.mat_hypertable_id
                WHERE c.OID = hypertable;

	        IF table_name IS NULL THEN
                        RETURN;
                END IF;
        END IF;

			RETURN QUERY
			SELECT *, NULL::name
			FROM _timescaledb_functions.hypertable_local_size(schema_name, table_name);
END;
$BODY$
  LANGUAGE plpgsql VOLATILE STRICT
  COST 100
  ROWS 1000
  SET "search_path"="pg_catalog, pg_temp";
ALTER FUNCTION "public"."hypertable_detailed_size"("hypertable" regclass) OWNER TO "postgres";

-- ----------------------------
-- Function structure for hypertable_index_size
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."hypertable_index_size"("index_name" regclass);
CREATE OR REPLACE FUNCTION "public"."hypertable_index_size"("index_name" regclass)
  RETURNS "pg_catalog"."int8" AS $BODY$
  SELECT
  	pg_relation_size(ht_i.indexrelid) + COALESCE(sum(pg_relation_size(ch_i.indexrelid)), 0)
  FROM pg_index ht_i
  LEFT JOIN pg_inherits ch on ch.inhparent = ht_i.indrelid
  LEFT JOIN pg_index ch_i on ch_i.indrelid = ch.inhrelid and _timescaledb_functions.index_matches(ht_i.indexrelid, ch_i.indexrelid)
  WHERE ht_i.indexrelid = index_name
  GROUP BY ht_i.indexrelid;
$BODY$
  LANGUAGE sql VOLATILE STRICT
  COST 100
  SET "search_path"="pg_catalog, pg_temp";
ALTER FUNCTION "public"."hypertable_index_size"("index_name" regclass) OWNER TO "postgres";

-- ----------------------------
-- Function structure for hypertable_size
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."hypertable_size"("hypertable" regclass);
CREATE OR REPLACE FUNCTION "public"."hypertable_size"("hypertable" regclass)
  RETURNS "pg_catalog"."int8" AS $BODY$
   SELECT total_bytes::bigint FROM public.hypertable_detailed_size(hypertable);
$BODY$
  LANGUAGE sql VOLATILE STRICT
  COST 100
  SET "search_path"="pg_catalog, pg_temp";
ALTER FUNCTION "public"."hypertable_size"("hypertable" regclass) OWNER TO "postgres";

-- ----------------------------
-- Function structure for interpolate
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."interpolate"("value" float4, "prev" record, "next" record);
CREATE OR REPLACE FUNCTION "public"."interpolate"("value" float4, "prev" record=NULL::record, "next" record=NULL::record)
  RETURNS "pg_catalog"."float4" AS '$libdir/timescaledb-2.25.2', 'ts_gapfill_marker'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."interpolate"("value" float4, "prev" record, "next" record) OWNER TO "postgres";

-- ----------------------------
-- Function structure for interpolate
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."interpolate"("value" float8, "prev" record, "next" record);
CREATE OR REPLACE FUNCTION "public"."interpolate"("value" float8, "prev" record=NULL::record, "next" record=NULL::record)
  RETURNS "pg_catalog"."float8" AS '$libdir/timescaledb-2.25.2', 'ts_gapfill_marker'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."interpolate"("value" float8, "prev" record, "next" record) OWNER TO "postgres";

-- ----------------------------
-- Function structure for interpolate
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."interpolate"("value" int8, "prev" record, "next" record);
CREATE OR REPLACE FUNCTION "public"."interpolate"("value" int8, "prev" record=NULL::record, "next" record=NULL::record)
  RETURNS "pg_catalog"."int8" AS '$libdir/timescaledb-2.25.2', 'ts_gapfill_marker'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."interpolate"("value" int8, "prev" record, "next" record) OWNER TO "postgres";

-- ----------------------------
-- Function structure for interpolate
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."interpolate"("value" int4, "prev" record, "next" record);
CREATE OR REPLACE FUNCTION "public"."interpolate"("value" int4, "prev" record=NULL::record, "next" record=NULL::record)
  RETURNS "pg_catalog"."int4" AS '$libdir/timescaledb-2.25.2', 'ts_gapfill_marker'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."interpolate"("value" int4, "prev" record, "next" record) OWNER TO "postgres";

-- ----------------------------
-- Function structure for interpolate
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."interpolate"("value" int2, "prev" record, "next" record);
CREATE OR REPLACE FUNCTION "public"."interpolate"("value" int2, "prev" record=NULL::record, "next" record=NULL::record)
  RETURNS "pg_catalog"."int2" AS '$libdir/timescaledb-2.25.2', 'ts_gapfill_marker'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."interpolate"("value" int2, "prev" record, "next" record) OWNER TO "postgres";

-- ----------------------------
-- Function structure for locf
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."locf"("value" anyelement, "prev" anyelement, "treat_null_as_missing" bool);
CREATE OR REPLACE FUNCTION "public"."locf"("value" anyelement, "prev" anyelement=NULL::unknown, "treat_null_as_missing" bool=false)
  RETURNS "pg_catalog"."anyelement" AS '$libdir/timescaledb-2.25.2', 'ts_gapfill_marker'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."locf"("value" anyelement, "prev" anyelement, "treat_null_as_missing" bool) OWNER TO "postgres";

-- ----------------------------
-- Procedure structure for merge_chunks
-- ----------------------------
DROP PROCEDURE IF EXISTS "public"."merge_chunks"("chunk1" regclass, "chunk2" regclass, "concurrently" bool);
CREATE OR REPLACE PROCEDURE "public"."merge_chunks"("chunk1" regclass, "chunk2" regclass, "concurrently" bool=false)
 AS '$libdir/timescaledb-2.25.2', 'ts_merge_two_chunks'
  LANGUAGE c;
ALTER PROCEDURE "public"."merge_chunks"("chunk1" regclass, "chunk2" regclass, "concurrently" bool) OWNER TO "postgres";

-- ----------------------------
-- Procedure structure for merge_chunks
-- ----------------------------
DROP PROCEDURE IF EXISTS "public"."merge_chunks"("chunks" _regclass);
CREATE OR REPLACE PROCEDURE "public"."merge_chunks"("chunks" _regclass)
 AS '$libdir/timescaledb-2.25.2', 'ts_merge_chunks'
  LANGUAGE c;
ALTER PROCEDURE "public"."merge_chunks"("chunks" _regclass) OWNER TO "postgres";

-- ----------------------------
-- Procedure structure for merge_chunks_concurrently
-- ----------------------------
DROP PROCEDURE IF EXISTS "public"."merge_chunks_concurrently"("chunks" _regclass);
CREATE OR REPLACE PROCEDURE "public"."merge_chunks_concurrently"("chunks" _regclass)
 AS '$libdir/timescaledb-2.25.2', 'ts_merge_chunks_concurrently'
  LANGUAGE c;
ALTER PROCEDURE "public"."merge_chunks_concurrently"("chunks" _regclass) OWNER TO "postgres";

-- ----------------------------
-- Function structure for move_chunk
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."move_chunk"("chunk" regclass, "destination_tablespace" name, "index_destination_tablespace" name, "reorder_index" regclass, "verbose" bool);
CREATE OR REPLACE FUNCTION "public"."move_chunk"("chunk" regclass, "destination_tablespace" name, "index_destination_tablespace" name=NULL::name, "reorder_index" regclass=NULL::regclass, "verbose" bool=false)
  RETURNS "pg_catalog"."void" AS '$libdir/timescaledb-2.25.2', 'ts_move_chunk'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."move_chunk"("chunk" regclass, "destination_tablespace" name, "index_destination_tablespace" name, "reorder_index" regclass, "verbose" bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for pg_stat_statements
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."pg_stat_statements"("showtext" bool, OUT "userid" oid, OUT "dbid" oid, OUT "toplevel" bool, OUT "queryid" int8, OUT "query" text, OUT "plans" int8, OUT "total_plan_time" float8, OUT "min_plan_time" float8, OUT "max_plan_time" float8, OUT "mean_plan_time" float8, OUT "stddev_plan_time" float8, OUT "calls" int8, OUT "total_exec_time" float8, OUT "min_exec_time" float8, OUT "max_exec_time" float8, OUT "mean_exec_time" float8, OUT "stddev_exec_time" float8, OUT "rows" int8, OUT "shared_blks_hit" int8, OUT "shared_blks_read" int8, OUT "shared_blks_dirtied" int8, OUT "shared_blks_written" int8, OUT "local_blks_hit" int8, OUT "local_blks_read" int8, OUT "local_blks_dirtied" int8, OUT "local_blks_written" int8, OUT "temp_blks_read" int8, OUT "temp_blks_written" int8, OUT "blk_read_time" float8, OUT "blk_write_time" float8, OUT "temp_blk_read_time" float8, OUT "temp_blk_write_time" float8, OUT "wal_records" int8, OUT "wal_fpi" int8, OUT "wal_bytes" numeric, OUT "jit_functions" int8, OUT "jit_generation_time" float8, OUT "jit_inlining_count" int8, OUT "jit_inlining_time" float8, OUT "jit_optimization_count" int8, OUT "jit_optimization_time" float8, OUT "jit_emission_count" int8, OUT "jit_emission_time" float8);
CREATE OR REPLACE FUNCTION "public"."pg_stat_statements"(IN "showtext" bool, OUT "userid" oid, OUT "dbid" oid, OUT "toplevel" bool, OUT "queryid" int8, OUT "query" text, OUT "plans" int8, OUT "total_plan_time" float8, OUT "min_plan_time" float8, OUT "max_plan_time" float8, OUT "mean_plan_time" float8, OUT "stddev_plan_time" float8, OUT "calls" int8, OUT "total_exec_time" float8, OUT "min_exec_time" float8, OUT "max_exec_time" float8, OUT "mean_exec_time" float8, OUT "stddev_exec_time" float8, OUT "rows" int8, OUT "shared_blks_hit" int8, OUT "shared_blks_read" int8, OUT "shared_blks_dirtied" int8, OUT "shared_blks_written" int8, OUT "local_blks_hit" int8, OUT "local_blks_read" int8, OUT "local_blks_dirtied" int8, OUT "local_blks_written" int8, OUT "temp_blks_read" int8, OUT "temp_blks_written" int8, OUT "blk_read_time" float8, OUT "blk_write_time" float8, OUT "temp_blk_read_time" float8, OUT "temp_blk_write_time" float8, OUT "wal_records" int8, OUT "wal_fpi" int8, OUT "wal_bytes" numeric, OUT "jit_functions" int8, OUT "jit_generation_time" float8, OUT "jit_inlining_count" int8, OUT "jit_inlining_time" float8, OUT "jit_optimization_count" int8, OUT "jit_optimization_time" float8, OUT "jit_emission_count" int8, OUT "jit_emission_time" float8)
  RETURNS SETOF "pg_catalog"."record" AS '$libdir/pg_stat_statements', 'pg_stat_statements_1_10'
  LANGUAGE c VOLATILE STRICT
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."pg_stat_statements"("showtext" bool, OUT "userid" oid, OUT "dbid" oid, OUT "toplevel" bool, OUT "queryid" int8, OUT "query" text, OUT "plans" int8, OUT "total_plan_time" float8, OUT "min_plan_time" float8, OUT "max_plan_time" float8, OUT "mean_plan_time" float8, OUT "stddev_plan_time" float8, OUT "calls" int8, OUT "total_exec_time" float8, OUT "min_exec_time" float8, OUT "max_exec_time" float8, OUT "mean_exec_time" float8, OUT "stddev_exec_time" float8, OUT "rows" int8, OUT "shared_blks_hit" int8, OUT "shared_blks_read" int8, OUT "shared_blks_dirtied" int8, OUT "shared_blks_written" int8, OUT "local_blks_hit" int8, OUT "local_blks_read" int8, OUT "local_blks_dirtied" int8, OUT "local_blks_written" int8, OUT "temp_blks_read" int8, OUT "temp_blks_written" int8, OUT "blk_read_time" float8, OUT "blk_write_time" float8, OUT "temp_blk_read_time" float8, OUT "temp_blk_write_time" float8, OUT "wal_records" int8, OUT "wal_fpi" int8, OUT "wal_bytes" numeric, OUT "jit_functions" int8, OUT "jit_generation_time" float8, OUT "jit_inlining_count" int8, OUT "jit_inlining_time" float8, OUT "jit_optimization_count" int8, OUT "jit_optimization_time" float8, OUT "jit_emission_count" int8, OUT "jit_emission_time" float8) OWNER TO "postgres";

-- ----------------------------
-- Function structure for pg_stat_statements_info
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."pg_stat_statements_info"(OUT "dealloc" int8, OUT "stats_reset" timestamptz);
CREATE OR REPLACE FUNCTION "public"."pg_stat_statements_info"(OUT "dealloc" int8, OUT "stats_reset" timestamptz)
  RETURNS "pg_catalog"."record" AS '$libdir/pg_stat_statements', 'pg_stat_statements_info'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."pg_stat_statements_info"(OUT "dealloc" int8, OUT "stats_reset" timestamptz) OWNER TO "postgres";

-- ----------------------------
-- Function structure for pg_stat_statements_reset
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."pg_stat_statements_reset"("userid" oid, "dbid" oid, "queryid" int8);
CREATE OR REPLACE FUNCTION "public"."pg_stat_statements_reset"("userid" oid=0, "dbid" oid=0, "queryid" int8=0)
  RETURNS "pg_catalog"."void" AS '$libdir/pg_stat_statements', 'pg_stat_statements_reset_1_7'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."pg_stat_statements_reset"("userid" oid, "dbid" oid, "queryid" int8) OWNER TO "postgres";

-- ----------------------------
-- Procedure structure for recompress_chunk
-- ----------------------------
DROP PROCEDURE IF EXISTS "public"."recompress_chunk"("chunk" regclass, "if_not_compressed" bool);
CREATE OR REPLACE PROCEDURE "public"."recompress_chunk"("chunk" regclass, "if_not_compressed" bool=true)
 AS $BODY$
BEGIN
  IF current_setting('timescaledb.enable_deprecation_warnings', true)::bool THEN
    RAISE WARNING 'procedure public.recompress_chunk(regclass,boolean) is deprecated and the functionality is now included in public.compress_chunk. this compatibility function will be removed in a future version.';
  END IF;
  PERFORM public.compress_chunk(chunk, if_not_compressed);
END$BODY$
  LANGUAGE plpgsql
  SET "search_path"="pg_catalog, pg_temp";
ALTER PROCEDURE "public"."recompress_chunk"("chunk" regclass, "if_not_compressed" bool) OWNER TO "postgres";

-- ----------------------------
-- Procedure structure for refresh_continuous_aggregate
-- ----------------------------
DROP PROCEDURE IF EXISTS "public"."refresh_continuous_aggregate"("continuous_aggregate" regclass, "window_start" any, "window_end" any, "force" bool, "options" jsonb);
CREATE OR REPLACE PROCEDURE "public"."refresh_continuous_aggregate"("continuous_aggregate" regclass, "window_start" any, "window_end" any, "force" bool=false, "options" jsonb=NULL::jsonb)
 AS '$libdir/timescaledb-2.25.2', 'ts_continuous_agg_refresh'
  LANGUAGE c;
ALTER PROCEDURE "public"."refresh_continuous_aggregate"("continuous_aggregate" regclass, "window_start" any, "window_end" any, "force" bool, "options" jsonb) OWNER TO "postgres";

-- ----------------------------
-- Procedure structure for remove_columnstore_policy
-- ----------------------------
DROP PROCEDURE IF EXISTS "public"."remove_columnstore_policy"("hypertable" regclass, "if_exists" bool);
CREATE OR REPLACE PROCEDURE "public"."remove_columnstore_policy"("hypertable" regclass, "if_exists" bool=false)
 AS '$libdir/timescaledb-2.25.2', 'ts_policy_compression_remove'
  LANGUAGE c;
ALTER PROCEDURE "public"."remove_columnstore_policy"("hypertable" regclass, "if_exists" bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for remove_compression_policy
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."remove_compression_policy"("hypertable" regclass, "if_exists" bool);
CREATE OR REPLACE FUNCTION "public"."remove_compression_policy"("hypertable" regclass, "if_exists" bool=false)
  RETURNS "pg_catalog"."bool" AS '$libdir/timescaledb-2.25.2', 'ts_policy_compression_remove'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."remove_compression_policy"("hypertable" regclass, "if_exists" bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for remove_continuous_aggregate_policy
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."remove_continuous_aggregate_policy"("continuous_aggregate" regclass, "if_not_exists" bool, "if_exists" bool);
CREATE OR REPLACE FUNCTION "public"."remove_continuous_aggregate_policy"("continuous_aggregate" regclass, "if_not_exists" bool=false, "if_exists" bool=NULL::boolean)
  RETURNS "pg_catalog"."void" AS '$libdir/timescaledb-2.25.2', 'ts_policy_refresh_cagg_remove'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."remove_continuous_aggregate_policy"("continuous_aggregate" regclass, "if_not_exists" bool, "if_exists" bool) OWNER TO "postgres";

-- ----------------------------
-- Procedure structure for remove_process_hypertable_invalidations_policy
-- ----------------------------
DROP PROCEDURE IF EXISTS "public"."remove_process_hypertable_invalidations_policy"("hypertable" regclass, "if_exists" bool);
CREATE OR REPLACE PROCEDURE "public"."remove_process_hypertable_invalidations_policy"("hypertable" regclass, "if_exists" bool=false)
 AS '$libdir/timescaledb-2.25.2', 'ts_policy_process_hyper_inval_remove'
  LANGUAGE c;
ALTER PROCEDURE "public"."remove_process_hypertable_invalidations_policy"("hypertable" regclass, "if_exists" bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for remove_reorder_policy
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."remove_reorder_policy"("hypertable" regclass, "if_exists" bool);
CREATE OR REPLACE FUNCTION "public"."remove_reorder_policy"("hypertable" regclass, "if_exists" bool=false)
  RETURNS "pg_catalog"."void" AS '$libdir/timescaledb-2.25.2', 'ts_policy_reorder_remove'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."remove_reorder_policy"("hypertable" regclass, "if_exists" bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for remove_retention_policy
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."remove_retention_policy"("relation" regclass, "if_exists" bool);
CREATE OR REPLACE FUNCTION "public"."remove_retention_policy"("relation" regclass, "if_exists" bool=false)
  RETURNS "pg_catalog"."void" AS '$libdir/timescaledb-2.25.2', 'ts_policy_retention_remove'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."remove_retention_policy"("relation" regclass, "if_exists" bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for reorder_chunk
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."reorder_chunk"("chunk" regclass, "index" regclass, "verbose" bool);
CREATE OR REPLACE FUNCTION "public"."reorder_chunk"("chunk" regclass, "index" regclass=NULL::regclass, "verbose" bool=false)
  RETURNS "pg_catalog"."void" AS '$libdir/timescaledb-2.25.2', 'ts_reorder_chunk'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."reorder_chunk"("chunk" regclass, "index" regclass, "verbose" bool) OWNER TO "postgres";

-- ----------------------------
-- Procedure structure for run_job
-- ----------------------------
DROP PROCEDURE IF EXISTS "public"."run_job"("job_id" int4);
CREATE OR REPLACE PROCEDURE "public"."run_job"("job_id" int4)
 AS '$libdir/timescaledb-2.25.2', 'ts_job_run'
  LANGUAGE c;
ALTER PROCEDURE "public"."run_job"("job_id" int4) OWNER TO "postgres";

-- ----------------------------
-- Function structure for set_adaptive_chunking
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."set_adaptive_chunking"("hypertable" regclass, "chunk_target_size" text, INOUT "chunk_sizing_func" regproc, OUT "chunk_target_size" int8);
CREATE OR REPLACE FUNCTION "public"."set_adaptive_chunking"(IN "hypertable" regclass, IN "chunk_target_size" text, INOUT "chunk_sizing_func" regproc='_timescaledb_functions.calculate_chunk_interval'::regproc, OUT "chunk_target_size" int8)
  RETURNS "pg_catalog"."record" AS '$libdir/timescaledb-2.25.2', 'ts_chunk_adaptive_set'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."set_adaptive_chunking"("hypertable" regclass, "chunk_target_size" text, INOUT "chunk_sizing_func" regproc, OUT "chunk_target_size" int8) OWNER TO "postgres";

-- ----------------------------
-- Function structure for set_chunk_time_interval
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."set_chunk_time_interval"("hypertable" regclass, "chunk_time_interval" anyelement, "dimension_name" name);
CREATE OR REPLACE FUNCTION "public"."set_chunk_time_interval"("hypertable" regclass, "chunk_time_interval" anyelement, "dimension_name" name=NULL::name)
  RETURNS "pg_catalog"."void" AS '$libdir/timescaledb-2.25.2', 'ts_dimension_set_interval'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."set_chunk_time_interval"("hypertable" regclass, "chunk_time_interval" anyelement, "dimension_name" name) OWNER TO "postgres";

-- ----------------------------
-- Function structure for set_integer_now_func
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."set_integer_now_func"("hypertable" regclass, "integer_now_func" regproc, "replace_if_exists" bool);
CREATE OR REPLACE FUNCTION "public"."set_integer_now_func"("hypertable" regclass, "integer_now_func" regproc, "replace_if_exists" bool=false)
  RETURNS "pg_catalog"."void" AS '$libdir/timescaledb-2.25.2', 'ts_hypertable_set_integer_now_func'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."set_integer_now_func"("hypertable" regclass, "integer_now_func" regproc, "replace_if_exists" bool) OWNER TO "postgres";

-- ----------------------------
-- Function structure for set_number_partitions
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."set_number_partitions"("hypertable" regclass, "number_partitions" int4, "dimension_name" name);
CREATE OR REPLACE FUNCTION "public"."set_number_partitions"("hypertable" regclass, "number_partitions" int4, "dimension_name" name=NULL::name)
  RETURNS "pg_catalog"."void" AS '$libdir/timescaledb-2.25.2', 'ts_dimension_set_num_slices'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."set_number_partitions"("hypertable" regclass, "number_partitions" int4, "dimension_name" name) OWNER TO "postgres";

-- ----------------------------
-- Function structure for set_partitioning_interval
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."set_partitioning_interval"("hypertable" regclass, "partition_interval" anyelement, "dimension_name" name);
CREATE OR REPLACE FUNCTION "public"."set_partitioning_interval"("hypertable" regclass, "partition_interval" anyelement, "dimension_name" name=NULL::name)
  RETURNS "pg_catalog"."void" AS '$libdir/timescaledb-2.25.2', 'ts_dimension_set_interval'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."set_partitioning_interval"("hypertable" regclass, "partition_interval" anyelement, "dimension_name" name) OWNER TO "postgres";

-- ----------------------------
-- Function structure for show_chunks
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."show_chunks"("relation" regclass, "older_than" any, "newer_than" any, "created_before" any, "created_after" any);
CREATE OR REPLACE FUNCTION "public"."show_chunks"("relation" regclass, "older_than" any=NULL::unknown, "newer_than" any=NULL::unknown, "created_before" any=NULL::unknown, "created_after" any=NULL::unknown)
  RETURNS SETOF "pg_catalog"."regclass" AS '$libdir/timescaledb-2.25.2', 'ts_chunk_show_chunks'
  LANGUAGE c STABLE
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."show_chunks"("relation" regclass, "older_than" any, "newer_than" any, "created_before" any, "created_after" any) OWNER TO "postgres";

-- ----------------------------
-- Function structure for show_tablespaces
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."show_tablespaces"("hypertable" regclass);
CREATE OR REPLACE FUNCTION "public"."show_tablespaces"("hypertable" regclass)
  RETURNS SETOF "pg_catalog"."name" AS '$libdir/timescaledb-2.25.2', 'ts_tablespace_show'
  LANGUAGE c VOLATILE STRICT
  COST 1
  ROWS 1000;
ALTER FUNCTION "public"."show_tablespaces"("hypertable" regclass) OWNER TO "postgres";

-- ----------------------------
-- Procedure structure for split_chunk
-- ----------------------------
DROP PROCEDURE IF EXISTS "public"."split_chunk"("chunk" regclass, "split_at" any);
CREATE OR REPLACE PROCEDURE "public"."split_chunk"("chunk" regclass, "split_at" any=NULL::unknown)
 AS '$libdir/timescaledb-2.25.2', 'ts_split_chunk'
  LANGUAGE c;
ALTER PROCEDURE "public"."split_chunk"("chunk" regclass, "split_at" any) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket"("bucket_width" interval, "ts" date, "origin" date);
CREATE OR REPLACE FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" date, "origin" date)
  RETURNS "pg_catalog"."date" AS '$libdir/timescaledb-2.25.2', 'ts_date_bucket'
  LANGUAGE c IMMUTABLE STRICT
  COST 1;
ALTER FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" date, "origin" date) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket"("bucket_width" interval, "ts" timestamptz, "origin" timestamptz);
CREATE OR REPLACE FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" timestamptz, "origin" timestamptz)
  RETURNS "pg_catalog"."timestamptz" AS '$libdir/timescaledb-2.25.2', 'ts_timestamptz_bucket'
  LANGUAGE c IMMUTABLE STRICT
  COST 1;
ALTER FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" timestamptz, "origin" timestamptz) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket"("bucket_width" interval, "ts" timestamp, "origin" timestamp);
CREATE OR REPLACE FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" timestamp, "origin" timestamp)
  RETURNS "pg_catalog"."timestamp" AS '$libdir/timescaledb-2.25.2', 'ts_timestamp_bucket'
  LANGUAGE c IMMUTABLE STRICT
  COST 1;
ALTER FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" timestamp, "origin" timestamp) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket"("bucket_width" int8, "ts" int8, "offset" int8);
CREATE OR REPLACE FUNCTION "public"."time_bucket"("bucket_width" int8, "ts" int8, "offset" int8)
  RETURNS "pg_catalog"."int8" AS '$libdir/timescaledb-2.25.2', 'ts_int64_bucket'
  LANGUAGE c IMMUTABLE STRICT
  COST 1;
ALTER FUNCTION "public"."time_bucket"("bucket_width" int8, "ts" int8, "offset" int8) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket"("bucket_width" int4, "ts" int4, "offset" int4);
CREATE OR REPLACE FUNCTION "public"."time_bucket"("bucket_width" int4, "ts" int4, "offset" int4)
  RETURNS "pg_catalog"."int4" AS '$libdir/timescaledb-2.25.2', 'ts_int32_bucket'
  LANGUAGE c IMMUTABLE STRICT
  COST 1;
ALTER FUNCTION "public"."time_bucket"("bucket_width" int4, "ts" int4, "offset" int4) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket"("bucket_width" int2, "ts" int2, "offset" int2);
CREATE OR REPLACE FUNCTION "public"."time_bucket"("bucket_width" int2, "ts" int2, "offset" int2)
  RETURNS "pg_catalog"."int2" AS '$libdir/timescaledb-2.25.2', 'ts_int16_bucket'
  LANGUAGE c IMMUTABLE STRICT
  COST 1;
ALTER FUNCTION "public"."time_bucket"("bucket_width" int2, "ts" int2, "offset" int2) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket"("bucket_width" int8, "ts" int8);
CREATE OR REPLACE FUNCTION "public"."time_bucket"("bucket_width" int8, "ts" int8)
  RETURNS "pg_catalog"."int8" AS '$libdir/timescaledb-2.25.2', 'ts_int64_bucket'
  LANGUAGE c IMMUTABLE STRICT
  COST 1;
ALTER FUNCTION "public"."time_bucket"("bucket_width" int8, "ts" int8) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket"("bucket_width" int4, "ts" int4);
CREATE OR REPLACE FUNCTION "public"."time_bucket"("bucket_width" int4, "ts" int4)
  RETURNS "pg_catalog"."int4" AS '$libdir/timescaledb-2.25.2', 'ts_int32_bucket'
  LANGUAGE c IMMUTABLE STRICT
  COST 1;
ALTER FUNCTION "public"."time_bucket"("bucket_width" int4, "ts" int4) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket"("bucket_width" int2, "ts" int2);
CREATE OR REPLACE FUNCTION "public"."time_bucket"("bucket_width" int2, "ts" int2)
  RETURNS "pg_catalog"."int2" AS '$libdir/timescaledb-2.25.2', 'ts_int16_bucket'
  LANGUAGE c IMMUTABLE STRICT
  COST 1;
ALTER FUNCTION "public"."time_bucket"("bucket_width" int2, "ts" int2) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket"("bucket_width" interval, "ts" uuid, "timezone" text, "origin" timestamptz, "offset" interval);
CREATE OR REPLACE FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" uuid, "timezone" text, "origin" timestamptz=NULL::timestamp with time zone, "offset" interval=NULL::interval)
  RETURNS "pg_catalog"."timestamptz" AS '$libdir/timescaledb-2.25.2', 'ts_uuid_timezone_bucket'
  LANGUAGE c IMMUTABLE
  COST 1;
ALTER FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" uuid, "timezone" text, "origin" timestamptz, "offset" interval) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket"("bucket_width" interval, "ts" timestamptz, "timezone" text, "origin" timestamptz, "offset" interval);
CREATE OR REPLACE FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" timestamptz, "timezone" text, "origin" timestamptz=NULL::timestamp with time zone, "offset" interval=NULL::interval)
  RETURNS "pg_catalog"."timestamptz" AS '$libdir/timescaledb-2.25.2', 'ts_timestamptz_timezone_bucket'
  LANGUAGE c IMMUTABLE
  COST 1;
ALTER FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" timestamptz, "timezone" text, "origin" timestamptz, "offset" interval) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket"("bucket_width" interval, "ts" uuid, "offset" interval);
CREATE OR REPLACE FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" uuid, "offset" interval)
  RETURNS "pg_catalog"."timestamptz" AS '$libdir/timescaledb-2.25.2', 'ts_uuid_offset_bucket'
  LANGUAGE c IMMUTABLE STRICT
  COST 1;
ALTER FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" uuid, "offset" interval) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket"("bucket_width" interval, "ts" date, "offset" interval);
CREATE OR REPLACE FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" date, "offset" interval)
  RETURNS "pg_catalog"."date" AS '$libdir/timescaledb-2.25.2', 'ts_date_offset_bucket'
  LANGUAGE c IMMUTABLE STRICT
  COST 1;
ALTER FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" date, "offset" interval) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket"("bucket_width" interval, "ts" timestamptz, "offset" interval);
CREATE OR REPLACE FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" timestamptz, "offset" interval)
  RETURNS "pg_catalog"."timestamptz" AS '$libdir/timescaledb-2.25.2', 'ts_timestamptz_offset_bucket'
  LANGUAGE c IMMUTABLE STRICT
  COST 1;
ALTER FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" timestamptz, "offset" interval) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket"("bucket_width" interval, "ts" timestamp, "offset" interval);
CREATE OR REPLACE FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" timestamp, "offset" interval)
  RETURNS "pg_catalog"."timestamp" AS '$libdir/timescaledb-2.25.2', 'ts_timestamp_offset_bucket'
  LANGUAGE c IMMUTABLE STRICT
  COST 1;
ALTER FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" timestamp, "offset" interval) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket"("bucket_width" interval, "ts" uuid);
CREATE OR REPLACE FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" uuid)
  RETURNS "pg_catalog"."timestamptz" AS '$libdir/timescaledb-2.25.2', 'ts_uuid_bucket'
  LANGUAGE c IMMUTABLE STRICT
  COST 1;
ALTER FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" uuid) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket"("bucket_width" interval, "ts" date);
CREATE OR REPLACE FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" date)
  RETURNS "pg_catalog"."date" AS '$libdir/timescaledb-2.25.2', 'ts_date_bucket'
  LANGUAGE c IMMUTABLE STRICT
  COST 1;
ALTER FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" date) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket"("bucket_width" interval, "ts" timestamptz);
CREATE OR REPLACE FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" timestamptz)
  RETURNS "pg_catalog"."timestamptz" AS '$libdir/timescaledb-2.25.2', 'ts_timestamptz_bucket'
  LANGUAGE c IMMUTABLE STRICT
  COST 1;
ALTER FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" timestamptz) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket"("bucket_width" interval, "ts" timestamp);
CREATE OR REPLACE FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" timestamp)
  RETURNS "pg_catalog"."timestamp" AS '$libdir/timescaledb-2.25.2', 'ts_timestamp_bucket'
  LANGUAGE c IMMUTABLE STRICT
  COST 1;
ALTER FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" timestamp) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket"("bucket_width" interval, "ts" uuid, "origin" timestamptz);
CREATE OR REPLACE FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" uuid, "origin" timestamptz)
  RETURNS "pg_catalog"."timestamptz" AS '$libdir/timescaledb-2.25.2', 'ts_uuid_bucket'
  LANGUAGE c IMMUTABLE STRICT
  COST 1;
ALTER FUNCTION "public"."time_bucket"("bucket_width" interval, "ts" uuid, "origin" timestamptz) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket_gapfill
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket_gapfill"("bucket_width" int8, "ts" int8, "start" int8, "finish" int8);
CREATE OR REPLACE FUNCTION "public"."time_bucket_gapfill"("bucket_width" int8, "ts" int8, "start" int8=NULL::bigint, "finish" int8=NULL::bigint)
  RETURNS "pg_catalog"."int8" AS '$libdir/timescaledb-2.25.2', 'ts_gapfill_int64_bucket'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."time_bucket_gapfill"("bucket_width" int8, "ts" int8, "start" int8, "finish" int8) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket_gapfill
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket_gapfill"("bucket_width" int4, "ts" int4, "start" int4, "finish" int4);
CREATE OR REPLACE FUNCTION "public"."time_bucket_gapfill"("bucket_width" int4, "ts" int4, "start" int4=NULL::integer, "finish" int4=NULL::integer)
  RETURNS "pg_catalog"."int4" AS '$libdir/timescaledb-2.25.2', 'ts_gapfill_int32_bucket'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."time_bucket_gapfill"("bucket_width" int4, "ts" int4, "start" int4, "finish" int4) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket_gapfill
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket_gapfill"("bucket_width" int2, "ts" int2, "start" int2, "finish" int2);
CREATE OR REPLACE FUNCTION "public"."time_bucket_gapfill"("bucket_width" int2, "ts" int2, "start" int2=NULL::smallint, "finish" int2=NULL::smallint)
  RETURNS "pg_catalog"."int2" AS '$libdir/timescaledb-2.25.2', 'ts_gapfill_int16_bucket'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."time_bucket_gapfill"("bucket_width" int2, "ts" int2, "start" int2, "finish" int2) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket_gapfill
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket_gapfill"("bucket_width" interval, "ts" date, "start" date, "finish" date);
CREATE OR REPLACE FUNCTION "public"."time_bucket_gapfill"("bucket_width" interval, "ts" date, "start" date=NULL::date, "finish" date=NULL::date)
  RETURNS "pg_catalog"."date" AS '$libdir/timescaledb-2.25.2', 'ts_gapfill_date_bucket'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."time_bucket_gapfill"("bucket_width" interval, "ts" date, "start" date, "finish" date) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket_gapfill
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket_gapfill"("bucket_width" interval, "ts" timestamptz, "timezone" text, "start" timestamptz, "finish" timestamptz);
CREATE OR REPLACE FUNCTION "public"."time_bucket_gapfill"("bucket_width" interval, "ts" timestamptz, "timezone" text, "start" timestamptz=NULL::timestamp with time zone, "finish" timestamptz=NULL::timestamp with time zone)
  RETURNS "pg_catalog"."timestamptz" AS '$libdir/timescaledb-2.25.2', 'ts_gapfill_timestamptz_timezone_bucket'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."time_bucket_gapfill"("bucket_width" interval, "ts" timestamptz, "timezone" text, "start" timestamptz, "finish" timestamptz) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket_gapfill
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket_gapfill"("bucket_width" interval, "ts" timestamptz, "start" timestamptz, "finish" timestamptz);
CREATE OR REPLACE FUNCTION "public"."time_bucket_gapfill"("bucket_width" interval, "ts" timestamptz, "start" timestamptz=NULL::timestamp with time zone, "finish" timestamptz=NULL::timestamp with time zone)
  RETURNS "pg_catalog"."timestamptz" AS '$libdir/timescaledb-2.25.2', 'ts_gapfill_timestamptz_bucket'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."time_bucket_gapfill"("bucket_width" interval, "ts" timestamptz, "start" timestamptz, "finish" timestamptz) OWNER TO "postgres";

-- ----------------------------
-- Function structure for time_bucket_gapfill
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."time_bucket_gapfill"("bucket_width" interval, "ts" timestamp, "start" timestamp, "finish" timestamp);
CREATE OR REPLACE FUNCTION "public"."time_bucket_gapfill"("bucket_width" interval, "ts" timestamp, "start" timestamp=NULL::timestamp without time zone, "finish" timestamp=NULL::timestamp without time zone)
  RETURNS "pg_catalog"."timestamp" AS '$libdir/timescaledb-2.25.2', 'ts_gapfill_timestamp_bucket'
  LANGUAGE c VOLATILE
  COST 1;
ALTER FUNCTION "public"."time_bucket_gapfill"("bucket_width" interval, "ts" timestamp, "start" timestamp, "finish" timestamp) OWNER TO "postgres";

-- ----------------------------
-- Function structure for timescaledb_post_restore
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."timescaledb_post_restore"();
CREATE OR REPLACE FUNCTION "public"."timescaledb_post_restore"()
  RETURNS "pg_catalog"."bool" AS $BODY$
DECLARE
    db text;
    catalog_version text;
BEGIN
    SELECT m.value INTO catalog_version FROM pg_extension x
    JOIN _timescaledb_catalog.metadata m ON m.key='timescaledb_version'
    WHERE x.extname='timescaledb' AND x.extversion <> m.value;

    -- check that a loaded dump is compatible with the currently running code
    IF FOUND THEN
        RAISE EXCEPTION 'catalog version mismatch, expected "%" seen "%"', '2.25.2', catalog_version;
    END IF;

    SELECT current_database() INTO db;
    EXECUTE format($$ALTER DATABASE %I RESET timescaledb.restoring $$, db);
    -- we cannot use reset here because the reset_val might not be off
    SET timescaledb.restoring TO off;
    PERFORM _timescaledb_functions.restart_background_workers();

    RETURN true;
END
$BODY$
  LANGUAGE plpgsql VOLATILE
  COST 100
  SET "search_path"="pg_catalog, pg_temp";
ALTER FUNCTION "public"."timescaledb_post_restore"() OWNER TO "postgres";

-- ----------------------------
-- Function structure for timescaledb_pre_restore
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."timescaledb_pre_restore"();
CREATE OR REPLACE FUNCTION "public"."timescaledb_pre_restore"()
  RETURNS "pg_catalog"."bool" AS $BODY$
DECLARE
    db text;
BEGIN
    SELECT current_database() INTO db;
    EXECUTE format($$ALTER DATABASE %I SET timescaledb.restoring ='on'$$, db);
    SET SESSION timescaledb.restoring = 'on';
    PERFORM _timescaledb_functions.stop_background_workers();
    RETURN true;
END
$BODY$
  LANGUAGE plpgsql VOLATILE
  COST 100
  SET "search_path"="pg_catalog, pg_temp";
ALTER FUNCTION "public"."timescaledb_pre_restore"() OWNER TO "postgres";

-- ----------------------------
-- Function structure for to_uuidv7
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."to_uuidv7"("ts" timestamptz);
CREATE OR REPLACE FUNCTION "public"."to_uuidv7"("ts" timestamptz)
  RETURNS "pg_catalog"."uuid" AS '$libdir/timescaledb-2.25.2', 'ts_uuid_v7_from_timestamptz'
  LANGUAGE c VOLATILE STRICT
  COST 1;
ALTER FUNCTION "public"."to_uuidv7"("ts" timestamptz) OWNER TO "postgres";

-- ----------------------------
-- Function structure for to_uuidv7_boundary
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."to_uuidv7_boundary"("ts" timestamptz);
CREATE OR REPLACE FUNCTION "public"."to_uuidv7_boundary"("ts" timestamptz)
  RETURNS "pg_catalog"."uuid" AS '$libdir/timescaledb-2.25.2', 'ts_uuid_v7_from_timestamptz_boundary'
  LANGUAGE c IMMUTABLE STRICT
  COST 1;
ALTER FUNCTION "public"."to_uuidv7_boundary"("ts" timestamptz) OWNER TO "postgres";

-- ----------------------------
-- Function structure for uuid_timestamp
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."uuid_timestamp"("uuid" uuid);
CREATE OR REPLACE FUNCTION "public"."uuid_timestamp"("uuid" uuid)
  RETURNS "pg_catalog"."timestamptz" AS '$libdir/timescaledb-2.25.2', 'ts_timestamptz_from_uuid_v7'
  LANGUAGE c IMMUTABLE STRICT
  COST 1;
ALTER FUNCTION "public"."uuid_timestamp"("uuid" uuid) OWNER TO "postgres";

-- ----------------------------
-- Function structure for uuid_timestamp_micros
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."uuid_timestamp_micros"("uuid" uuid);
CREATE OR REPLACE FUNCTION "public"."uuid_timestamp_micros"("uuid" uuid)
  RETURNS "pg_catalog"."timestamptz" AS '$libdir/timescaledb-2.25.2', 'ts_timestamptz_from_uuid_v7_with_microseconds'
  LANGUAGE c IMMUTABLE STRICT
  COST 1;
ALTER FUNCTION "public"."uuid_timestamp_micros"("uuid" uuid) OWNER TO "postgres";

-- ----------------------------
-- Function structure for uuid_version
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."uuid_version"("uuid" uuid);
CREATE OR REPLACE FUNCTION "public"."uuid_version"("uuid" uuid)
  RETURNS "pg_catalog"."int4" AS '$libdir/timescaledb-2.25.2', 'ts_uuid_version'
  LANGUAGE c IMMUTABLE STRICT
  COST 1;
ALTER FUNCTION "public"."uuid_version"("uuid" uuid) OWNER TO "postgres";

-- ----------------------------
-- View structure for pg_stat_statements_info
-- ----------------------------
DROP VIEW IF EXISTS "public"."pg_stat_statements_info";
CREATE VIEW "public"."pg_stat_statements_info" AS  SELECT dealloc,
    stats_reset
   FROM pg_stat_statements_info() pg_stat_statements_info(dealloc, stats_reset);
ALTER TABLE "public"."pg_stat_statements_info" OWNER TO "postgres";

-- ----------------------------
-- View structure for pg_stat_statements
-- ----------------------------
DROP VIEW IF EXISTS "public"."pg_stat_statements";
CREATE VIEW "public"."pg_stat_statements" AS  SELECT userid,
    dbid,
    toplevel,
    queryid,
    query,
    plans,
    total_plan_time,
    min_plan_time,
    max_plan_time,
    mean_plan_time,
    stddev_plan_time,
    calls,
    total_exec_time,
    min_exec_time,
    max_exec_time,
    mean_exec_time,
    stddev_exec_time,
    rows,
    shared_blks_hit,
    shared_blks_read,
    shared_blks_dirtied,
    shared_blks_written,
    local_blks_hit,
    local_blks_read,
    local_blks_dirtied,
    local_blks_written,
    temp_blks_read,
    temp_blks_written,
    blk_read_time,
    blk_write_time,
    temp_blk_read_time,
    temp_blk_write_time,
    wal_records,
    wal_fpi,
    wal_bytes,
    jit_functions,
    jit_generation_time,
    jit_inlining_count,
    jit_inlining_time,
    jit_optimization_count,
    jit_optimization_time,
    jit_emission_count,
    jit_emission_time
   FROM pg_stat_statements(true) pg_stat_statements(userid, dbid, toplevel, queryid, query, plans, total_plan_time, min_plan_time, max_plan_time, mean_plan_time, stddev_plan_time, calls, total_exec_time, min_exec_time, max_exec_time, mean_exec_time, stddev_exec_time, rows, shared_blks_hit, shared_blks_read, shared_blks_dirtied, shared_blks_written, local_blks_hit, local_blks_read, local_blks_dirtied, local_blks_written, temp_blks_read, temp_blks_written, blk_read_time, blk_write_time, temp_blk_read_time, temp_blk_write_time, wal_records, wal_fpi, wal_bytes, jit_functions, jit_generation_time, jit_inlining_count, jit_inlining_time, jit_optimization_count, jit_optimization_time, jit_emission_count, jit_emission_time);
ALTER TABLE "public"."pg_stat_statements" OWNER TO "postgres";

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_analytics_events_id_seq"
OWNED BY "public"."v1_analytics_events"."id";
SELECT setval('"public"."v1_analytics_events_id_seq"', 25538, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_basic_circle_themes_id_seq"
OWNED BY "public"."v1_basic_circle_themes"."id";
SELECT setval('"public"."v1_basic_circle_themes_id_seq"', 23, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_basic_companies_id_seq"
OWNED BY "public"."v1_basic_companies"."id";
SELECT setval('"public"."v1_basic_companies_id_seq"', 1, false);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_basic_industries_id_seq"
OWNED BY "public"."v1_basic_industries"."id";
SELECT setval('"public"."v1_basic_industries_id_seq"', 50, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_basic_regions_id_seq"
OWNED BY "public"."v1_basic_regions"."id";
SELECT setval('"public"."v1_basic_regions_id_seq"', 651, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_basic_roles_catalog_id_seq"
OWNED BY "public"."v1_basic_roles_catalog"."id";
SELECT setval('"public"."v1_basic_roles_catalog_id_seq"', 2258, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_basic_tags_id_seq"
OWNED BY "public"."v1_basic_tags"."id";
SELECT setval('"public"."v1_basic_tags_id_seq"', 18, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_biz_ai_aggregations_id_seq"
OWNED BY "public"."v1_biz_ai_aggregations"."id";
SELECT setval('"public"."v1_biz_ai_aggregations_id_seq"', 14, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_biz_ai_deep_analyses_id_seq"
OWNED BY "public"."v1_biz_ai_deep_analyses"."id";
SELECT setval('"public"."v1_biz_ai_deep_analyses_id_seq"', 2, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_biz_ai_summaries_id_seq"
OWNED BY "public"."v1_biz_ai_summaries"."id";
SELECT setval('"public"."v1_biz_ai_summaries_id_seq"', 2354, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_biz_ai_usage_logs_id_seq"
OWNED BY "public"."v1_biz_ai_usage_logs"."id";
SELECT setval('"public"."v1_biz_ai_usage_logs_id_seq"', 2975, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_biz_board_applications_id_seq"
OWNED BY "public"."v1_biz_board_applications"."id";
SELECT setval('"public"."v1_biz_board_applications_id_seq"', 1, false);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_biz_boards_id_seq"
OWNED BY "public"."v1_biz_boards"."id";
SELECT setval('"public"."v1_biz_boards_id_seq"', 36, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_biz_channel_identities_id_seq"
OWNED BY "public"."v1_biz_channel_identities"."id";
SELECT setval('"public"."v1_biz_channel_identities_id_seq"', 18, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_biz_channel_messages_id_seq"
OWNED BY "public"."v1_biz_channel_messages"."id";
SELECT setval('"public"."v1_biz_channel_messages_id_seq"', 64, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_biz_circle_channels_id_seq"
OWNED BY "public"."v1_biz_circle_channels"."id";
SELECT setval('"public"."v1_biz_circle_channels_id_seq"', 5, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_biz_circles_id_seq"
OWNED BY "public"."v1_biz_circles"."id";
SELECT setval('"public"."v1_biz_circles_id_seq"', 1598, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_biz_comment_reactions_id_seq"
OWNED BY "public"."v1_biz_comment_reactions"."id";
SELECT setval('"public"."v1_biz_comment_reactions_id_seq"', 9, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_biz_feedback_id_seq"
OWNED BY "public"."v1_biz_feedback"."id";
SELECT setval('"public"."v1_biz_feedback_id_seq"', 1, false);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_biz_notifications_id_seq"
OWNED BY "public"."v1_biz_notifications"."id";
SELECT setval('"public"."v1_biz_notifications_id_seq"', 80, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_biz_poll_votes_id_seq"
OWNED BY "public"."v1_biz_poll_votes"."id";
SELECT setval('"public"."v1_biz_poll_votes_id_seq"', 1, false);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_biz_post_favorites_id_seq"
OWNED BY "public"."v1_biz_post_favorites"."id";
SELECT setval('"public"."v1_biz_post_favorites_id_seq"', 1, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_biz_post_page_visits_id_seq"
OWNED BY "public"."v1_biz_post_page_visits"."id";
SELECT setval('"public"."v1_biz_post_page_visits_id_seq"', 63387, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_biz_post_reactions_id_seq"
OWNED BY "public"."v1_biz_post_reactions"."id";
SELECT setval('"public"."v1_biz_post_reactions_id_seq"', 37, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_biz_reports_id_seq"
OWNED BY "public"."v1_biz_reports"."id";
SELECT setval('"public"."v1_biz_reports_id_seq"', 1, false);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_biz_user_follows_id_seq"
OWNED BY "public"."v1_biz_user_follows"."id";
SELECT setval('"public"."v1_biz_user_follows_id_seq"', 454, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_biz_users_id_seq"
OWNED BY "public"."v1_biz_users"."id";
SELECT setval('"public"."v1_biz_users_id_seq"', 508, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_sys_ai_prompt_templates_id_seq"
OWNED BY "public"."v1_sys_ai_prompt_templates"."id";
SELECT setval('"public"."v1_sys_ai_prompt_templates_id_seq"', 6, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_sys_announcements_id_seq"
OWNED BY "public"."v1_sys_announcements"."id";
SELECT setval('"public"."v1_sys_announcements_id_seq"', 1, false);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_sys_audit_logs_id_seq"
OWNED BY "public"."v1_sys_audit_logs"."id";
SELECT setval('"public"."v1_sys_audit_logs_id_seq"', 98, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_sys_cron_task_logs_id_seq"
OWNED BY "public"."v1_sys_cron_task_logs"."id";
SELECT setval('"public"."v1_sys_cron_task_logs_id_seq"', 33, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_sys_cron_tasks_id_seq"
OWNED BY "public"."v1_sys_cron_tasks"."id";
SELECT setval('"public"."v1_sys_cron_tasks_id_seq"', 2, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_sys_dict_items_id_seq"
OWNED BY "public"."v1_sys_dict_items"."id";
SELECT setval('"public"."v1_sys_dict_items_id_seq"', 3, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_sys_migration_batches_id_seq"
OWNED BY "public"."v1_sys_migration_batches"."id";
SELECT setval('"public"."v1_sys_migration_batches_id_seq"', 1, false);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_sys_migration_mappings_id_seq"
OWNED BY "public"."v1_sys_migration_mappings"."id";
SELECT setval('"public"."v1_sys_migration_mappings_id_seq"', 1, false);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_sys_permissions_id_seq"
OWNED BY "public"."v1_sys_permissions"."id";
SELECT setval('"public"."v1_sys_permissions_id_seq"', 135, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_sys_roles_id_seq"
OWNED BY "public"."v1_sys_roles"."id";
SELECT setval('"public"."v1_sys_roles_id_seq"', 28, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_sys_sensitive_word_hits_id_seq"
OWNED BY "public"."v1_sys_sensitive_word_hits"."id";
SELECT setval('"public"."v1_sys_sensitive_word_hits_id_seq"', 1, false);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_sys_sensitive_words_id_seq"
OWNED BY "public"."v1_sys_sensitive_words"."id";
SELECT setval('"public"."v1_sys_sensitive_words_id_seq"', 69086, true);

-- ----------------------------
-- Alter sequences owned by
-- ----------------------------
ALTER SEQUENCE "public"."v1_sys_system_configs_id_seq"
OWNED BY "public"."v1_sys_system_configs"."id";
SELECT setval('"public"."v1_sys_system_configs_id_seq"', 43, true);

-- ----------------------------
-- Primary Key structure for table v1_analytics_daily_stats
-- ----------------------------
ALTER TABLE "public"."v1_analytics_daily_stats" ADD CONSTRAINT "v1_analytics_daily_stats_pkey" PRIMARY KEY ("date", "app", "event", "page");

-- ----------------------------
-- Indexes structure for table v1_analytics_events
-- ----------------------------
CREATE INDEX "idx_analytics_events_app" ON "public"."v1_analytics_events" USING btree (
  "app" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);
CREATE INDEX "idx_analytics_events_category" ON "public"."v1_analytics_events" USING btree (
  "category" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);
CREATE INDEX "idx_analytics_events_event" ON "public"."v1_analytics_events" USING btree (
  "event" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);
CREATE INDEX "idx_analytics_events_page" ON "public"."v1_analytics_events" USING btree (
  "page" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);
CREATE INDEX "idx_analytics_events_server_ts" ON "public"."v1_analytics_events" USING btree (
  "server_ts" "pg_catalog"."timestamptz_ops" DESC NULLS FIRST
);
CREATE INDEX "idx_analytics_events_session_id" ON "public"."v1_analytics_events" USING btree (
  "session_id" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);
CREATE INDEX "idx_analytics_events_user_id" ON "public"."v1_analytics_events" USING btree (
  "user_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);
CREATE INDEX "idx_analytics_events_visitor_id" ON "public"."v1_analytics_events" USING btree (
  "visitor_id" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_analytics_events
-- ----------------------------
ALTER TABLE "public"."v1_analytics_events" ADD CONSTRAINT "v1_analytics_events_pkey" PRIMARY KEY ("id", "server_ts");

-- ----------------------------
-- Primary Key structure for table v1_analytics_user_daily
-- ----------------------------
ALTER TABLE "public"."v1_analytics_user_daily" ADD CONSTRAINT "v1_analytics_user_daily_pkey" PRIMARY KEY ("date", "user_id");

-- ----------------------------
-- Primary Key structure for table v1_analytics_user_profiles
-- ----------------------------
ALTER TABLE "public"."v1_analytics_user_profiles" ADD CONSTRAINT "v1_analytics_user_profiles_pkey" PRIMARY KEY ("user_id");

-- ----------------------------
-- Indexes structure for table v1_auth_browse_histories
-- ----------------------------
CREATE UNIQUE INDEX "v1_browse_histories_user_target_unique" ON "public"."v1_auth_browse_histories" USING btree (
  "user_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "target_type" "pg_catalog"."enum_ops" ASC NULLS LAST,
  "target_id" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);
CREATE INDEX "v1_browse_histories_user_viewed_idx" ON "public"."v1_auth_browse_histories" USING btree (
  "user_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "last_viewed_at" "pg_catalog"."timestamptz_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_auth_browse_histories
-- ----------------------------
ALTER TABLE "public"."v1_auth_browse_histories" ADD CONSTRAINT "v1_auth_browse_histories_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_auth_oauth_accounts
-- ----------------------------
CREATE UNIQUE INDEX "v1_oauth_accounts_provider_user_unique" ON "public"."v1_auth_oauth_accounts" USING btree (
  "provider" "pg_catalog"."enum_ops" ASC NULLS LAST,
  "provider_user_id" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);
CREATE INDEX "v1_oauth_accounts_user_idx" ON "public"."v1_auth_oauth_accounts" USING btree (
  "user_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "v1_oauth_accounts_user_provider_unique" ON "public"."v1_auth_oauth_accounts" USING btree (
  "user_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "provider" "pg_catalog"."enum_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_auth_oauth_accounts
-- ----------------------------
ALTER TABLE "public"."v1_auth_oauth_accounts" ADD CONSTRAINT "v1_auth_oauth_accounts_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_auth_user_blocks
-- ----------------------------
CREATE INDEX "v1_user_blocks_blocked_idx" ON "public"."v1_auth_user_blocks" USING btree (
  "blocked_user_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "created_at" "pg_catalog"."timestamptz_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_auth_user_blocks
-- ----------------------------
ALTER TABLE "public"."v1_auth_user_blocks" ADD CONSTRAINT "v1_user_blocks_pk" PRIMARY KEY ("user_id", "blocked_user_id");

-- ----------------------------
-- Indexes structure for table v1_basic_circle_themes
-- ----------------------------
CREATE UNIQUE INDEX "v1_circle_themes_slug_unique" ON "public"."v1_basic_circle_themes" USING btree (
  "slug" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_basic_circle_themes
-- ----------------------------
ALTER TABLE "public"."v1_basic_circle_themes" ADD CONSTRAINT "v1_basic_circle_themes_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_basic_companies
-- ----------------------------
CREATE UNIQUE INDEX "v1_companies_slug_unique" ON "public"."v1_basic_companies" USING btree (
  "slug" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_basic_companies
-- ----------------------------
ALTER TABLE "public"."v1_basic_companies" ADD CONSTRAINT "v1_basic_companies_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_basic_company_i18n
-- ----------------------------
CREATE INDEX "v1_company_i18n_lang_name_idx" ON "public"."v1_basic_company_i18n" USING btree (
  "language_code" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST,
  "name" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_basic_company_i18n
-- ----------------------------
ALTER TABLE "public"."v1_basic_company_i18n" ADD CONSTRAINT "v1_company_i18n_pk" PRIMARY KEY ("company_id", "language_code");

-- ----------------------------
-- Primary Key structure for table v1_basic_company_industries
-- ----------------------------
ALTER TABLE "public"."v1_basic_company_industries" ADD CONSTRAINT "v1_company_industries_pk" PRIMARY KEY ("company_id", "industry_id");

-- ----------------------------
-- Primary Key structure for table v1_basic_company_regions
-- ----------------------------
ALTER TABLE "public"."v1_basic_company_regions" ADD CONSTRAINT "v1_company_regions_pk" PRIMARY KEY ("company_id", "region_id");

-- ----------------------------
-- Indexes structure for table v1_basic_industries
-- ----------------------------
CREATE INDEX "v1_industries_parent_idx" ON "public"."v1_basic_industries" USING btree (
  "parent_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "v1_industries_slug_unique" ON "public"."v1_basic_industries" USING btree (
  "slug" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_basic_industries
-- ----------------------------
ALTER TABLE "public"."v1_basic_industries" ADD CONSTRAINT "v1_basic_industries_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_basic_industry_i18n
-- ----------------------------
CREATE INDEX "v1_industry_i18n_lang_name_idx" ON "public"."v1_basic_industry_i18n" USING btree (
  "language_code" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST,
  "name" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_basic_industry_i18n
-- ----------------------------
ALTER TABLE "public"."v1_basic_industry_i18n" ADD CONSTRAINT "v1_industry_i18n_pk" PRIMARY KEY ("industry_id", "language_code");

-- ----------------------------
-- Indexes structure for table v1_basic_region_i18n
-- ----------------------------
CREATE INDEX "v1_region_i18n_lang_name_idx" ON "public"."v1_basic_region_i18n" USING btree (
  "language_code" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST,
  "name" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_basic_region_i18n
-- ----------------------------
ALTER TABLE "public"."v1_basic_region_i18n" ADD CONSTRAINT "v1_region_i18n_pk" PRIMARY KEY ("region_id", "language_code");

-- ----------------------------
-- Indexes structure for table v1_basic_regions
-- ----------------------------
CREATE INDEX "v1_regions_parent_idx" ON "public"."v1_basic_regions" USING btree (
  "parent_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "v1_regions_slug_unique" ON "public"."v1_basic_regions" USING btree (
  "slug" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_basic_regions
-- ----------------------------
ALTER TABLE "public"."v1_basic_regions" ADD CONSTRAINT "v1_basic_regions_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_basic_roles_catalog
-- ----------------------------
CREATE INDEX "v1_roles_catalog_parent_idx" ON "public"."v1_basic_roles_catalog" USING btree (
  "parent_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "v1_roles_catalog_slug_unique" ON "public"."v1_basic_roles_catalog" USING btree (
  "slug" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_basic_roles_catalog
-- ----------------------------
ALTER TABLE "public"."v1_basic_roles_catalog" ADD CONSTRAINT "v1_basic_roles_catalog_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_basic_roles_catalog_i18n
-- ----------------------------
CREATE INDEX "v1_roles_catalog_i18n_lang_name_idx" ON "public"."v1_basic_roles_catalog_i18n" USING btree (
  "language_code" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST,
  "name" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_basic_roles_catalog_i18n
-- ----------------------------
ALTER TABLE "public"."v1_basic_roles_catalog_i18n" ADD CONSTRAINT "v1_roles_catalog_i18n_pk" PRIMARY KEY ("role_id", "language_code");

-- ----------------------------
-- Indexes structure for table v1_basic_tag_i18n
-- ----------------------------
CREATE INDEX "v1_tag_i18n_lang_name_idx" ON "public"."v1_basic_tag_i18n" USING btree (
  "language_code" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST,
  "name" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_basic_tag_i18n
-- ----------------------------
ALTER TABLE "public"."v1_basic_tag_i18n" ADD CONSTRAINT "v1_tag_i18n_pk" PRIMARY KEY ("tag_id", "language_code");

-- ----------------------------
-- Indexes structure for table v1_basic_tags
-- ----------------------------
CREATE UNIQUE INDEX "v1_tags_slug_unique" ON "public"."v1_basic_tags" USING btree (
  "slug" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_basic_tags
-- ----------------------------
ALTER TABLE "public"."v1_basic_tags" ADD CONSTRAINT "v1_basic_tags_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_ai_aggregations
-- ----------------------------
CREATE UNIQUE INDEX "v1_ai_aggregations_target_period_unique" ON "public"."v1_biz_ai_aggregations" USING btree (
  "target_type" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST,
  "target_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "period_type" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_ai_aggregations
-- ----------------------------
ALTER TABLE "public"."v1_biz_ai_aggregations" ADD CONSTRAINT "v1_biz_ai_aggregations_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_ai_deep_analyses
-- ----------------------------
CREATE UNIQUE INDEX "v1_ai_deep_analyses_post_id_unique" ON "public"."v1_biz_ai_deep_analyses" USING btree (
  "post_id" "pg_catalog"."uuid_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_ai_deep_analyses
-- ----------------------------
ALTER TABLE "public"."v1_biz_ai_deep_analyses" ADD CONSTRAINT "v1_biz_ai_deep_analyses_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_ai_summaries
-- ----------------------------
CREATE UNIQUE INDEX "v1_ai_summaries_post_id_unique" ON "public"."v1_biz_ai_summaries" USING btree (
  "post_id" "pg_catalog"."uuid_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_ai_summaries
-- ----------------------------
ALTER TABLE "public"."v1_biz_ai_summaries" ADD CONSTRAINT "v1_biz_ai_summaries_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_ai_usage_logs
-- ----------------------------
CREATE INDEX "v1_ai_usage_logs_category_idx" ON "public"."v1_biz_ai_usage_logs" USING btree (
  "category" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);
CREATE INDEX "v1_ai_usage_logs_created_at_idx" ON "public"."v1_biz_ai_usage_logs" USING btree (
  "created_at" "pg_catalog"."timestamptz_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_ai_usage_logs
-- ----------------------------
ALTER TABLE "public"."v1_biz_ai_usage_logs" ADD CONSTRAINT "v1_biz_ai_usage_logs_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_anonymous_identities
-- ----------------------------
CREATE UNIQUE INDEX "v1_anonymous_identities_anonymous_id_unique" ON "public"."v1_biz_anonymous_identities" USING btree (
  "anonymous_id" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_anonymous_identities
-- ----------------------------
ALTER TABLE "public"."v1_biz_anonymous_identities" ADD CONSTRAINT "v1_biz_anonymous_identities_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_anonymous_tokens
-- ----------------------------
CREATE INDEX "v1_anonymous_tokens_identity_active_idx" ON "public"."v1_biz_anonymous_tokens" USING btree (
  "anonymous_identity_id" "pg_catalog"."uuid_ops" ASC NULLS LAST,
  "actived" "pg_catalog"."bool_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "v1_anonymous_tokens_token_hash_unique" ON "public"."v1_biz_anonymous_tokens" USING btree (
  "token_hash" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_anonymous_tokens
-- ----------------------------
ALTER TABLE "public"."v1_biz_anonymous_tokens" ADD CONSTRAINT "v1_biz_anonymous_tokens_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_board_applications
-- ----------------------------
CREATE INDEX "v1_board_applications_applicant_idx" ON "public"."v1_biz_board_applications" USING btree (
  "applicant_user_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_board_applications
-- ----------------------------
ALTER TABLE "public"."v1_biz_board_applications" ADD CONSTRAINT "v1_biz_board_applications_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_boards
-- ----------------------------
CREATE UNIQUE INDEX "v1_boards_slug_unique" ON "public"."v1_biz_boards" USING btree (
  "slug" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);
CREATE INDEX "v1_boards_status_idx" ON "public"."v1_biz_boards" USING btree (
  "status" "pg_catalog"."enum_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_boards
-- ----------------------------
ALTER TABLE "public"."v1_biz_boards" ADD CONSTRAINT "v1_biz_boards_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_channel_identities
-- ----------------------------
CREATE INDEX "v1_channel_identities_channel_idx" ON "public"."v1_biz_channel_identities" USING btree (
  "channel_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);
CREATE INDEX "v1_channel_identities_channel_user_active_idx" ON "public"."v1_biz_channel_identities" USING btree (
  "channel_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "user_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "is_active" "pg_catalog"."bool_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "v1_channel_identities_channel_user_mode_unique" ON "public"."v1_biz_channel_identities" USING btree (
  "channel_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "user_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "mode" "pg_catalog"."enum_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_channel_identities
-- ----------------------------
ALTER TABLE "public"."v1_biz_channel_identities" ADD CONSTRAINT "v1_biz_channel_identities_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_channel_messages
-- ----------------------------
CREATE INDEX "v1_channel_messages_channel_announcement_idx" ON "public"."v1_biz_channel_messages" USING btree (
  "channel_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "is_announcement" "pg_catalog"."bool_ops" ASC NULLS LAST
);
CREATE INDEX "v1_channel_messages_channel_created_idx" ON "public"."v1_biz_channel_messages" USING btree (
  "channel_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "created_at" "pg_catalog"."timestamptz_ops" ASC NULLS LAST
);
CREATE INDEX "v1_channel_messages_channel_pinned_idx" ON "public"."v1_biz_channel_messages" USING btree (
  "channel_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "is_pinned" "pg_catalog"."bool_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_channel_messages
-- ----------------------------
ALTER TABLE "public"."v1_biz_channel_messages" ADD CONSTRAINT "v1_biz_channel_messages_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Primary Key structure for table v1_biz_channel_read_cursors
-- ----------------------------
ALTER TABLE "public"."v1_biz_channel_read_cursors" ADD CONSTRAINT "v1_channel_read_cursors_pk" PRIMARY KEY ("channel_id", "user_id");

-- ----------------------------
-- Indexes structure for table v1_biz_circle_channel_members
-- ----------------------------
CREATE INDEX "v1_circle_channel_members_user_status_idx" ON "public"."v1_biz_circle_channel_members" USING btree (
  "user_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "status" "pg_catalog"."enum_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_circle_channel_members
-- ----------------------------
ALTER TABLE "public"."v1_biz_circle_channel_members" ADD CONSTRAINT "v1_circle_channel_members_pk" PRIMARY KEY ("channel_id", "user_id");

-- ----------------------------
-- Indexes structure for table v1_biz_circle_channels
-- ----------------------------
CREATE INDEX "v1_circle_channels_circle_idx" ON "public"."v1_biz_circle_channels" USING btree (
  "circle_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "status" "pg_catalog"."enum_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "v1_circle_channels_circle_slug_unique" ON "public"."v1_biz_circle_channels" USING btree (
  "circle_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "slug" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_circle_channels
-- ----------------------------
ALTER TABLE "public"."v1_biz_circle_channels" ADD CONSTRAINT "v1_biz_circle_channels_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_circle_members
-- ----------------------------
CREATE INDEX "v1_circle_members_user_status_idx" ON "public"."v1_biz_circle_members" USING btree (
  "user_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "status" "pg_catalog"."enum_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_circle_members
-- ----------------------------
ALTER TABLE "public"."v1_biz_circle_members" ADD CONSTRAINT "v1_circle_members_pk" PRIMARY KEY ("circle_id", "user_id");

-- ----------------------------
-- Indexes structure for table v1_biz_circle_regions
-- ----------------------------
CREATE INDEX "v1_circle_regions_region_relation_idx" ON "public"."v1_biz_circle_regions" USING btree (
  "region_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "relation" "pg_catalog"."enum_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_circle_regions
-- ----------------------------
ALTER TABLE "public"."v1_biz_circle_regions" ADD CONSTRAINT "v1_circle_regions_pk" PRIMARY KEY ("circle_id", "region_id");

-- ----------------------------
-- Indexes structure for table v1_biz_circles
-- ----------------------------
CREATE INDEX "v1_circles_owner_idx" ON "public"."v1_biz_circles" USING btree (
  "owner_user_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "v1_circles_slug_unique" ON "public"."v1_biz_circles" USING btree (
  "slug" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);
CREATE INDEX "v1_circles_status_idx" ON "public"."v1_biz_circles" USING btree (
  "status" "pg_catalog"."enum_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_circles
-- ----------------------------
ALTER TABLE "public"."v1_biz_circles" ADD CONSTRAINT "v1_biz_circles_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_comment_reactions
-- ----------------------------
CREATE UNIQUE INDEX "v1_comment_reactions_anon_unique" ON "public"."v1_biz_comment_reactions" USING btree (
  "comment_id" "pg_catalog"."uuid_ops" ASC NULLS LAST,
  "anonymous_identity_id" "pg_catalog"."uuid_ops" ASC NULLS LAST,
  "reaction_type" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "v1_comment_reactions_user_unique" ON "public"."v1_biz_comment_reactions" USING btree (
  "comment_id" "pg_catalog"."uuid_ops" ASC NULLS LAST,
  "user_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "reaction_type" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_comment_reactions
-- ----------------------------
ALTER TABLE "public"."v1_biz_comment_reactions" ADD CONSTRAINT "v1_biz_comment_reactions_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_feedback
-- ----------------------------
CREATE INDEX "v1_feedback_status_idx" ON "public"."v1_biz_feedback" USING btree (
  "status" "pg_catalog"."enum_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_feedback
-- ----------------------------
ALTER TABLE "public"."v1_biz_feedback" ADD CONSTRAINT "v1_biz_feedback_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_notifications
-- ----------------------------
CREATE INDEX "v1_notifications_user_created_idx" ON "public"."v1_biz_notifications" USING btree (
  "user_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "created_at" "pg_catalog"."timestamptz_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_notifications
-- ----------------------------
ALTER TABLE "public"."v1_biz_notifications" ADD CONSTRAINT "v1_biz_notifications_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_poll_options
-- ----------------------------
CREATE INDEX "v1_poll_options_poll_idx" ON "public"."v1_biz_poll_options" USING btree (
  "poll_id" "pg_catalog"."uuid_ops" ASC NULLS LAST,
  "sort_order" "pg_catalog"."int4_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_poll_options
-- ----------------------------
ALTER TABLE "public"."v1_biz_poll_options" ADD CONSTRAINT "v1_biz_poll_options_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_poll_votes
-- ----------------------------
CREATE UNIQUE INDEX "v1_poll_votes_anon_unique" ON "public"."v1_biz_poll_votes" USING btree (
  "poll_id" "pg_catalog"."uuid_ops" ASC NULLS LAST,
  "anonymous_identity_id" "pg_catalog"."uuid_ops" ASC NULLS LAST,
  "option_id" "pg_catalog"."uuid_ops" ASC NULLS LAST
);
CREATE INDEX "v1_poll_votes_option_idx" ON "public"."v1_biz_poll_votes" USING btree (
  "option_id" "pg_catalog"."uuid_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "v1_poll_votes_user_unique" ON "public"."v1_biz_poll_votes" USING btree (
  "poll_id" "pg_catalog"."uuid_ops" ASC NULLS LAST,
  "user_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "option_id" "pg_catalog"."uuid_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_poll_votes
-- ----------------------------
ALTER TABLE "public"."v1_biz_poll_votes" ADD CONSTRAINT "v1_biz_poll_votes_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_post_attachments
-- ----------------------------
CREATE INDEX "v1_post_attachments_comment_idx" ON "public"."v1_biz_post_attachments" USING btree (
  "comment_id" "pg_catalog"."uuid_ops" ASC NULLS LAST
);
CREATE INDEX "v1_post_attachments_post_idx" ON "public"."v1_biz_post_attachments" USING btree (
  "post_id" "pg_catalog"."uuid_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_post_attachments
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_attachments" ADD CONSTRAINT "v1_biz_post_attachments_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Primary Key structure for table v1_biz_post_channels
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_channels" ADD CONSTRAINT "v1_post_channels_pk" PRIMARY KEY ("post_id", "channel_id");

-- ----------------------------
-- Indexes structure for table v1_biz_post_circles
-- ----------------------------
CREATE INDEX "v1_post_circles_circle_idx" ON "public"."v1_biz_post_circles" USING btree (
  "circle_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_post_circles
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_circles" ADD CONSTRAINT "v1_post_circles_pk" PRIMARY KEY ("post_id", "circle_id");

-- ----------------------------
-- Indexes structure for table v1_biz_post_comments
-- ----------------------------
CREATE INDEX "v1_post_comments_parent_idx" ON "public"."v1_biz_post_comments" USING btree (
  "parent_comment_id" "pg_catalog"."uuid_ops" ASC NULLS LAST
);
CREATE INDEX "v1_post_comments_post_idx" ON "public"."v1_biz_post_comments" USING btree (
  "post_id" "pg_catalog"."uuid_ops" ASC NULLS LAST,
  "created_at" "pg_catalog"."timestamptz_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_post_comments
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_comments" ADD CONSTRAINT "v1_biz_post_comments_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_post_companies
-- ----------------------------
CREATE INDEX "v1_post_companies_company_idx" ON "public"."v1_biz_post_companies" USING btree (
  "company_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_post_companies
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_companies" ADD CONSTRAINT "v1_post_companies_pk" PRIMARY KEY ("post_id", "company_id");

-- ----------------------------
-- Indexes structure for table v1_biz_post_favorites
-- ----------------------------
CREATE UNIQUE INDEX "v1_post_favorites_anon_unique" ON "public"."v1_biz_post_favorites" USING btree (
  "post_id" "pg_catalog"."uuid_ops" ASC NULLS LAST,
  "anonymous_identity_id" "pg_catalog"."uuid_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "v1_post_favorites_user_unique" ON "public"."v1_biz_post_favorites" USING btree (
  "post_id" "pg_catalog"."uuid_ops" ASC NULLS LAST,
  "user_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_post_favorites
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_favorites" ADD CONSTRAINT "v1_biz_post_favorites_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_post_industries
-- ----------------------------
CREATE INDEX "v1_post_industries_industry_idx" ON "public"."v1_biz_post_industries" USING btree (
  "industry_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_post_industries
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_industries" ADD CONSTRAINT "v1_post_industries_pk" PRIMARY KEY ("post_id", "industry_id");

-- ----------------------------
-- Indexes structure for table v1_biz_post_mentions
-- ----------------------------
CREATE INDEX "v1_post_mentions_target_idx" ON "public"."v1_biz_post_mentions" USING btree (
  "target_type" "pg_catalog"."enum_ops" ASC NULLS LAST,
  "target_id" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);
CREATE INDEX "v1_post_mentions_user_idx" ON "public"."v1_biz_post_mentions" USING btree (
  "mentioned_user_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_post_mentions
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_mentions" ADD CONSTRAINT "v1_biz_post_mentions_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_post_page_visits
-- ----------------------------
CREATE INDEX "v1_post_page_visits_date_idx" ON "public"."v1_biz_post_page_visits" USING btree (
  "visit_date" "pg_catalog"."date_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "v1_post_page_visits_unique" ON "public"."v1_biz_post_page_visits" USING btree (
  "post_id" "pg_catalog"."uuid_ops" ASC NULLS LAST,
  "visitor_id" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST,
  "visit_date" "pg_catalog"."date_ops" ASC NULLS LAST
);
CREATE INDEX "v1_post_page_visits_visitor_idx" ON "public"."v1_biz_post_page_visits" USING btree (
  "visitor_id" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_post_page_visits
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_page_visits" ADD CONSTRAINT "v1_biz_post_page_visits_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_post_polls
-- ----------------------------
CREATE UNIQUE INDEX "v1_post_polls_post_idx" ON "public"."v1_biz_post_polls" USING btree (
  "post_id" "pg_catalog"."uuid_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_post_polls
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_polls" ADD CONSTRAINT "v1_biz_post_polls_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_post_reactions
-- ----------------------------
CREATE UNIQUE INDEX "v1_post_reactions_anon_unique" ON "public"."v1_biz_post_reactions" USING btree (
  "post_id" "pg_catalog"."uuid_ops" ASC NULLS LAST,
  "anonymous_identity_id" "pg_catalog"."uuid_ops" ASC NULLS LAST,
  "reaction_type" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "v1_post_reactions_user_unique" ON "public"."v1_biz_post_reactions" USING btree (
  "post_id" "pg_catalog"."uuid_ops" ASC NULLS LAST,
  "user_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "reaction_type" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_post_reactions
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_reactions" ADD CONSTRAINT "v1_biz_post_reactions_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_post_regions
-- ----------------------------
CREATE INDEX "v1_post_regions_region_idx" ON "public"."v1_biz_post_regions" USING btree (
  "region_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_post_regions
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_regions" ADD CONSTRAINT "v1_post_regions_pk" PRIMARY KEY ("post_id", "region_id");

-- ----------------------------
-- Primary Key structure for table v1_biz_post_roles
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_roles" ADD CONSTRAINT "v1_post_roles_pk" PRIMARY KEY ("post_id", "role_id");

-- ----------------------------
-- Indexes structure for table v1_biz_post_tags
-- ----------------------------
CREATE INDEX "v1_post_tags_tag_idx" ON "public"."v1_biz_post_tags" USING btree (
  "tag_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_post_tags
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_tags" ADD CONSTRAINT "v1_post_tags_pk" PRIMARY KEY ("post_id", "tag_id");

-- ----------------------------
-- Indexes structure for table v1_biz_posts
-- ----------------------------
CREATE INDEX "v1_posts_active_idx" ON "public"."v1_biz_posts" USING btree (
  "status" "pg_catalog"."enum_ops" ASC NULLS LAST,
  "last_comment_at" "pg_catalog"."timestamptz_ops" ASC NULLS LAST,
  "published_at" "pg_catalog"."timestamptz_ops" ASC NULLS LAST
);
CREATE INDEX "v1_posts_author_idx" ON "public"."v1_biz_posts" USING btree (
  "author_user_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);
CREATE INDEX "v1_posts_board_published_idx" ON "public"."v1_biz_posts" USING btree (
  "board_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "published_at" "pg_catalog"."timestamptz_ops" ASC NULLS LAST
);
CREATE INDEX "v1_posts_hot_idx" ON "public"."v1_biz_posts" USING btree (
  "status" "pg_catalog"."enum_ops" ASC NULLS LAST,
  "reaction_count" "pg_catalog"."int4_ops" ASC NULLS LAST,
  "comment_count" "pg_catalog"."int4_ops" ASC NULLS LAST,
  "published_at" "pg_catalog"."timestamptz_ops" ASC NULLS LAST
);
CREATE INDEX "v1_posts_status_idx" ON "public"."v1_biz_posts" USING btree (
  "status" "pg_catalog"."enum_ops" ASC NULLS LAST
);
CREATE INDEX "v1_posts_status_published_idx" ON "public"."v1_biz_posts" USING btree (
  "status" "pg_catalog"."enum_ops" ASC NULLS LAST,
  "published_at" "pg_catalog"."timestamptz_ops" ASC NULLS LAST
);
CREATE INDEX "v1_posts_trust_status_idx" ON "public"."v1_biz_posts" USING btree (
  "trust_status" "pg_catalog"."enum_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_posts
-- ----------------------------
ALTER TABLE "public"."v1_biz_posts" ADD CONSTRAINT "v1_biz_posts_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_reports
-- ----------------------------
CREATE INDEX "v1_reports_status_idx" ON "public"."v1_biz_reports" USING btree (
  "status" "pg_catalog"."enum_ops" ASC NULLS LAST
);
CREATE INDEX "v1_reports_target_idx" ON "public"."v1_biz_reports" USING btree (
  "target_type" "pg_catalog"."enum_ops" ASC NULLS LAST,
  "target_id" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_reports
-- ----------------------------
ALTER TABLE "public"."v1_biz_reports" ADD CONSTRAINT "v1_biz_reports_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_trust_scores
-- ----------------------------
CREATE INDEX "v1_trust_scores_company_idx" ON "public"."v1_biz_trust_scores" USING btree (
  "company_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);
CREATE INDEX "v1_trust_scores_post_idx" ON "public"."v1_biz_trust_scores" USING btree (
  "post_id" "pg_catalog"."uuid_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_trust_scores
-- ----------------------------
ALTER TABLE "public"."v1_biz_trust_scores" ADD CONSTRAINT "v1_biz_trust_scores_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_biz_user_follows
-- ----------------------------
CREATE UNIQUE INDEX "v1_user_follows_anon_target_unique" ON "public"."v1_biz_user_follows" USING btree (
  "anonymous_identity_id" "pg_catalog"."uuid_ops" ASC NULLS LAST,
  "target_type" "pg_catalog"."enum_ops" ASC NULLS LAST,
  "target_id" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "v1_user_follows_user_target_unique" ON "public"."v1_biz_user_follows" USING btree (
  "user_id" "pg_catalog"."int8_ops" ASC NULLS LAST,
  "target_type" "pg_catalog"."enum_ops" ASC NULLS LAST,
  "target_id" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_user_follows
-- ----------------------------
ALTER TABLE "public"."v1_biz_user_follows" ADD CONSTRAINT "v1_biz_user_follows_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Primary Key structure for table v1_biz_user_preference_boards
-- ----------------------------
ALTER TABLE "public"."v1_biz_user_preference_boards" ADD CONSTRAINT "v1_user_preference_boards_pk" PRIMARY KEY ("user_id", "board_id");

-- ----------------------------
-- Primary Key structure for table v1_biz_user_preference_circles
-- ----------------------------
ALTER TABLE "public"."v1_biz_user_preference_circles" ADD CONSTRAINT "v1_user_preference_circles_pk" PRIMARY KEY ("user_id", "circle_id");

-- ----------------------------
-- Primary Key structure for table v1_biz_user_preference_companies
-- ----------------------------
ALTER TABLE "public"."v1_biz_user_preference_companies" ADD CONSTRAINT "v1_user_preference_companies_pk" PRIMARY KEY ("user_id", "company_id");

-- ----------------------------
-- Primary Key structure for table v1_biz_user_preference_industries
-- ----------------------------
ALTER TABLE "public"."v1_biz_user_preference_industries" ADD CONSTRAINT "v1_user_preference_industries_pk" PRIMARY KEY ("user_id", "industry_id");

-- ----------------------------
-- Primary Key structure for table v1_biz_user_preference_regions
-- ----------------------------
ALTER TABLE "public"."v1_biz_user_preference_regions" ADD CONSTRAINT "v1_user_preference_regions_pk" PRIMARY KEY ("user_id", "region_id");

-- ----------------------------
-- Primary Key structure for table v1_biz_user_preference_roles
-- ----------------------------
ALTER TABLE "public"."v1_biz_user_preference_roles" ADD CONSTRAINT "v1_user_preference_roles_pk" PRIMARY KEY ("user_id", "role_id");

-- ----------------------------
-- Primary Key structure for table v1_biz_user_preferences
-- ----------------------------
ALTER TABLE "public"."v1_biz_user_preferences" ADD CONSTRAINT "v1_biz_user_preferences_pkey" PRIMARY KEY ("user_id");

-- ----------------------------
-- Indexes structure for table v1_biz_users
-- ----------------------------
CREATE UNIQUE INDEX "v1_users_email_unique" ON "public"."v1_biz_users" USING btree (
  "email" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "v1_users_user_salt_unique" ON "public"."v1_biz_users" USING btree (
  "user_salt" "pg_catalog"."uuid_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "v1_users_username_unique" ON "public"."v1_biz_users" USING btree (
  "username" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_biz_users
-- ----------------------------
ALTER TABLE "public"."v1_biz_users" ADD CONSTRAINT "v1_biz_users_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_sys_ai_prompt_templates
-- ----------------------------
CREATE INDEX "v1_ai_prompt_templates_category_idx" ON "public"."v1_sys_ai_prompt_templates" USING btree (
  "category" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "v1_ai_prompt_templates_key_unique" ON "public"."v1_sys_ai_prompt_templates" USING btree (
  "key" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_sys_ai_prompt_templates
-- ----------------------------
ALTER TABLE "public"."v1_sys_ai_prompt_templates" ADD CONSTRAINT "v1_sys_ai_prompt_templates_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_sys_announcements
-- ----------------------------
CREATE INDEX "v1_sys_announcements_published_at_idx" ON "public"."v1_sys_announcements" USING btree (
  "published_at" "pg_catalog"."timestamptz_ops" ASC NULLS LAST
);
CREATE INDEX "v1_sys_announcements_status_idx" ON "public"."v1_sys_announcements" USING btree (
  "status" "pg_catalog"."enum_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_sys_announcements
-- ----------------------------
ALTER TABLE "public"."v1_sys_announcements" ADD CONSTRAINT "v1_sys_announcements_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_sys_audit_logs
-- ----------------------------
CREATE INDEX "v1_audit_logs_entity_idx" ON "public"."v1_sys_audit_logs" USING btree (
  "entity_type" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST,
  "entity_id" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_sys_audit_logs
-- ----------------------------
ALTER TABLE "public"."v1_sys_audit_logs" ADD CONSTRAINT "v1_sys_audit_logs_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_sys_cron_task_logs
-- ----------------------------
CREATE INDEX "v1_sys_cron_task_logs_task_id_idx" ON "public"."v1_sys_cron_task_logs" USING btree (
  "task_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_sys_cron_task_logs
-- ----------------------------
ALTER TABLE "public"."v1_sys_cron_task_logs" ADD CONSTRAINT "v1_sys_cron_task_logs_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Primary Key structure for table v1_sys_cron_tasks
-- ----------------------------
ALTER TABLE "public"."v1_sys_cron_tasks" ADD CONSTRAINT "v1_sys_cron_tasks_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_sys_dict_items
-- ----------------------------
CREATE UNIQUE INDEX "v1_dict_items_type_value_unique" ON "public"."v1_sys_dict_items" USING btree (
  "dict_type" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST,
  "value" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_sys_dict_items
-- ----------------------------
ALTER TABLE "public"."v1_sys_dict_items" ADD CONSTRAINT "v1_sys_dict_items_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_sys_migration_batches
-- ----------------------------
CREATE UNIQUE INDEX "v1_migration_batches_key_unique" ON "public"."v1_sys_migration_batches" USING btree (
  "key" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_sys_migration_batches
-- ----------------------------
ALTER TABLE "public"."v1_sys_migration_batches" ADD CONSTRAINT "v1_sys_migration_batches_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_sys_migration_mappings
-- ----------------------------
CREATE INDEX "v1_migration_mappings_batch_idx" ON "public"."v1_sys_migration_mappings" USING btree (
  "batch_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "v1_migration_mappings_source_unique" ON "public"."v1_sys_migration_mappings" USING btree (
  "source_table" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST,
  "source_id" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST,
  "target_table" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_sys_migration_mappings
-- ----------------------------
ALTER TABLE "public"."v1_sys_migration_mappings" ADD CONSTRAINT "v1_sys_migration_mappings_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_sys_permissions
-- ----------------------------
CREATE UNIQUE INDEX "v1_permissions_code_unique" ON "public"."v1_sys_permissions" USING btree (
  "code" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_sys_permissions
-- ----------------------------
ALTER TABLE "public"."v1_sys_permissions" ADD CONSTRAINT "v1_sys_permissions_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Primary Key structure for table v1_sys_role_permissions
-- ----------------------------
ALTER TABLE "public"."v1_sys_role_permissions" ADD CONSTRAINT "v1_role_permissions_pk" PRIMARY KEY ("role_id", "permission_id");

-- ----------------------------
-- Indexes structure for table v1_sys_roles
-- ----------------------------
CREATE UNIQUE INDEX "v1_roles_code_unique" ON "public"."v1_sys_roles" USING btree (
  "code" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_sys_roles
-- ----------------------------
ALTER TABLE "public"."v1_sys_roles" ADD CONSTRAINT "v1_sys_roles_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_sys_sensitive_word_hits
-- ----------------------------
CREATE INDEX "v1_sensitive_word_hits_created_at_idx" ON "public"."v1_sys_sensitive_word_hits" USING btree (
  "created_at" "pg_catalog"."timestamptz_ops" ASC NULLS LAST
);
CREATE INDEX "v1_sensitive_word_hits_target_idx" ON "public"."v1_sys_sensitive_word_hits" USING btree (
  "target_type" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST,
  "target_id" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);
CREATE INDEX "v1_sensitive_word_hits_word_idx" ON "public"."v1_sys_sensitive_word_hits" USING btree (
  "word" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_sys_sensitive_word_hits
-- ----------------------------
ALTER TABLE "public"."v1_sys_sensitive_word_hits" ADD CONSTRAINT "v1_sys_sensitive_word_hits_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_sys_sensitive_words
-- ----------------------------
CREATE INDEX "v1_sensitive_words_category_actived_idx" ON "public"."v1_sys_sensitive_words" USING btree (
  "category" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST,
  "actived" "pg_catalog"."bool_ops" ASC NULLS LAST
);
CREATE UNIQUE INDEX "v1_sensitive_words_word_category_unique" ON "public"."v1_sys_sensitive_words" USING btree (
  "word" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST,
  "category" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_sys_sensitive_words
-- ----------------------------
ALTER TABLE "public"."v1_sys_sensitive_words" ADD CONSTRAINT "v1_sys_sensitive_words_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_sys_system_configs
-- ----------------------------
CREATE UNIQUE INDEX "v1_system_configs_key_unique" ON "public"."v1_sys_system_configs" USING btree (
  "key" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_sys_system_configs
-- ----------------------------
ALTER TABLE "public"."v1_sys_system_configs" ADD CONSTRAINT "v1_sys_system_configs_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table v1_sys_user_roles
-- ----------------------------
CREATE INDEX "v1_user_roles_role_idx" ON "public"."v1_sys_user_roles" USING btree (
  "role_id" "pg_catalog"."int8_ops" ASC NULLS LAST
);

-- ----------------------------
-- Primary Key structure for table v1_sys_user_roles
-- ----------------------------
ALTER TABLE "public"."v1_sys_user_roles" ADD CONSTRAINT "v1_user_roles_pk" PRIMARY KEY ("user_id", "role_id");

-- ----------------------------
-- Foreign Keys structure for table v1_auth_browse_histories
-- ----------------------------
ALTER TABLE "public"."v1_auth_browse_histories" ADD CONSTRAINT "v1_auth_browse_histories_user_id_v1_biz_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_auth_oauth_accounts
-- ----------------------------
ALTER TABLE "public"."v1_auth_oauth_accounts" ADD CONSTRAINT "v1_auth_oauth_accounts_user_id_v1_biz_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_auth_user_blocks
-- ----------------------------
ALTER TABLE "public"."v1_auth_user_blocks" ADD CONSTRAINT "v1_auth_user_blocks_blocked_user_id_v1_biz_users_id_fk" FOREIGN KEY ("blocked_user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_auth_user_blocks" ADD CONSTRAINT "v1_auth_user_blocks_user_id_v1_biz_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_basic_company_i18n
-- ----------------------------
ALTER TABLE "public"."v1_basic_company_i18n" ADD CONSTRAINT "v1_basic_company_i18n_company_id_v1_basic_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."v1_basic_companies" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_basic_company_industries
-- ----------------------------
ALTER TABLE "public"."v1_basic_company_industries" ADD CONSTRAINT "v1_basic_company_industries_company_id_v1_basic_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."v1_basic_companies" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_basic_company_regions
-- ----------------------------
ALTER TABLE "public"."v1_basic_company_regions" ADD CONSTRAINT "v1_basic_company_regions_company_id_v1_basic_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."v1_basic_companies" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_basic_company_regions" ADD CONSTRAINT "v1_basic_company_regions_region_id_v1_basic_regions_id_fk" FOREIGN KEY ("region_id") REFERENCES "public"."v1_basic_regions" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_basic_industries
-- ----------------------------
ALTER TABLE "public"."v1_basic_industries" ADD CONSTRAINT "v1_basic_industries_parent_id_v1_basic_industries_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."v1_basic_industries" ("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_basic_industry_i18n
-- ----------------------------
ALTER TABLE "public"."v1_basic_industry_i18n" ADD CONSTRAINT "v1_basic_industry_i18n_industry_id_v1_basic_industries_id_fk" FOREIGN KEY ("industry_id") REFERENCES "public"."v1_basic_industries" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_basic_region_i18n
-- ----------------------------
ALTER TABLE "public"."v1_basic_region_i18n" ADD CONSTRAINT "v1_basic_region_i18n_region_id_v1_basic_regions_id_fk" FOREIGN KEY ("region_id") REFERENCES "public"."v1_basic_regions" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_basic_regions
-- ----------------------------
ALTER TABLE "public"."v1_basic_regions" ADD CONSTRAINT "v1_basic_regions_parent_id_v1_basic_regions_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."v1_basic_regions" ("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_basic_roles_catalog
-- ----------------------------
ALTER TABLE "public"."v1_basic_roles_catalog" ADD CONSTRAINT "v1_basic_roles_catalog_parent_id_v1_basic_roles_catalog_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."v1_basic_roles_catalog" ("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_basic_tag_i18n
-- ----------------------------
ALTER TABLE "public"."v1_basic_tag_i18n" ADD CONSTRAINT "v1_basic_tag_i18n_tag_id_v1_basic_tags_id_fk" FOREIGN KEY ("tag_id") REFERENCES "public"."v1_basic_tags" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_board_applications
-- ----------------------------
ALTER TABLE "public"."v1_biz_board_applications" ADD CONSTRAINT "v1_biz_board_applications_applicant_user_id_v1_biz_users_id_fk" FOREIGN KEY ("applicant_user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_board_applications" ADD CONSTRAINT "v1_biz_board_applications_reviewed_by_v1_biz_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."v1_biz_users" ("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_boards
-- ----------------------------
ALTER TABLE "public"."v1_biz_boards" ADD CONSTRAINT "v1_biz_boards_created_by_v1_biz_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."v1_biz_users" ("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_channel_identities
-- ----------------------------
ALTER TABLE "public"."v1_biz_channel_identities" ADD CONSTRAINT "v1_biz_channel_identities_channel_id_v1_biz_circle_channels_id_" FOREIGN KEY ("channel_id") REFERENCES "public"."v1_biz_circle_channels" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_channel_identities" ADD CONSTRAINT "v1_biz_channel_identities_user_id_v1_biz_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_channel_messages
-- ----------------------------
ALTER TABLE "public"."v1_biz_channel_messages" ADD CONSTRAINT "v1_biz_channel_messages_channel_id_v1_biz_circle_channels_id_fk" FOREIGN KEY ("channel_id") REFERENCES "public"."v1_biz_circle_channels" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_channel_messages" ADD CONSTRAINT "v1_biz_channel_messages_identity_id_v1_biz_channel_identities_i" FOREIGN KEY ("identity_id") REFERENCES "public"."v1_biz_channel_identities" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_channel_read_cursors
-- ----------------------------
ALTER TABLE "public"."v1_biz_channel_read_cursors" ADD CONSTRAINT "v1_biz_channel_read_cursors_channel_id_v1_biz_circle_channels_i" FOREIGN KEY ("channel_id") REFERENCES "public"."v1_biz_circle_channels" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_channel_read_cursors" ADD CONSTRAINT "v1_biz_channel_read_cursors_user_id_v1_biz_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_circle_channel_members
-- ----------------------------
ALTER TABLE "public"."v1_biz_circle_channel_members" ADD CONSTRAINT "v1_biz_circle_channel_members_invited_by_v1_biz_users_id_fk" FOREIGN KEY ("invited_by") REFERENCES "public"."v1_biz_users" ("id") ON DELETE SET NULL ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_circle_channel_members" ADD CONSTRAINT "v1_biz_circle_channel_members_user_id_v1_biz_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_circle_channels
-- ----------------------------
ALTER TABLE "public"."v1_biz_circle_channels" ADD CONSTRAINT "v1_biz_circle_channels_circle_id_v1_biz_circles_id_fk" FOREIGN KEY ("circle_id") REFERENCES "public"."v1_biz_circles" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_circle_channels" ADD CONSTRAINT "v1_biz_circle_channels_created_by_v1_biz_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."v1_biz_users" ("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_circle_members
-- ----------------------------
ALTER TABLE "public"."v1_biz_circle_members" ADD CONSTRAINT "v1_biz_circle_members_circle_id_v1_biz_circles_id_fk" FOREIGN KEY ("circle_id") REFERENCES "public"."v1_biz_circles" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_circle_members" ADD CONSTRAINT "v1_biz_circle_members_invited_by_v1_biz_users_id_fk" FOREIGN KEY ("invited_by") REFERENCES "public"."v1_biz_users" ("id") ON DELETE SET NULL ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_circle_members" ADD CONSTRAINT "v1_biz_circle_members_user_id_v1_biz_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_circle_regions
-- ----------------------------
ALTER TABLE "public"."v1_biz_circle_regions" ADD CONSTRAINT "v1_biz_circle_regions_circle_id_v1_biz_circles_id_fk" FOREIGN KEY ("circle_id") REFERENCES "public"."v1_biz_circles" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_circle_regions" ADD CONSTRAINT "v1_biz_circle_regions_region_id_v1_basic_regions_id_fk" FOREIGN KEY ("region_id") REFERENCES "public"."v1_basic_regions" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_circles
-- ----------------------------
ALTER TABLE "public"."v1_biz_circles" ADD CONSTRAINT "v1_biz_circles_created_by_v1_biz_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."v1_biz_users" ("id") ON DELETE SET NULL ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_circles" ADD CONSTRAINT "v1_biz_circles_owner_user_id_v1_biz_users_id_fk" FOREIGN KEY ("owner_user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE SET NULL ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_circles" ADD CONSTRAINT "v1_biz_circles_reviewed_by_v1_biz_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."v1_biz_users" ("id") ON DELETE SET NULL ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_circles" ADD CONSTRAINT "v1_biz_circles_theme_id_v1_basic_circle_themes_id_fk" FOREIGN KEY ("theme_id") REFERENCES "public"."v1_basic_circle_themes" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_comment_reactions
-- ----------------------------
ALTER TABLE "public"."v1_biz_comment_reactions" ADD CONSTRAINT "v1_biz_comment_reactions_comment_id_v1_biz_post_comments_id_fk" FOREIGN KEY ("comment_id") REFERENCES "public"."v1_biz_post_comments" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_comment_reactions" ADD CONSTRAINT "v1_biz_comment_reactions_user_id_v1_biz_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_feedback
-- ----------------------------
ALTER TABLE "public"."v1_biz_feedback" ADD CONSTRAINT "v1_biz_feedback_handled_by_v1_biz_users_id_fk" FOREIGN KEY ("handled_by") REFERENCES "public"."v1_biz_users" ("id") ON DELETE SET NULL ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_feedback" ADD CONSTRAINT "v1_biz_feedback_user_id_v1_biz_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_notifications
-- ----------------------------
ALTER TABLE "public"."v1_biz_notifications" ADD CONSTRAINT "v1_biz_notifications_related_post_id_v1_biz_posts_id_fk" FOREIGN KEY ("related_post_id") REFERENCES "public"."v1_biz_posts" ("id") ON DELETE SET NULL ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_notifications" ADD CONSTRAINT "v1_biz_notifications_user_id_v1_biz_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_poll_options
-- ----------------------------
ALTER TABLE "public"."v1_biz_poll_options" ADD CONSTRAINT "v1_biz_poll_options_poll_id_v1_biz_post_polls_id_fk" FOREIGN KEY ("poll_id") REFERENCES "public"."v1_biz_post_polls" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_poll_votes
-- ----------------------------
ALTER TABLE "public"."v1_biz_poll_votes" ADD CONSTRAINT "v1_biz_poll_votes_option_id_v1_biz_poll_options_id_fk" FOREIGN KEY ("option_id") REFERENCES "public"."v1_biz_poll_options" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_poll_votes" ADD CONSTRAINT "v1_biz_poll_votes_poll_id_v1_biz_post_polls_id_fk" FOREIGN KEY ("poll_id") REFERENCES "public"."v1_biz_post_polls" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_poll_votes" ADD CONSTRAINT "v1_biz_poll_votes_user_id_v1_biz_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_post_attachments
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_attachments" ADD CONSTRAINT "v1_biz_post_attachments_comment_id_v1_biz_post_comments_id_fk" FOREIGN KEY ("comment_id") REFERENCES "public"."v1_biz_post_comments" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_post_attachments" ADD CONSTRAINT "v1_biz_post_attachments_post_id_v1_biz_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."v1_biz_posts" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_post_channels
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_channels" ADD CONSTRAINT "v1_biz_post_channels_channel_id_v1_biz_circle_channels_id_fk" FOREIGN KEY ("channel_id") REFERENCES "public"."v1_biz_circle_channels" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_post_channels" ADD CONSTRAINT "v1_biz_post_channels_post_id_v1_biz_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."v1_biz_posts" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_post_circles
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_circles" ADD CONSTRAINT "v1_biz_post_circles_circle_id_v1_biz_circles_id_fk" FOREIGN KEY ("circle_id") REFERENCES "public"."v1_biz_circles" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_post_circles" ADD CONSTRAINT "v1_biz_post_circles_post_id_v1_biz_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."v1_biz_posts" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_post_comments
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_comments" ADD CONSTRAINT "v1_biz_post_comments_author_user_id_v1_biz_users_id_fk" FOREIGN KEY ("author_user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_post_comments" ADD CONSTRAINT "v1_biz_post_comments_post_id_v1_biz_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."v1_biz_posts" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_post_comments" ADD CONSTRAINT "v1_biz_post_comments_reply_to_user_id_v1_biz_users_id_fk" FOREIGN KEY ("reply_to_user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_post_companies
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_companies" ADD CONSTRAINT "v1_biz_post_companies_company_id_v1_basic_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."v1_basic_companies" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_post_companies" ADD CONSTRAINT "v1_biz_post_companies_post_id_v1_biz_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."v1_biz_posts" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_post_favorites
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_favorites" ADD CONSTRAINT "v1_biz_post_favorites_post_id_v1_biz_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."v1_biz_posts" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_post_favorites" ADD CONSTRAINT "v1_biz_post_favorites_user_id_v1_biz_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_post_industries
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_industries" ADD CONSTRAINT "v1_biz_post_industries_industry_id_v1_basic_industries_id_fk" FOREIGN KEY ("industry_id") REFERENCES "public"."v1_basic_industries" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_post_industries" ADD CONSTRAINT "v1_biz_post_industries_post_id_v1_biz_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."v1_biz_posts" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_post_mentions
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_mentions" ADD CONSTRAINT "v1_biz_post_mentions_mentioned_user_id_v1_biz_users_id_fk" FOREIGN KEY ("mentioned_user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_post_page_visits
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_page_visits" ADD CONSTRAINT "v1_biz_post_page_visits_post_id_v1_biz_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."v1_biz_posts" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_post_polls
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_polls" ADD CONSTRAINT "v1_biz_post_polls_post_id_v1_biz_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."v1_biz_posts" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_post_reactions
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_reactions" ADD CONSTRAINT "v1_biz_post_reactions_post_id_v1_biz_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."v1_biz_posts" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_post_reactions" ADD CONSTRAINT "v1_biz_post_reactions_user_id_v1_biz_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_post_regions
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_regions" ADD CONSTRAINT "v1_biz_post_regions_post_id_v1_biz_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."v1_biz_posts" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_post_regions" ADD CONSTRAINT "v1_biz_post_regions_region_id_v1_basic_regions_id_fk" FOREIGN KEY ("region_id") REFERENCES "public"."v1_basic_regions" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_post_roles
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_roles" ADD CONSTRAINT "v1_biz_post_roles_post_id_v1_biz_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."v1_biz_posts" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_post_roles" ADD CONSTRAINT "v1_biz_post_roles_role_id_v1_basic_roles_catalog_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."v1_basic_roles_catalog" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_post_tags
-- ----------------------------
ALTER TABLE "public"."v1_biz_post_tags" ADD CONSTRAINT "v1_biz_post_tags_post_id_v1_biz_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."v1_biz_posts" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_post_tags" ADD CONSTRAINT "v1_biz_post_tags_tag_id_v1_basic_tags_id_fk" FOREIGN KEY ("tag_id") REFERENCES "public"."v1_basic_tags" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_posts
-- ----------------------------
ALTER TABLE "public"."v1_biz_posts" ADD CONSTRAINT "v1_biz_posts_author_user_id_v1_biz_users_id_fk" FOREIGN KEY ("author_user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_posts" ADD CONSTRAINT "v1_biz_posts_board_id_v1_biz_boards_id_fk" FOREIGN KEY ("board_id") REFERENCES "public"."v1_biz_boards" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_reports
-- ----------------------------
ALTER TABLE "public"."v1_biz_reports" ADD CONSTRAINT "v1_biz_reports_handled_by_v1_biz_users_id_fk" FOREIGN KEY ("handled_by") REFERENCES "public"."v1_biz_users" ("id") ON DELETE SET NULL ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_reports" ADD CONSTRAINT "v1_biz_reports_reporter_user_id_v1_biz_users_id_fk" FOREIGN KEY ("reporter_user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_trust_scores
-- ----------------------------
ALTER TABLE "public"."v1_biz_trust_scores" ADD CONSTRAINT "v1_biz_trust_scores_company_id_v1_basic_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."v1_basic_companies" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_trust_scores" ADD CONSTRAINT "v1_biz_trust_scores_post_id_v1_biz_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."v1_biz_posts" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_trust_scores" ADD CONSTRAINT "v1_biz_trust_scores_reviewed_by_v1_biz_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."v1_biz_users" ("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_user_follows
-- ----------------------------
ALTER TABLE "public"."v1_biz_user_follows" ADD CONSTRAINT "v1_biz_user_follows_user_id_v1_biz_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_user_preference_boards
-- ----------------------------
ALTER TABLE "public"."v1_biz_user_preference_boards" ADD CONSTRAINT "v1_biz_user_preference_boards_board_id_v1_biz_boards_id_fk" FOREIGN KEY ("board_id") REFERENCES "public"."v1_biz_boards" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_user_preference_boards" ADD CONSTRAINT "v1_biz_user_preference_boards_user_id_v1_biz_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_user_preference_circles
-- ----------------------------
ALTER TABLE "public"."v1_biz_user_preference_circles" ADD CONSTRAINT "v1_biz_user_preference_circles_circle_id_v1_biz_circles_id_fk" FOREIGN KEY ("circle_id") REFERENCES "public"."v1_biz_circles" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_user_preference_circles" ADD CONSTRAINT "v1_biz_user_preference_circles_user_id_v1_biz_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_user_preference_companies
-- ----------------------------
ALTER TABLE "public"."v1_biz_user_preference_companies" ADD CONSTRAINT "v1_biz_user_preference_companies_user_id_v1_biz_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_user_preference_industries
-- ----------------------------
ALTER TABLE "public"."v1_biz_user_preference_industries" ADD CONSTRAINT "v1_biz_user_preference_industries_user_id_v1_biz_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_user_preference_regions
-- ----------------------------
ALTER TABLE "public"."v1_biz_user_preference_regions" ADD CONSTRAINT "v1_biz_user_preference_regions_region_id_v1_basic_regions_id_fk" FOREIGN KEY ("region_id") REFERENCES "public"."v1_basic_regions" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_biz_user_preference_regions" ADD CONSTRAINT "v1_biz_user_preference_regions_user_id_v1_biz_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_user_preference_roles
-- ----------------------------
ALTER TABLE "public"."v1_biz_user_preference_roles" ADD CONSTRAINT "v1_biz_user_preference_roles_user_id_v1_biz_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_biz_user_preferences
-- ----------------------------
ALTER TABLE "public"."v1_biz_user_preferences" ADD CONSTRAINT "v1_biz_user_preferences_user_id_v1_biz_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_sys_announcements
-- ----------------------------
ALTER TABLE "public"."v1_sys_announcements" ADD CONSTRAINT "v1_sys_announcements_created_by_v1_biz_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."v1_biz_users" ("id") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_sys_audit_logs
-- ----------------------------
ALTER TABLE "public"."v1_sys_audit_logs" ADD CONSTRAINT "v1_sys_audit_logs_actor_user_id_v1_biz_users_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_sys_cron_task_logs
-- ----------------------------
ALTER TABLE "public"."v1_sys_cron_task_logs" ADD CONSTRAINT "v1_sys_cron_task_logs_task_id_v1_sys_cron_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."v1_sys_cron_tasks" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_sys_role_permissions
-- ----------------------------
ALTER TABLE "public"."v1_sys_role_permissions" ADD CONSTRAINT "v1_sys_role_permissions_permission_id_v1_sys_permissions_id_fk" FOREIGN KEY ("permission_id") REFERENCES "public"."v1_sys_permissions" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_sys_role_permissions" ADD CONSTRAINT "v1_sys_role_permissions_role_id_v1_sys_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."v1_sys_roles" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table v1_sys_user_roles
-- ----------------------------
ALTER TABLE "public"."v1_sys_user_roles" ADD CONSTRAINT "v1_sys_user_roles_assigned_by_v1_biz_users_id_fk" FOREIGN KEY ("assigned_by") REFERENCES "public"."v1_biz_users" ("id") ON DELETE SET NULL ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_sys_user_roles" ADD CONSTRAINT "v1_sys_user_roles_role_id_v1_sys_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."v1_sys_roles" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "public"."v1_sys_user_roles" ADD CONSTRAINT "v1_sys_user_roles_user_id_v1_biz_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."v1_biz_users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
