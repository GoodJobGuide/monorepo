import type { DatabaseClient } from '../client'
import { and, asc, desc, eq, gte, ilike, inArray, isNull, notInArray, or, sql } from 'drizzle-orm'

import {
  v1AnonymousIdentities,
  v1Boards,
  v1CircleChannels,
  v1CircleMembers,
  v1Circles,
  v1Companies,
  v1Industries,
  v1PostAttachments,
  v1PostCircles,
  v1PostComments,
  v1PostCompanies,
  v1PostIndustries,
  v1PostRegions,
  v1Posts,
  v1PostTags,
  v1Regions,
  v1Reports,
  v1SystemConfigs,
  v1Tags,
  v1UserBlocks,
  v1UserFollows,
  v1Users,
} from '../schema'
import { loadIndustryTranslations, loadRegionTranslations, loadTagTranslations } from './language'

const communityConfigKeys = [
  'board_application_enabled',
  'default_industry_limit',
  'default_region_limit',
  'protection_mode_default',
  'site_name',
] as const

export interface CommunityBootstrapBoard {
  id: string
  color: string | null
  description: string | null
  icon: string | null
  name: string
  slug: string
  sortOrder: number
  speakingMode: 'anonymous' | 'public'
}

export interface CommunityTaxonomyItem {
  code: string | null
  id: string
  level: string | null
  name: string
  parentId: string | null
  slug: string
  sortOrder: number
}

export interface CommunityBootstrapData {
  boards: CommunityBootstrapBoard[]
  features: {
    boardApplicationEnabled: boolean
    protectionModeDefault: boolean
  }
  industries: CommunityTaxonomyItem[]
  regions: CommunityTaxonomyItem[]
  siteName: string
  userPreferenceLimits: {
    industries: number
    regions: number
  }
}

export interface CommunityFeedItem {
  anonymousIdentityId: string | null
  author: {
    avatarUrl: string | null
    displayName: string
    isAnonymous: boolean
    userId: string | null
    username: string | null
  }
  board: CommunityBootstrapBoard
  commentCount: number
  coverUrl: string | null
  excerpt: string | null
  favoriteCount: number
  id: string
  industries: CommunityTaxonomyItem[]
  lastCommentAt: string | null
  metadata: Record<string, unknown> | null
  publishedAt: string | null
  reactionCount: number
  dislikeCount: number
  regions: CommunityTaxonomyItem[]
  tags: CommunityTaxonomyItem[]
  speakingMode: 'anonymous' | 'public'
  title: string
  trustScore: number
  trustStatus: 'unknown' | 'low' | 'medium' | 'high' | 'verified'
  viewCount: number
}

export interface CommunityPostComment {
  anonymousIdentityId: string | null
  author: CommunityFeedItem['author']
  content: string
  createdAt: string
  dislikeCount: number
  id: string
  parentCommentId: string | null
  reactionCount: number
  speakingMode: 'anonymous' | 'public'
}

export interface CommunityPostCircleInfo {
  channels: Array<{
    id: string
    name: string
    slug: string
  }>
  color: string | null
  description: string | null
  icon: string | null
  id: string
  memberCount: number
  name: string
  slug: string
}

export interface CommunityPostDetail extends CommunityFeedItem {
  circle: CommunityPostCircleInfo | null
  comments: CommunityPostComment[]
  content: string
}

export interface UserFeedExclusions {
  excludePostIds: string[]
  excludeAuthorUserIds: bigint[]
}

export interface ListPublishedPostsOptions {
  authorUserId?: bigint | undefined
  boardSlug?: string | undefined
  circleSlug?: string | undefined
  companySlug?: string | undefined
  currentUserId?: bigint | undefined
  exclusions?: UserFeedExclusions | undefined
  featuredOnly?: boolean | undefined
  industrySlug?: string | undefined
  industrySlugs?: string[] | undefined
  languageCode?: string | null | undefined
  limit?: number | undefined
  offset?: number | undefined
  orderBy?: 'active' | 'hot' | 'latest' | undefined
  postIds?: string[] | undefined
  publishedAfter?: Date | undefined
  protectionModeEnabled?: boolean | undefined
  regionSlug?: string | undefined
  regionSlugs?: string[] | undefined
  search?: string | undefined
  speakingMode?: 'anonymous' | 'public' | undefined
  tagSlug?: string | undefined
}

/**
 * Fetch user-specific feed exclusions (reported/hidden posts + blocked users).
 * Designed to be cached separately from the feed itself.
 */
export async function getUserFeedExclusions(
  db: DatabaseClient,
  userId: bigint,
): Promise<UserFeedExclusions> {
  const [reportedPosts, hiddenPosts, blockedUsers] = await Promise.all([
    db.select({ targetId: v1Reports.targetId })
      .from(v1Reports)
      .where(and(
        eq(v1Reports.reporterUserId, userId),
        eq(v1Reports.targetType, 'post'),
      )),
    db.select({ targetId: v1UserFollows.targetId })
      .from(v1UserFollows)
      .where(and(
        eq(v1UserFollows.userId, userId),
        eq(v1UserFollows.targetType, 'post_hide'),
      )),
    db.select({ blockedUserId: v1UserBlocks.blockedUserId })
      .from(v1UserBlocks)
      .where(eq(v1UserBlocks.userId, userId)),
  ])

  return {
    excludeAuthorUserIds: blockedUsers.map(b => b.blockedUserId),
    excludePostIds: [...new Set([
      ...reportedPosts.map(r => r.targetId),
      ...hiddenPosts.map(h => h.targetId),
    ])],
  }
}

function parseBoolean(value: string | null | undefined, fallback: boolean) {
  if (value === 'true')
    return true

  if (value === 'false')
    return false

  return fallback
}

function parseNumber(value: string | null | undefined, fallback: number) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

export async function listActiveRegions(
  db: DatabaseClient,
  options: {
    languageCode?: string | null | undefined
  } = {},
): Promise<CommunityTaxonomyItem[]> {
  const regions = await db
    .select({
      code: v1Regions.code,
      id: v1Regions.id,
      level: v1Regions.level,
      name: v1Regions.name,
      parentId: v1Regions.parentId,
      slug: v1Regions.slug,
      sortOrder: v1Regions.sortOrder,
    })
    .from(v1Regions)
    .where(eq(v1Regions.isActive, true))
    .orderBy(asc(v1Regions.sortOrder), asc(v1Regions.id))

  const translations = await loadRegionTranslations(
    db,
    regions.map(region => region.id),
    options.languageCode,
  )

  return regions.map(region => ({
    code: region.code,
    id: region.id.toString(),
    level: region.level,
    name: translations.get(region.id.toString())?.name ?? region.name,
    parentId: region.parentId?.toString() ?? null,
    slug: region.slug,
    sortOrder: region.sortOrder,
  }))
}

export async function listActiveIndustries(
  db: DatabaseClient,
  options: {
    languageCode?: string | null | undefined
  } = {},
): Promise<CommunityTaxonomyItem[]> {
  const industries = await db
    .select({
      code: sql<string | null>`null`,
      id: v1Industries.id,
      level: sql<string | null>`null`,
      name: v1Industries.name,
      parentId: v1Industries.parentId,
      slug: v1Industries.slug,
      sortOrder: v1Industries.sortOrder,
    })
    .from(v1Industries)
    .where(eq(v1Industries.isActive, true))
    .orderBy(asc(v1Industries.sortOrder), asc(v1Industries.id))

  const translations = await loadIndustryTranslations(
    db,
    industries.map(industry => industry.id),
    options.languageCode,
  )

  return industries.map(industry => ({
    code: industry.code,
    id: industry.id.toString(),
    level: industry.level,
    name: translations.get(industry.id.toString())?.name ?? industry.name,
    parentId: industry.parentId?.toString() ?? null,
    slug: industry.slug,
    sortOrder: industry.sortOrder,
  }))
}

export async function listActiveBoards(db: DatabaseClient): Promise<CommunityBootstrapBoard[]> {
  const boards = await db
    .select({
      color: v1Boards.color,
      description: v1Boards.description,
      icon: v1Boards.icon,
      id: v1Boards.id,
      name: v1Boards.name,
      slug: v1Boards.slug,
      sortOrder: v1Boards.sortOrder,
      speakingMode: v1Boards.speakingMode,
    })
    .from(v1Boards)
    .where(eq(v1Boards.status, 'active'))
    .orderBy(asc(v1Boards.sortOrder), asc(v1Boards.id))

  return boards.map(board => ({
    color: board.color,
    description: board.description,
    icon: board.icon,
    id: board.id.toString(),
    name: board.name,
    slug: board.slug,
    sortOrder: board.sortOrder,
    speakingMode: board.speakingMode,
  }))
}

function intersectPostIds(current: Set<string> | null, next: string[]) {
  if (current === null) {
    return new Set(next)
  }

  const output = new Set<string>()
  for (const postId of next) {
    if (current.has(postId)) {
      output.add(postId)
    }
  }
  return output
}

async function resolveFilteredPostIds(db: DatabaseClient, options: ListPublishedPostsOptions) {
  // Build all filter queries in parallel instead of sequential DB round-trips
  type FilterTask = Promise<string[]>
  const tasks: FilterTask[] = []

  // Region filter — single subquery instead of 2 separate queries
  if (options.regionSlug || (options.regionSlugs && options.regionSlugs.length > 0)) {
    const targetRegionSlugs = options.regionSlug
      ? [options.regionSlug]
      : [...new Set((options.regionSlugs ?? []).map(item => item.trim()).filter(Boolean))]

    if (targetRegionSlugs.length === 0) {
      return []
    }

    tasks.push(
      db.select({ postId: v1PostRegions.postId })
        .from(v1PostRegions)
        .innerJoin(v1Regions, eq(v1Regions.id, v1PostRegions.regionId))
        .where(inArray(v1Regions.slug, targetRegionSlugs))
        .then(rows => rows.map(r => r.postId)),
    )
  }

  // Industry filter — single subquery
  if (options.industrySlug || (options.industrySlugs && options.industrySlugs.length > 0)) {
    const targetIndustrySlugs = options.industrySlug
      ? [options.industrySlug]
      : [...new Set((options.industrySlugs ?? []).map(item => item.trim()).filter(Boolean))]

    if (targetIndustrySlugs.length === 0) {
      return []
    }

    tasks.push(
      db.select({ postId: v1PostIndustries.postId })
        .from(v1PostIndustries)
        .innerJoin(v1Industries, eq(v1Industries.id, v1PostIndustries.industryId))
        .where(inArray(v1Industries.slug, targetIndustrySlugs))
        .then(rows => rows.map(r => r.postId)),
    )
  }

  // Company filter — single subquery
  if (options.companySlug) {
    tasks.push(
      db.select({ postId: v1PostCompanies.postId })
        .from(v1PostCompanies)
        .innerJoin(v1Companies, eq(v1Companies.id, v1PostCompanies.companyId))
        .where(eq(v1Companies.slug, options.companySlug))
        .then(rows => rows.map(r => r.postId)),
    )
  }

  // Circle filter — single subquery
  if (options.circleSlug) {
    tasks.push(
      db.select({ postId: v1PostCircles.postId })
        .from(v1PostCircles)
        .innerJoin(v1Circles, eq(v1Circles.id, v1PostCircles.circleId))
        .where(eq(v1Circles.slug, options.circleSlug))
        .then(rows => rows.map(r => r.postId)),
    )
  }

  // Tag filter — single subquery
  if (options.tagSlug) {
    tasks.push(
      db.select({ postId: v1PostTags.postId })
        .from(v1PostTags)
        .innerJoin(v1Tags, eq(v1Tags.id, v1PostTags.tagId))
        .where(eq(v1Tags.slug, options.tagSlug))
        .then(rows => rows.map(r => r.postId)),
    )
  }

  if (tasks.length === 0) {
    return null
  }

  // Execute all filter queries in parallel
  const results = await Promise.all(tasks)

  let postIds: Set<string> | null = null
  for (const ids of results) {
    postIds = intersectPostIds(postIds, ids)
  }

  return postIds ? [...postIds] : []
}

async function hydratePostTaxonomy(
  db: DatabaseClient,
  postIds: string[],
  options: {
    languageCode?: string | null | undefined
  } = {},
) {
  if (postIds.length === 0) {
    return {
      industriesByPostId: new Map<string, CommunityTaxonomyItem[]>(),
      regionsByPostId: new Map<string, CommunityTaxonomyItem[]>(),
      tagsByPostId: new Map<string, CommunityTaxonomyItem[]>(),
    }
  }

  const [regionRows, industryRows, tagRows] = await Promise.all([
    db.select({
      code: v1Regions.code,
      level: v1Regions.level,
      name: v1Regions.name,
      parentId: v1Regions.parentId,
      postId: v1PostRegions.postId,
      slug: v1Regions.slug,
      sortOrder: v1Regions.sortOrder,
      taxonomyId: v1Regions.id,
    })
      .from(v1PostRegions)
      .innerJoin(v1Regions, eq(v1Regions.id, v1PostRegions.regionId))
      .where(inArray(v1PostRegions.postId, postIds))
      .orderBy(asc(v1Regions.sortOrder), asc(v1Regions.id)),
    db.select({
      code: sql<string | null>`null`,
      level: sql<string | null>`null`,
      name: v1Industries.name,
      parentId: v1Industries.parentId,
      postId: v1PostIndustries.postId,
      slug: v1Industries.slug,
      sortOrder: v1Industries.sortOrder,
      taxonomyId: v1Industries.id,
    })
      .from(v1PostIndustries)
      .innerJoin(v1Industries, eq(v1Industries.id, v1PostIndustries.industryId))
      .where(inArray(v1PostIndustries.postId, postIds))
      .orderBy(asc(v1Industries.sortOrder), asc(v1Industries.id)),
    db.select({
      code: sql<string | null>`null`,
      level: sql<string | null>`null`,
      name: v1Tags.name,
      parentId: sql<bigint | null>`null`,
      postId: v1PostTags.postId,
      slug: v1Tags.slug,
      sortOrder: v1Tags.sortOrder,
      taxonomyId: v1Tags.id,
    })
      .from(v1PostTags)
      .innerJoin(v1Tags, eq(v1Tags.id, v1PostTags.tagId))
      .where(inArray(v1PostTags.postId, postIds))
      .orderBy(asc(v1Tags.sortOrder), asc(v1Tags.id)),
  ])

  const [regionTranslations, industryTranslations, tagTranslations] = await Promise.all([
    loadRegionTranslations(
      db,
      [...new Set(regionRows.map(row => row.taxonomyId))],
      options.languageCode,
    ),
    loadIndustryTranslations(
      db,
      [...new Set(industryRows.map(row => row.taxonomyId))],
      options.languageCode,
    ),
    loadTagTranslations(
      db,
      [...new Set(tagRows.map(row => row.taxonomyId))],
      options.languageCode,
    ),
  ])

  const regionsByPostId = new Map<string, CommunityTaxonomyItem[]>()
  const industriesByPostId = new Map<string, CommunityTaxonomyItem[]>()

  for (const row of regionRows) {
    const translation = regionTranslations.get(row.taxonomyId.toString())
    const item: CommunityTaxonomyItem = {
      code: row.code,
      id: row.taxonomyId.toString(),
      level: row.level,
      name: translation?.name ?? row.name,
      parentId: row.parentId?.toString() ?? null,
      slug: row.slug,
      sortOrder: row.sortOrder,
    }

    const items = regionsByPostId.get(row.postId) ?? []
    items.push(item)
    regionsByPostId.set(row.postId, items)
  }

  for (const row of industryRows) {
    const translation = industryTranslations.get(row.taxonomyId.toString())
    const item: CommunityTaxonomyItem = {
      code: row.code,
      id: row.taxonomyId.toString(),
      level: row.level,
      name: translation?.name ?? row.name,
      parentId: row.parentId?.toString() ?? null,
      slug: row.slug,
      sortOrder: row.sortOrder,
    }

    const items = industriesByPostId.get(row.postId) ?? []
    items.push(item)
    industriesByPostId.set(row.postId, items)
  }

  const tagsByPostId = new Map<string, CommunityTaxonomyItem[]>()

  for (const row of tagRows) {
    const translation = tagTranslations.get(row.taxonomyId.toString())
    const item: CommunityTaxonomyItem = {
      code: row.code,
      id: row.taxonomyId.toString(),
      level: row.level,
      name: translation?.name ?? row.name,
      parentId: row.parentId?.toString() ?? null,
      slug: row.slug,
      sortOrder: row.sortOrder,
    }

    const items = tagsByPostId.get(row.postId) ?? []
    items.push(item)
    tagsByPostId.set(row.postId, items)
  }

  return {
    industriesByPostId,
    regionsByPostId,
    tagsByPostId,
  }
}

async function getPostCoverMap(db: DatabaseClient, postIds: string[]) {
  if (postIds.length === 0) {
    return new Map<string, string>()
  }

  const rows = await db.select({
    fileUrl: v1PostAttachments.fileUrl,
    postId: v1PostAttachments.postId,
  })
    .from(v1PostAttachments)
    .where(and(
      inArray(v1PostAttachments.postId, postIds),
      isNull(v1PostAttachments.commentId),
    ))
    .orderBy(asc(v1PostAttachments.createdAt))

  const coverMap = new Map<string, string>()
  for (const row of rows) {
    if (!row.postId || coverMap.has(row.postId)) {
      continue
    }
    coverMap.set(row.postId, row.fileUrl)
  }
  return coverMap
}

function mapFeedItem(
  row: {
    anonymousId: string | null
    anonymousIdentityId: string | null
    authorAvatarUrl: string | null
    authorNickname: string | null
    authorUserId: bigint | null
    authorUsername: string | null
    boardColor: string | null
    boardDescription: string | null
    boardIcon: string | null
    boardId: bigint
    boardName: string
    boardSlug: string
    boardSortOrder: number
    boardSpeakingMode: 'anonymous' | 'public'
    commentCount: number
    excerpt: string | null
    favoriteCount: number
    id: string
    lastCommentAt: Date | null
    metadata: Record<string, unknown> | null
    publishedAt: Date | null
    reactionCount: number
    dislikeCount: number
    speakingMode: 'anonymous' | 'public'
    title: string
    trustScore: number
    trustStatus: 'unknown' | 'low' | 'medium' | 'high' | 'verified'
    viewCount: number
  },
  regions: CommunityTaxonomyItem[],
  industries: CommunityTaxonomyItem[],
  tags: CommunityTaxonomyItem[] = [],
  coverUrl: string | null = null,
): CommunityFeedItem {
  return {
    anonymousIdentityId: row.speakingMode === 'anonymous' ? (row.anonymousIdentityId ?? null) : null,
    author: {
      avatarUrl: row.speakingMode === 'anonymous' ? null : (row.authorAvatarUrl ?? null),
      displayName: row.speakingMode === 'anonymous' ? 'momo' : (row.authorNickname ?? '未知用户'),
      isAnonymous: row.speakingMode === 'anonymous',
      userId: row.speakingMode === 'anonymous' ? null : (row.authorUserId?.toString() ?? null),
      username: row.speakingMode === 'anonymous' ? null : (row.authorUsername ?? null),
    },
    board: {
      color: row.boardColor,
      description: row.boardDescription,
      icon: row.boardIcon,
      id: row.boardId.toString(),
      name: row.boardName,
      slug: row.boardSlug,
      sortOrder: row.boardSortOrder,
      speakingMode: row.boardSpeakingMode,
    },
    commentCount: row.commentCount,
    coverUrl,
    excerpt: row.excerpt,
    favoriteCount: row.favoriteCount,
    id: row.id,
    industries,
    lastCommentAt: row.lastCommentAt?.toISOString() ?? null,
    metadata: row.metadata,
    publishedAt: row.publishedAt?.toISOString() ?? null,
    reactionCount: row.reactionCount,
    dislikeCount: row.dislikeCount,
    regions,
    tags,
    speakingMode: row.speakingMode,
    title: row.title,
    trustScore: row.trustScore,
    trustStatus: row.trustStatus,
    viewCount: row.viewCount,
  }
}

export async function listPublishedPosts(
  db: DatabaseClient,
  options: ListPublishedPostsOptions = {},
): Promise<CommunityFeedItem[]> {
  const filteredPostIds = await resolveFilteredPostIds(db, options)
  if (filteredPostIds && filteredPostIds.length === 0) {
    return []
  }

  const limit = Math.min(Math.max(options.limit ?? 12, 1), 60)
  const offset = Math.max(options.offset ?? 0, 0)
  const filters = [eq(v1Posts.status, 'published')]

  if (options.boardSlug) {
    filters.push(eq(v1Boards.slug, options.boardSlug))
  }

  if (options.authorUserId) {
    filters.push(eq(v1Posts.authorUserId, options.authorUserId))
  }

  if (options.speakingMode) {
    filters.push(eq(v1Posts.speakingMode, options.speakingMode))
  }

  const normalizedSearch = options.search?.trim()
  if (normalizedSearch) {
    const searchText = `%${normalizedSearch}%`
    filters.push(or(
      ilike(v1Posts.title, searchText),
      ilike(v1Posts.excerpt, searchText),
      ilike(v1Posts.content, searchText),
    )!)
  }

  if (options.publishedAfter) {
    filters.push(gte(v1Posts.publishedAt, options.publishedAfter))
  }

  if (options.postIds && options.postIds.length > 0) {
    filters.push(inArray(v1Posts.id, options.postIds))
  }

  if (filteredPostIds) {
    filters.push(inArray(v1Posts.id, filteredPostIds))
  }

  if (options.featuredOnly) {
    filters.push(inArray(v1Posts.trustStatus, ['high', 'verified']))
  }

  if (options.protectionModeEnabled) {
    filters.push(inArray(v1Posts.trustStatus, ['medium', 'high', 'verified']))
  }

  // Exclude posts reported or hidden by current user, and posts from blocked users.
  // Prefer pre-fetched exclusions (cacheable); fall back to inline query.
  const exclusions = options.exclusions
    ?? (options.currentUserId ? await getUserFeedExclusions(db, options.currentUserId) : null)
  if (exclusions) {
    if (exclusions.excludePostIds.length > 0) {
      filters.push(notInArray(v1Posts.id, exclusions.excludePostIds))
    }
    if (exclusions.excludeAuthorUserIds.length > 0) {
      filters.push(notInArray(v1Posts.authorUserId, exclusions.excludeAuthorUserIds))
    }
  }

  const orderByLatest = [desc(v1Posts.publishedAt), desc(v1Posts.createdAt)] as const
  const orderByActive = [
    desc(sql`coalesce(${v1Posts.lastCommentAt}, ${v1Posts.publishedAt}, ${v1Posts.createdAt})`),
    desc(v1Posts.publishedAt),
    desc(v1Posts.createdAt),
  ] as const
  const orderByHot = [
    desc(v1Posts.reactionCount),
    desc(v1Posts.commentCount),
    desc(v1Posts.favoriteCount),
    desc(v1Posts.publishedAt),
    desc(v1Posts.createdAt),
  ] as const
  const orderByRules = options.orderBy === 'hot'
    ? orderByHot
    : options.orderBy === 'active'
      ? orderByActive
      : orderByLatest

  const rows = await db.select({
    anonymousId: v1AnonymousIdentities.anonymousId,
    anonymousIdentityId: v1Posts.anonymousIdentityId,
    authorAvatarUrl: v1Users.avatarUrl,
    authorNickname: v1Users.nickname,
    authorUserId: v1Posts.authorUserId,
    authorUsername: v1Users.username,
    boardColor: v1Boards.color,
    boardDescription: v1Boards.description,
    boardIcon: v1Boards.icon,
    boardId: v1Boards.id,
    boardName: v1Boards.name,
    boardSlug: v1Boards.slug,
    boardSortOrder: v1Boards.sortOrder,
    boardSpeakingMode: v1Boards.speakingMode,
    commentCount: v1Posts.commentCount,
    excerpt: v1Posts.excerpt,
    favoriteCount: v1Posts.favoriteCount,
    id: v1Posts.id,
    lastCommentAt: v1Posts.lastCommentAt,
    metadata: v1Posts.metadata,
    publishedAt: v1Posts.publishedAt,
    reactionCount: v1Posts.reactionCount,
    dislikeCount: v1Posts.dislikeCount,
    speakingMode: v1Posts.speakingMode,
    title: v1Posts.title,
    trustScore: v1Posts.trustScore,
    trustStatus: v1Posts.trustStatus,
    viewCount: v1Posts.viewCount,
  })
    .from(v1Posts)
    .innerJoin(v1Boards, eq(v1Boards.id, v1Posts.boardId))
    .leftJoin(v1Users, eq(v1Users.id, v1Posts.authorUserId))
    .leftJoin(v1AnonymousIdentities, eq(v1AnonymousIdentities.id, v1Posts.anonymousIdentityId))
    .where(filters.length === 1 ? filters[0] : and(...filters))
    .orderBy(...orderByRules)
    .offset(offset)
    .limit(limit)

  const postIds = rows.map(row => row.id)
  const [{ industriesByPostId, regionsByPostId, tagsByPostId }, coverMap] = await Promise.all([
    hydratePostTaxonomy(db, postIds, { languageCode: options.languageCode }),
    getPostCoverMap(db, postIds),
  ])

  return rows.map(row => mapFeedItem(
    row,
    regionsByPostId.get(row.id) ?? [],
    industriesByPostId.get(row.id) ?? [],
    tagsByPostId.get(row.id) ?? [],
    coverMap.get(row.id) ?? null,
  ))
}

export async function getPublishedPostDetail(
  db: DatabaseClient,
  postId: string,
  options: {
    currentUserId?: string | null | undefined
    languageCode?: string | null | undefined
  } = {},
): Promise<CommunityPostDetail | null> {
  // Allow author to view their own pending_review posts
  const statusFilter = options.currentUserId
    ? or(
        eq(v1Posts.status, 'published'),
        and(eq(v1Posts.status, 'pending_review'), eq(v1Posts.authorUserId, BigInt(options.currentUserId))),
      )
    : eq(v1Posts.status, 'published')

  const rows = await db.select({
    anonymousId: v1AnonymousIdentities.anonymousId,
    anonymousIdentityId: v1Posts.anonymousIdentityId,
    authorAvatarUrl: v1Users.avatarUrl,
    authorNickname: v1Users.nickname,
    authorUserId: v1Posts.authorUserId,
    authorUsername: v1Users.username,
    boardColor: v1Boards.color,
    boardDescription: v1Boards.description,
    boardIcon: v1Boards.icon,
    boardId: v1Boards.id,
    boardName: v1Boards.name,
    boardSlug: v1Boards.slug,
    boardSortOrder: v1Boards.sortOrder,
    boardSpeakingMode: v1Boards.speakingMode,
    commentCount: v1Posts.commentCount,
    content: v1Posts.content,
    excerpt: v1Posts.excerpt,
    favoriteCount: v1Posts.favoriteCount,
    id: v1Posts.id,
    lastCommentAt: v1Posts.lastCommentAt,
    metadata: v1Posts.metadata,
    publishedAt: v1Posts.publishedAt,
    reactionCount: v1Posts.reactionCount,
    dislikeCount: v1Posts.dislikeCount,
    speakingMode: v1Posts.speakingMode,
    title: v1Posts.title,
    trustScore: v1Posts.trustScore,
    trustStatus: v1Posts.trustStatus,
    viewCount: v1Posts.viewCount,
  })
    .from(v1Posts)
    .innerJoin(v1Boards, eq(v1Boards.id, v1Posts.boardId))
    .leftJoin(v1Users, eq(v1Users.id, v1Posts.authorUserId))
    .leftJoin(v1AnonymousIdentities, eq(v1AnonymousIdentities.id, v1Posts.anonymousIdentityId))
    .where(and(eq(v1Posts.id, postId), statusFilter))
    .limit(1)

  if (rows.length === 0) {
    return null
  }

  const row = rows[0]!
  const { industriesByPostId, regionsByPostId, tagsByPostId } = await hydratePostTaxonomy(db, [row.id], {
    languageCode: options.languageCode,
  })

  const comments = await db.select({
    anonymousId: v1AnonymousIdentities.anonymousId,
    anonymousIdentityId: v1PostComments.anonymousIdentityId,
    authorAvatarUrl: v1Users.avatarUrl,
    authorNickname: v1Users.nickname,
    authorUserId: v1PostComments.authorUserId,
    authorUsername: v1Users.username,
    content: v1PostComments.content,
    createdAt: v1PostComments.createdAt,
    id: v1PostComments.id,
    parentCommentId: v1PostComments.parentCommentId,
    reactionCount: v1PostComments.reactionCount,
    dislikeCount: v1PostComments.dislikeCount,
    speakingMode: v1PostComments.speakingMode,
  })
    .from(v1PostComments)
    .leftJoin(v1Users, eq(v1Users.id, v1PostComments.authorUserId))
    .leftJoin(v1AnonymousIdentities, eq(v1AnonymousIdentities.id, v1PostComments.anonymousIdentityId))
    .where(and(eq(v1PostComments.postId, postId), eq(v1PostComments.status, 'published')))
    .orderBy(asc(v1PostComments.createdAt))

  // Fetch circle info for this post
  const postCircleRows = await db.select({
    circleColor: v1Circles.color,
    circleDescription: v1Circles.description,
    circleIcon: v1Circles.icon,
    circleId: v1Circles.id,
    circleName: v1Circles.name,
    circleSlug: v1Circles.slug,
  })
    .from(v1PostCircles)
    .innerJoin(v1Circles, and(eq(v1Circles.id, v1PostCircles.circleId), eq(v1Circles.status, 'active')))
    .where(eq(v1PostCircles.postId, postId))
    .limit(1)

  let circle: {
    channels: Array<{
      id: string
      name: string
      slug: string
    }>
    color: string | null
    description: string | null
    icon: string | null
    id: string
    memberCount: number
    name: string
    slug: string
  } | null = null

  if (postCircleRows.length > 0) {
    const circleRow = postCircleRows[0]!

    const [memberCountResult, channelRows] = await Promise.all([
      db.select({
        count: sql<number>`count(*)::int`,
      })
        .from(v1CircleMembers)
        .where(and(eq(v1CircleMembers.circleId, circleRow.circleId), eq(v1CircleMembers.status, 'active'))),
      db.select({
        id: v1CircleChannels.id,
        name: v1CircleChannels.name,
        slug: v1CircleChannels.slug,
      })
        .from(v1CircleChannels)
        .where(and(eq(v1CircleChannels.circleId, circleRow.circleId), eq(v1CircleChannels.status, 'active')))
        .orderBy(asc(v1CircleChannels.sortOrder)),
    ])

    circle = {
      channels: channelRows.map(ch => ({
        id: String(ch.id),
        name: ch.name,
        slug: ch.slug,
      })),
      color: circleRow.circleColor,
      description: circleRow.circleDescription,
      icon: circleRow.circleIcon,
      id: String(circleRow.circleId),
      memberCount: memberCountResult[0]?.count ?? 0,
      name: circleRow.circleName,
      slug: circleRow.circleSlug,
    }
  }

  const feedItem = mapFeedItem(
    row,
    regionsByPostId.get(row.id) ?? [],
    industriesByPostId.get(row.id) ?? [],
    tagsByPostId.get(row.id) ?? [],
  )

  return {
    ...feedItem,
    circle,
    comments: comments.map(comment => ({
      anonymousIdentityId: comment.speakingMode === 'anonymous' ? (comment.anonymousIdentityId ?? null) : null,
      author: {
        avatarUrl: comment.speakingMode === 'anonymous' ? null : (comment.authorAvatarUrl ?? null),
        displayName: comment.speakingMode === 'anonymous' ? 'momo' : (comment.authorNickname ?? '未知用户'),
        isAnonymous: comment.speakingMode === 'anonymous',
        userId: comment.speakingMode === 'anonymous' ? null : (comment.authorUserId?.toString() ?? null),
        username: comment.speakingMode === 'anonymous' ? null : (comment.authorUsername ?? null),
      },
      content: comment.content,
      createdAt: comment.createdAt.toISOString(),
      dislikeCount: comment.dislikeCount,
      id: comment.id,
      parentCommentId: comment.parentCommentId,
      reactionCount: comment.reactionCount,
      speakingMode: comment.speakingMode,
    })),
    content: row.content,
  }
}

export async function getCommunityBootstrap(
  db: DatabaseClient,
  options: {
    languageCode?: string | null | undefined
  } = {},
): Promise<CommunityBootstrapData> {
  const [boards, regions, industries, configs] = await Promise.all([
    listActiveBoards(db),
    listActiveRegions(db, options),
    listActiveIndustries(db, options),
    db
      .select({
        key: v1SystemConfigs.key,
        value: v1SystemConfigs.value,
      })
      .from(v1SystemConfigs)
      .where(inArray(v1SystemConfigs.key, [...communityConfigKeys])),
  ])

  const configMap = new Map(configs.map(config => [config.key, config.value]))

  return {
    boards,
    features: {
      boardApplicationEnabled: parseBoolean(configMap.get('board_application_enabled'), true),
      protectionModeDefault: parseBoolean(configMap.get('protection_mode_default'), false),
    },
    industries,
    regions,
    siteName: configMap.get('site_name') ?? 'GoodJob.Guide · 职场社区',
    userPreferenceLimits: {
      industries: parseNumber(configMap.get('default_industry_limit'), 20),
      regions: parseNumber(configMap.get('default_region_limit'), 10),
    },
  }
}
