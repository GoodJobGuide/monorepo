import { index, jsonb, pgTable, uniqueIndex, varchar } from 'drizzle-orm/pg-core'

import { v1Posts } from './content'
import { v1Users } from './identity'
import {
  bigIntId,
  bigIntRef,
  boolField,
  createdAt,
  intField,
  longText,
  nameField,
  nullableTimestamp,
  updatedAt,
  uuidRef,
} from './shared'

export const v1AiSummaries = pgTable('v1_biz_ai_summaries', {
  id: bigIntId(),
  postId: uuidRef('post_id').notNull().references(() => v1Posts.id, { onDelete: 'cascade' }),
  summary: longText('summary'),
  keyPoints: jsonb('key_points').$type<string[]>(),
  dimensions: jsonb('dimensions').$type<Record<string, number>>(),
  qualityLabel: varchar('quality_label', { length: 50 }),
  contentFingerprint: varchar('content_fingerprint', { length: 64 }).notNull(),
  model: varchar('model', { length: 50 }).notNull(),
  tokenUsage: intField('token_usage'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  postIdUnique: uniqueIndex('v1_ai_summaries_post_id_unique').on(table.postId),
}))

export const v1AiAggregations = pgTable('v1_biz_ai_aggregations', {
  id: bigIntId(),
  targetType: varchar('target_type', { length: 20 }).notNull().default('board'),
  targetId: bigIntRef('target_id').notNull(),
  periodType: varchar('period_type', { length: 20 }).notNull(),
  periodStart: nullableTimestamp('period_start'),
  periodEnd: nullableTimestamp('period_end'),
  summary: longText('summary'),
  hotTopics: jsonb('hot_topics').$type<Array<{ title: string, count: number, summary: string }>>(),
  trendAnalysis: jsonb('trend_analysis').$type<Record<string, unknown>>(),
  stats: jsonb('stats').$type<Record<string, number>>(),
  contentFingerprint: varchar('content_fingerprint', { length: 64 }).notNull(),
  model: varchar('model', { length: 50 }).notNull(),
  tokenUsage: intField('token_usage'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  targetPeriodUnique: uniqueIndex('v1_ai_aggregations_target_period_unique').on(
    table.targetType,
    table.targetId,
    table.periodType,
  ),
}))

export const v1AiDeepAnalyses = pgTable('v1_biz_ai_deep_analyses', {
  id: bigIntId(),
  postId: uuidRef('post_id').notNull().references(() => v1Posts.id, { onDelete: 'cascade' }),
  requestedBy: bigIntRef('requested_by').references(() => v1Users.id, { onDelete: 'set null' }),
  searchResults: jsonb('search_results').$type<Array<{ url: string, title: string, snippet: string }>>(),
  verification: jsonb('verification').$type<Array<{
    point: string
    result: 'confirmed' | 'partially_confirmed' | 'unconfirmed' | 'contradicted'
    evidence: string
  }>>(),
  credibilityScore: intField('credibility_score'),
  boardStrategy: varchar('board_strategy', { length: 30 }),
  contentFingerprint: varchar('content_fingerprint', { length: 64 }).notNull(),
  model: varchar('model', { length: 50 }).notNull(),
  tokenUsage: intField('token_usage'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  postIdUnique: uniqueIndex('v1_ai_deep_analyses_post_id_unique').on(table.postId),
}))

export const v1AiPromptTemplates = pgTable('v1_sys_ai_prompt_templates', {
  id: bigIntId(),
  key: varchar('key', { length: 100 }).notNull(),
  name: nameField(),
  category: varchar('category', { length: 30 }).notNull(),
  targetType: varchar('target_type', { length: 20 }),
  targetId: bigIntRef('target_id'),
  systemPrompt: longText('system_prompt'),
  userPromptTemplate: longText('user_prompt_template'),
  outputSchema: jsonb('output_schema').$type<Record<string, unknown>>(),
  dimensions: jsonb('dimensions').$type<Array<{ key: string, label: string, description: string }>>(),
  isActive: boolField('is_active', true),
  version: intField('version', 1),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  keyUnique: uniqueIndex('v1_ai_prompt_templates_key_unique').on(table.key),
  categoryIndex: index('v1_ai_prompt_templates_category_idx').on(table.category),
}))

export const v1AiUsageLogs = pgTable('v1_biz_ai_usage_logs', {
  id: bigIntId(),
  category: varchar('category', { length: 30 }).notNull(),
  targetId: varchar('target_id', { length: 50 }),
  requestedBy: bigIntRef('requested_by').references(() => v1Users.id, { onDelete: 'set null' }),
  model: varchar('model', { length: 50 }).notNull(),
  provider: varchar('provider', { length: 30 }).notNull(),
  inputTokens: intField('input_tokens'),
  outputTokens: intField('output_tokens'),
  latencyMs: intField('latency_ms'),
  success: boolField('success', true),
  errorMessage: longText('error_message'),
  createdAt: createdAt(),
}, table => ({
  categoryIndex: index('v1_ai_usage_logs_category_idx').on(table.category),
  createdAtIndex: index('v1_ai_usage_logs_created_at_idx').on(table.createdAt),
}))
