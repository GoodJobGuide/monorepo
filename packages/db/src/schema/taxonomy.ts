import type { AnyPgColumn } from 'drizzle-orm/pg-core'
import { index, jsonb, pgTable, primaryKey, uniqueIndex, varchar } from 'drizzle-orm/pg-core'

import { v1Users } from './identity'
import {
  bigIntId,
  bigIntRef,
  boardStatusEnum,
  boolField,
  channelStatusEnum,
  circleRegionRelationEnum,
  circleStatusEnum,
  communityVisibilityEnum,
  createdAt,
  intField,
  joinPolicyEnum,
  longText,
  metadataField,
  nameField,
  nullableTimestamp,
  reviewStatusEnum,
  shortText,
  slugField,
  trustStatusEnum,
  updatedAt,
  visibilityModeEnum,
} from './shared'

export const v1Regions = pgTable('v1_basic_regions', {
  id: bigIntId(),
  name: nameField(),
  slug: slugField(),
  parentId: bigIntRef('parent_id').references((): AnyPgColumn => v1Regions.id, { onDelete: 'set null' }),
  level: varchar('level', { length: 32 }).notNull(),
  code: varchar('code', { length: 64 }),
  sortOrder: intField('sort_order'),
  isActive: boolField('is_active', true),
  metadata: metadataField(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  slugUnique: uniqueIndex('v1_regions_slug_unique').on(table.slug),
  parentIndex: index('v1_regions_parent_idx').on(table.parentId),
}))

export const v1RegionI18n = pgTable('v1_basic_region_i18n', {
  regionId: bigIntRef('region_id').notNull().references(() => v1Regions.id, { onDelete: 'cascade' }),
  languageCode: varchar('language_code', { length: 16 }).notNull(),
  name: nameField(),
  description: longText('description'),
  aliases: jsonb('aliases').$type<string[]>().default([]).notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  pk: primaryKey({ columns: [table.regionId, table.languageCode], name: 'v1_region_i18n_pk' }),
  languageNameIndex: index('v1_region_i18n_lang_name_idx').on(table.languageCode, table.name),
}))

export const v1Industries = pgTable('v1_basic_industries', {
  id: bigIntId(),
  name: nameField(),
  slug: slugField(),
  parentId: bigIntRef('parent_id').references((): AnyPgColumn => v1Industries.id, { onDelete: 'set null' }),
  sortOrder: intField('sort_order'),
  isActive: boolField('is_active', true),
  metadata: metadataField(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  slugUnique: uniqueIndex('v1_industries_slug_unique').on(table.slug),
  parentIndex: index('v1_industries_parent_idx').on(table.parentId),
}))

export const v1IndustryI18n = pgTable('v1_basic_industry_i18n', {
  industryId: bigIntRef('industry_id').notNull().references(() => v1Industries.id, { onDelete: 'cascade' }),
  languageCode: varchar('language_code', { length: 16 }).notNull(),
  name: nameField(),
  description: longText('description'),
  aliases: jsonb('aliases').$type<string[]>().default([]).notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  pk: primaryKey({ columns: [table.industryId, table.languageCode], name: 'v1_industry_i18n_pk' }),
  languageNameIndex: index('v1_industry_i18n_lang_name_idx').on(table.languageCode, table.name),
}))

export const v1RolesCatalog = pgTable('v1_basic_roles_catalog', {
  id: bigIntId(),
  name: nameField(),
  slug: slugField(),
  parentId: bigIntRef('parent_id').references((): AnyPgColumn => v1RolesCatalog.id, { onDelete: 'set null' }),
  sortOrder: intField('sort_order'),
  isActive: boolField('is_active', true),
  metadata: metadataField(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  slugUnique: uniqueIndex('v1_roles_catalog_slug_unique').on(table.slug),
  parentIndex: index('v1_roles_catalog_parent_idx').on(table.parentId),
}))

export const v1RolesCatalogI18n = pgTable('v1_basic_roles_catalog_i18n', {
  roleId: bigIntRef('role_id').notNull().references(() => v1RolesCatalog.id, { onDelete: 'cascade' }),
  languageCode: varchar('language_code', { length: 16 }).notNull(),
  name: nameField(),
  description: longText('description'),
  aliases: jsonb('aliases').$type<string[]>().default([]).notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  pk: primaryKey({ columns: [table.roleId, table.languageCode], name: 'v1_roles_catalog_i18n_pk' }),
  languageNameIndex: index('v1_roles_catalog_i18n_lang_name_idx').on(table.languageCode, table.name),
}))

export const v1Companies = pgTable('v1_basic_companies', {
  id: bigIntId(),
  name: nameField('name', 200),
  slug: slugField(),
  legalName: shortText('legal_name', 200),
  website: shortText('website', 255),
  logoUrl: shortText('logo_url', 512),
  summary: longText('summary'),
  trustStatus: trustStatusEnum('trust_status').default('unknown').notNull(),
  isActive: boolField('is_active', true),
  metadata: metadataField(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  slugUnique: uniqueIndex('v1_companies_slug_unique').on(table.slug),
}))

export const v1CompanyI18n = pgTable('v1_basic_company_i18n', {
  companyId: bigIntRef('company_id').notNull().references(() => v1Companies.id, { onDelete: 'cascade' }),
  languageCode: varchar('language_code', { length: 16 }).notNull(),
  name: nameField('name', 200),
  description: longText('description'),
  aliases: jsonb('aliases').$type<string[]>().default([]).notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  pk: primaryKey({ columns: [table.companyId, table.languageCode], name: 'v1_company_i18n_pk' }),
  languageNameIndex: index('v1_company_i18n_lang_name_idx').on(table.languageCode, table.name),
}))

export const v1Boards = pgTable('v1_biz_boards', {
  id: bigIntId(),
  name: nameField(),
  slug: slugField(),
  description: longText('description'),
  speakingMode: visibilityModeEnum('speaking_mode').notNull(),
  status: boardStatusEnum('status').default('draft').notNull(),
  allowPosting: boolField('allow_posting', true),
  allowCommenting: boolField('allow_commenting', true),
  allowExternalLinks: boolField('allow_external_links', false),
  allowAttachments: boolField('allow_attachments', true),
  requireManualReview: boolField('require_manual_review', false),
  isFixed: boolField('is_fixed', true),
  color: shortText('color', 16),
  icon: shortText('icon', 128),
  sortOrder: intField('sort_order'),
  createdBy: bigIntRef('created_by').references(() => v1Users.id, { onDelete: 'set null' }),
  metadata: metadataField(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  slugUnique: uniqueIndex('v1_boards_slug_unique').on(table.slug),
  statusIndex: index('v1_boards_status_idx').on(table.status),
}))

export const v1BoardApplications = pgTable('v1_biz_board_applications', {
  id: bigIntId(),
  applicantUserId: bigIntRef('applicant_user_id')
    .notNull()
    .references(() => v1Users.id, { onDelete: 'cascade' }),
  boardName: nameField('board_name'),
  boardSlug: slugField('board_slug'),
  proposedSpeakingMode: visibilityModeEnum('proposed_speaking_mode').notNull(),
  reason: longText('reason'),
  status: reviewStatusEnum('status').default('pending').notNull(),
  reviewedBy: bigIntRef('reviewed_by').references(() => v1Users.id, { onDelete: 'set null' }),
  reviewedAt: nullableTimestamp('reviewed_at'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  applicantIndex: index('v1_board_applications_applicant_idx').on(table.applicantUserId),
}))

export const v1CircleThemes = pgTable('v1_basic_circle_themes', {
  id: bigIntId(),
  name: nameField(),
  slug: slugField(),
  icon: shortText('icon', 128),
  sortOrder: intField('sort_order'),
  isActive: boolField('is_active', true),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  slugUnique: uniqueIndex('v1_circle_themes_slug_unique').on(table.slug),
}))

export const v1Circles = pgTable('v1_biz_circles', {
  id: bigIntId(),
  name: nameField(),
  slug: slugField(),
  description: longText('description'),
  themeId: bigIntRef('theme_id').notNull().references(() => v1CircleThemes.id, { onDelete: 'restrict' }),
  status: circleStatusEnum('status').default('active').notNull(),
  visibility: communityVisibilityEnum('visibility').default('public').notNull(),
  joinPolicy: joinPolicyEnum('join_policy').default('open').notNull(),
  allowChannels: boolField('allow_channels', true),
  allowPosting: boolField('allow_posting', true),
  allowCommenting: boolField('allow_commenting', true),
  requireManualReview: boolField('require_manual_review', false),
  color: shortText('color', 16),
  icon: shortText('icon', 128),
  sortOrder: intField('sort_order'),
  ownerUserId: bigIntRef('owner_user_id').references(() => v1Users.id, { onDelete: 'set null' }),
  createdBy: bigIntRef('created_by').references(() => v1Users.id, { onDelete: 'set null' }),
  reviewedBy: bigIntRef('reviewed_by').references(() => v1Users.id, { onDelete: 'set null' }),
  reviewedAt: nullableTimestamp('reviewed_at'),
  metadata: metadataField(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  slugUnique: uniqueIndex('v1_circles_slug_unique').on(table.slug),
  statusIndex: index('v1_circles_status_idx').on(table.status),
  ownerIndex: index('v1_circles_owner_idx').on(table.ownerUserId),
}))

export const v1CircleChannels = pgTable('v1_biz_circle_channels', {
  id: bigIntId(),
  circleId: bigIntRef('circle_id').notNull().references(() => v1Circles.id, { onDelete: 'cascade' }),
  name: nameField(),
  slug: slugField(),
  description: longText('description'),
  status: channelStatusEnum('status').default('active').notNull(),
  visibility: communityVisibilityEnum('visibility').default('public').notNull(),
  joinPolicy: joinPolicyEnum('join_policy').default('open').notNull(),
  allowPosting: boolField('allow_posting', true),
  allowCommenting: boolField('allow_commenting', true),
  requireManualReview: boolField('require_manual_review', false),
  sortOrder: intField('sort_order'),
  createdBy: bigIntRef('created_by').references(() => v1Users.id, { onDelete: 'set null' }),
  metadata: metadataField(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  circleIndex: index('v1_circle_channels_circle_idx').on(table.circleId, table.status),
  circleSlugUnique: uniqueIndex('v1_circle_channels_circle_slug_unique').on(table.circleId, table.slug),
}))

export const v1CircleRegions = pgTable('v1_biz_circle_regions', {
  circleId: bigIntRef('circle_id').notNull().references(() => v1Circles.id, { onDelete: 'cascade' }),
  regionId: bigIntRef('region_id').notNull().references(() => v1Regions.id, { onDelete: 'cascade' }),
  relation: circleRegionRelationEnum('relation').default('primary').notNull(),
  createdAt: createdAt(),
}, table => ({
  pk: primaryKey({ columns: [table.circleId, table.regionId], name: 'v1_circle_regions_pk' }),
  regionRelationIndex: index('v1_circle_regions_region_relation_idx').on(table.regionId, table.relation),
}))

export const v1Tags = pgTable('v1_basic_tags', {
  id: bigIntId(),
  name: nameField(),
  slug: slugField(),
  description: longText('description'),
  sortOrder: intField('sort_order'),
  isActive: boolField('is_active', true),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  slugUnique: uniqueIndex('v1_tags_slug_unique').on(table.slug),
}))

export const v1TagI18n = pgTable('v1_basic_tag_i18n', {
  tagId: bigIntRef('tag_id').notNull().references(() => v1Tags.id, { onDelete: 'cascade' }),
  languageCode: varchar('language_code', { length: 16 }).notNull(),
  name: nameField(),
  description: longText('description'),
  aliases: jsonb('aliases').$type<string[]>().default([]).notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  pk: primaryKey({ columns: [table.tagId, table.languageCode], name: 'v1_tag_i18n_pk' }),
  languageNameIndex: index('v1_tag_i18n_lang_name_idx').on(table.languageCode, table.name),
}))

export const v1SystemConfigs = pgTable('v1_sys_system_configs', {
  id: bigIntId(),
  key: varchar('key', { length: 128 }).notNull(),
  value: longText('value'),
  description: longText('description'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  keyUnique: uniqueIndex('v1_system_configs_key_unique').on(table.key),
}))

export const v1DictItems = pgTable('v1_sys_dict_items', {
  id: bigIntId(),
  dictType: varchar('dict_type', { length: 64 }).notNull(),
  label: nameField('label'),
  value: varchar('value', { length: 128 }).notNull(),
  sortOrder: intField('sort_order'),
  isActive: boolField('is_active', true),
  metadata: metadataField(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  dictTypeValueUnique: uniqueIndex('v1_dict_items_type_value_unique').on(table.dictType, table.value),
}))

export const v1CompanyRegions = pgTable('v1_basic_company_regions', {
  companyId: bigIntRef('company_id').notNull().references(() => v1Companies.id, { onDelete: 'cascade' }),
  regionId: bigIntRef('region_id').notNull().references(() => v1Regions.id, { onDelete: 'cascade' }),
  createdAt: createdAt(),
}, table => ({
  pk: primaryKey({ columns: [table.companyId, table.regionId], name: 'v1_company_regions_pk' }),
}))

export const v1CompanyIndustries = pgTable('v1_basic_company_industries', {
  companyId: bigIntRef('company_id').notNull().references(() => v1Companies.id, { onDelete: 'cascade' }),
  industryId: bigIntRef('industry_id')
    .notNull()
    .references(() => v1Industries.id, { onDelete: 'cascade' }),
  createdAt: createdAt(),
}, table => ({
  pk: primaryKey({
    columns: [table.companyId, table.industryId],
    name: 'v1_company_industries_pk',
  }),
}))
