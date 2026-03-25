import type { DatabaseClient } from '../client'
import type { CommunityFeedItem, ListPublishedPostsOptions } from './community'
import {
  and,
  asc,
  desc,
  eq,
  ilike,
  inArray,
  isNull,
  sql,
} from 'drizzle-orm'

import {
  v1Boards,
  v1CircleMembers,
  v1CircleRegions,
  v1Circles,
  v1CircleThemes,
  v1Companies,
  v1CompanyIndustries,
  v1CompanyRegions,
  v1Industries,
  v1PostCircles,
  v1PostComments,
  v1PostCompanies,
  v1PostIndustries,
  v1PostRegions,
  v1Posts,
  v1PostTags,
  v1Regions,
  v1Tags,
  v1Users,
} from '../schema'
import { listPublishedPosts } from './community'
import {
  loadCompanyTranslations,
  loadIndustryTranslations,
  loadRegionTranslations,
  loadTagTranslations,
} from './language'

type DiscoverySort = 'active' | 'hot' | 'latest' | 'posts'
type FeedSort = 'hot' | 'latest'
type DiscoveryFeedTimeFilter = '1y' | '24h' | '30d' | '7d' | 'all'

export interface DiscoveryListQuery {
  languageCode?: string | undefined
  limit?: number | undefined
  search?: string | undefined
  sort?: DiscoverySort | undefined
}

export interface DiscoveryFeedFilters {
  boardSlug?: string | undefined
  circleSlug?: string | undefined
  companySlug?: string | undefined
  industrySlug?: string | undefined
  languageCode?: string | undefined
  limit?: number | undefined
  regionSlug?: string | undefined
  search?: string | undefined
  sort?: FeedSort | undefined
  tagSlug?: string | undefined
  time?: DiscoveryFeedTimeFilter | undefined
}

export interface DiscoveryBoardListItem {
  color: string | null
  description: string | null
  id: string
  lastActiveAt: string | null
  name: string
  postCount: number
  slug: string
  speakingMode: 'anonymous' | 'public'
}

export interface DiscoveryIndustryListItem {
  description: string | null
  id: string
  lastActiveAt: string | null
  name: string
  parentId: string | null
  postCount: number
  companyCount: number
  circleCount: number
  slug: string
}

export interface DiscoveryRegionListItem {
  id: string
  level: string
  name: string
  parentId: string | null
  postCount: number
  companyCount: number
  circleCount: number
  slug: string
  code: string | null
  lastActiveAt: string | null
}

export interface DiscoveryCompanyListItem {
  id: string
  logoUrl: string | null
  name: string
  postCount: number
  slug: string
  summary: string | null
  industryNames: string[]
  regionNames: string[]
  lastActiveAt: string | null
}

export interface DiscoveryCircleListItem {
  id: string
  icon: string | null
  name: string
  postCount: number
  slug: string
  summary: string | null
  regionNames: string[]
  lastActiveAt: string | null
  weeklyActivity: number
  theme: {
    id: string
    name: string
    slug: string
  }
}

export interface DiscoveryBoardDetail {
  board: DiscoveryBoardListItem & {
    identityRule: string
  }
  tabs: {
    allPosts: CommunityFeedItem[]
    hotPosts: CommunityFeedItem[]
    latestPosts: CommunityFeedItem[]
  }
}

export interface DiscoveryIndustryDetail {
  industry: DiscoveryIndustryListItem & {
    profile: string
  }
  tabs: {
    allPosts: CommunityFeedItem[]
    companies: DiscoveryCompanyListItem[]
    featuredPosts: CommunityFeedItem[]
    info: string
    circles: DiscoveryCircleListItem[]
  }
}

export interface DiscoveryRegionDetail {
  region: DiscoveryRegionListItem & {
    profile: string
  }
  tabs: {
    allPosts: CommunityFeedItem[]
    companies: DiscoveryCompanyListItem[]
    hotPosts: CommunityFeedItem[]
    info: string
    circles: DiscoveryCircleListItem[]
  }
}

export interface DiscoveryCompanyDetail {
  company: DiscoveryCompanyListItem & {
    profile: string
  }
  tabs: {
    allPosts: CommunityFeedItem[]
    circles: DiscoveryCircleListItem[]
    discussions: CommunityFeedItem[]
    info: string
    interviewPosts: CommunityFeedItem[]
  }
}

export interface DiscoveryCircleDetail {
  circle: DiscoveryCircleListItem & {
    createdAt: string
  }
  tabs: {
    featuredPosts: CommunityFeedItem[]
    intro: string
    members: Array<{
      avatarUrl: string | null
      id: string
      joinedAt: string | null
      nickname: string
      role: 'admin' | 'member' | 'moderator' | 'owner'
      username: string
    }>
    posts: CommunityFeedItem[]
  }
}

function normalizeSearch(value?: string) {
  if (!value) {
    return ''
  }
  return value.trim()
}

function clampLimit(value: number | undefined, fallback: number, max: number) {
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) {
    return fallback
  }
  return Math.min(Math.max(Math.floor(parsed), 1), max)
}

function toIso(value: Date | string | null | undefined) {
  if (!value) {
    return null
  }
  if (typeof value === 'string') {
    const parsed = new Date(value)
    return Number.isNaN(parsed.getTime()) ? value : parsed.toISOString()
  }
  return value.toISOString()
}

interface DiscoveryResolvedPostFilters extends ListPublishedPostsOptions {
  sort: FeedSort
}

function buildPostFilters(input: DiscoveryFeedFilters): DiscoveryResolvedPostFilters {
  const search = normalizeSearch(input.search)
  const publishedAfter = resolvePublishedAfter(input.time)
  return {
    boardSlug: input.boardSlug,
    circleSlug: input.circleSlug,
    companySlug: input.companySlug,
    industrySlug: input.industrySlug,
    languageCode: input.languageCode,
    limit: clampLimit(input.limit, 20, 60),
    publishedAfter,
    regionSlug: input.regionSlug,
    search: search || undefined,
    sort: input.sort ?? 'latest',
    tagSlug: input.tagSlug,
  }
}

function resolvePublishedAfter(value?: DiscoveryFeedTimeFilter) {
  if (!value || value === 'all') {
    return undefined
  }

  const now = Date.now()
  const ONE_HOUR_MS = 60 * 60 * 1000
  const deltaHours: Record<Exclude<DiscoveryFeedTimeFilter, 'all'>, number> = {
    '1y': 24 * 365,
    '24h': 24,
    '30d': 24 * 30,
    '7d': 24 * 7,
  }

  return new Date(now - deltaHours[value] * ONE_HOUR_MS)
}

function bySort<T extends { lastActiveAt: string | null, postCount: number }>(items: T[], sort: DiscoverySort) {
  if (sort === 'latest' || sort === 'active') {
    // eslint-disable-next-line e18e/prefer-array-to-sorted
    return [...items].sort((left: T, right: T) => {
      const leftTime = left.lastActiveAt ? new Date(left.lastActiveAt).getTime() : 0
      const rightTime = right.lastActiveAt ? new Date(right.lastActiveAt).getTime() : 0
      if (leftTime !== rightTime) {
        return rightTime - leftTime
      }
      return right.postCount - left.postCount
    })
  }

  if (sort === 'posts') {
    // eslint-disable-next-line e18e/prefer-array-to-sorted
    return [...items].sort((left: T, right: T) => right.postCount - left.postCount)
  }

  // eslint-disable-next-line e18e/prefer-array-to-sorted
  return [...items].sort((left: T, right: T) => {
    const leftTime = left.lastActiveAt ? new Date(left.lastActiveAt).getTime() : 0
    const rightTime = right.lastActiveAt ? new Date(right.lastActiveAt).getTime() : 0
    const leftScore = left.postCount * 1000 + leftTime
    const rightScore = right.postCount * 1000 + rightTime
    return rightScore - leftScore
  })
}

async function getPostCountByBoard(db: DatabaseClient) {
  const rows = await db.select({
    boardId: v1Posts.boardId,
    lastActiveAt: sql<Date | null>`max(${v1Posts.publishedAt})`,
    postCount: sql<number>`cast(count(*) as int)`,
  })
    .from(v1Posts)
    .where(eq(v1Posts.status, 'published'))
    .groupBy(v1Posts.boardId)

  const map = new Map<bigint, { lastActiveAt: string | null, postCount: number }>()
  for (const row of rows) {
    map.set(row.boardId, {
      lastActiveAt: toIso(row.lastActiveAt),
      postCount: row.postCount,
    })
  }

  return map
}

async function getPostCountByRegion(db: DatabaseClient) {
  const rows = await db.select({
    regionId: v1PostRegions.regionId,
    lastActiveAt: sql<Date | null>`max(${v1Posts.publishedAt})`,
    postCount: sql<number>`cast(count(distinct ${v1PostRegions.postId}) as int)`,
  })
    .from(v1PostRegions)
    .innerJoin(v1Posts, eq(v1Posts.id, v1PostRegions.postId))
    .where(eq(v1Posts.status, 'published'))
    .groupBy(v1PostRegions.regionId)

  const map = new Map<bigint, { lastActiveAt: string | null, postCount: number }>()
  for (const row of rows) {
    map.set(row.regionId, {
      lastActiveAt: toIso(row.lastActiveAt),
      postCount: row.postCount,
    })
  }

  return map
}

async function getPostCountByIndustry(db: DatabaseClient) {
  const rows = await db.select({
    industryId: v1PostIndustries.industryId,
    lastActiveAt: sql<Date | null>`max(${v1Posts.publishedAt})`,
    postCount: sql<number>`cast(count(distinct ${v1PostIndustries.postId}) as int)`,
  })
    .from(v1PostIndustries)
    .innerJoin(v1Posts, eq(v1Posts.id, v1PostIndustries.postId))
    .where(eq(v1Posts.status, 'published'))
    .groupBy(v1PostIndustries.industryId)

  const map = new Map<bigint, { lastActiveAt: string | null, postCount: number }>()
  for (const row of rows) {
    map.set(row.industryId, {
      lastActiveAt: toIso(row.lastActiveAt),
      postCount: row.postCount,
    })
  }

  return map
}

async function getPostCountByCompany(db: DatabaseClient) {
  const rows = await db.select({
    companyId: v1PostCompanies.companyId,
    lastActiveAt: sql<Date | null>`max(${v1Posts.publishedAt})`,
    postCount: sql<number>`cast(count(distinct ${v1PostCompanies.postId}) as int)`,
  })
    .from(v1PostCompanies)
    .innerJoin(v1Posts, eq(v1Posts.id, v1PostCompanies.postId))
    .where(eq(v1Posts.status, 'published'))
    .groupBy(v1PostCompanies.companyId)

  const map = new Map<bigint, { lastActiveAt: string | null, postCount: number }>()
  for (const row of rows) {
    map.set(row.companyId, {
      lastActiveAt: toIso(row.lastActiveAt),
      postCount: row.postCount,
    })
  }

  return map
}

async function getPostCountByCircle(db: DatabaseClient) {
  const rows = await db.select({
    circleId: v1PostCircles.circleId,
    lastActiveAt: sql<Date | null>`max(${v1Posts.publishedAt})`,
    postCount: sql<number>`cast(count(distinct ${v1PostCircles.postId}) as int)`,
  })
    .from(v1PostCircles)
    .innerJoin(v1Posts, eq(v1Posts.id, v1PostCircles.postId))
    .where(eq(v1Posts.status, 'published'))
    .groupBy(v1PostCircles.circleId)

  const map = new Map<bigint, { lastActiveAt: string | null, postCount: number }>()
  for (const row of rows) {
    map.set(row.circleId, {
      lastActiveAt: toIso(row.lastActiveAt),
      postCount: row.postCount,
    })
  }

  return map
}

async function getCircleWeeklyActivityMap(db: DatabaseClient) {
  const sevenDaysAgo = sql`now() - interval '7 days'`

  // 最近 7 天新帖数（按圈子）
  const postRows = await db.select({
    circleId: v1PostCircles.circleId,
    count: sql<number>`cast(count(distinct ${v1PostCircles.postId}) as int)`,
  })
    .from(v1PostCircles)
    .innerJoin(v1Posts, eq(v1Posts.id, v1PostCircles.postId))
    .where(and(eq(v1Posts.status, 'published'), sql`${v1Posts.publishedAt} >= ${sevenDaysAgo}`))
    .groupBy(v1PostCircles.circleId)

  // 最近 7 天新评论数（按圈子）
  const commentRows = await db.select({
    circleId: v1PostCircles.circleId,
    count: sql<number>`cast(count(distinct ${v1PostComments.id}) as int)`,
  })
    .from(v1PostComments)
    .innerJoin(v1PostCircles, eq(v1PostCircles.postId, v1PostComments.postId))
    .where(and(eq(v1PostComments.status, 'published'), sql`${v1PostComments.createdAt} >= ${sevenDaysAgo}`))
    .groupBy(v1PostCircles.circleId)

  const postMap = new Map(postRows.map(row => [row.circleId, row.count]))
  const commentMap = new Map(commentRows.map(row => [row.circleId, row.count]))

  const allCircleIds = new Set([...postMap.keys(), ...commentMap.keys()])
  const result = new Map<bigint, number>()
  for (const circleId of allCircleIds) {
    const posts = postMap.get(circleId) ?? 0
    const comments = commentMap.get(circleId) ?? 0
    result.set(circleId, posts * 3 + comments)
  }

  return result
}

/**
 * 周活跃度保底规则：有帖子的圈子周活跃度不能为 0
 * 例外：周一 0:00-7:00（Asia/Shanghai）允许为 0
 */
function applyWeeklyActivityFloor(rawActivity: number, postCount: number): number {
  if (rawActivity > 0 || postCount === 0) {
    return rawActivity
  }
  // 周一 0:00-7:00 (Asia/Shanghai) 允许为 0
  const now = new Date()
  const shanghaiOffset = 8 * 60 // UTC+8
  const shanghaiMinutes = now.getUTCHours() * 60 + now.getUTCMinutes() + shanghaiOffset
  const shanghaiHour = Math.floor((shanghaiMinutes % (24 * 60)) / 60)
  const shanghaiDay = new Date(now.getTime() + shanghaiOffset * 60 * 1000).getUTCDay()
  // getUTCDay: 0=Sunday, 1=Monday
  if (shanghaiDay === 1 && shanghaiHour < 7) {
    return 0
  }
  return 1
}

async function getCompanyIndustryNameMap(
  db: DatabaseClient,
  companyIds: bigint[],
  options: {
    languageCode?: string | null | undefined
  } = {},
) {
  if (companyIds.length === 0) {
    return new Map<bigint, string[]>()
  }

  const rows = await db.select({
    companyId: v1CompanyIndustries.companyId,
    industryId: v1Industries.id,
    industryName: v1Industries.name,
  })
    .from(v1CompanyIndustries)
    .innerJoin(v1Industries, eq(v1Industries.id, v1CompanyIndustries.industryId))
    .where(inArray(v1CompanyIndustries.companyId, companyIds))
    .orderBy(asc(v1Industries.sortOrder), asc(v1Industries.id))

  const translations = await loadIndustryTranslations(
    db,
    [...new Set(rows.map(row => row.industryId))],
    options.languageCode,
  )

  const map = new Map<bigint, string[]>()
  for (const row of rows) {
    const names = map.get(row.companyId) ?? []
    names.push(translations.get(row.industryId.toString())?.name ?? row.industryName)
    map.set(row.companyId, names)
  }
  return map
}

async function getCompanyRegionNameMap(
  db: DatabaseClient,
  companyIds: bigint[],
  options: {
    languageCode?: string | null | undefined
  } = {},
) {
  if (companyIds.length === 0) {
    return new Map<bigint, string[]>()
  }

  const rows = await db.select({
    companyId: v1CompanyRegions.companyId,
    regionId: v1Regions.id,
    regionName: v1Regions.name,
  })
    .from(v1CompanyRegions)
    .innerJoin(v1Regions, eq(v1Regions.id, v1CompanyRegions.regionId))
    .where(inArray(v1CompanyRegions.companyId, companyIds))
    .orderBy(asc(v1Regions.sortOrder), asc(v1Regions.id))

  const translations = await loadRegionTranslations(
    db,
    [...new Set(rows.map(row => row.regionId))],
    options.languageCode,
  )

  const map = new Map<bigint, string[]>()
  for (const row of rows) {
    const names = map.get(row.companyId) ?? []
    names.push(translations.get(row.regionId.toString())?.name ?? row.regionName)
    map.set(row.companyId, names)
  }
  return map
}

async function getCircleRegionNameMap(
  db: DatabaseClient,
  circleIds: bigint[],
  options: {
    languageCode?: string | null | undefined
  } = {},
) {
  if (circleIds.length === 0) {
    return new Map<bigint, string[]>()
  }

  const rows = await db.select({
    circleId: v1CircleRegions.circleId,
    regionId: v1Regions.id,
    regionName: v1Regions.name,
  })
    .from(v1CircleRegions)
    .innerJoin(v1Regions, eq(v1Regions.id, v1CircleRegions.regionId))
    .where(inArray(v1CircleRegions.circleId, circleIds))
    .orderBy(asc(v1Regions.sortOrder), asc(v1Regions.id))

  const translations = await loadRegionTranslations(
    db,
    [...new Set(rows.map(row => row.regionId))],
    options.languageCode,
  )

  const map = new Map<bigint, string[]>()
  for (const row of rows) {
    const names = map.get(row.circleId) ?? []
    names.push(translations.get(row.regionId.toString())?.name ?? row.regionName)
    map.set(row.circleId, names)
  }
  return map
}

export async function listDiscoveryBoards(db: DatabaseClient, query: DiscoveryListQuery = {}) {
  const limit = clampLimit(query.limit, 40, 120)
  const sort = query.sort ?? 'hot'
  const search = normalizeSearch(query.search)
  const rows = await db.select({
    color: v1Boards.color,
    description: v1Boards.description,
    id: v1Boards.id,
    name: v1Boards.name,
    slug: v1Boards.slug,
    speakingMode: v1Boards.speakingMode,
  })
    .from(v1Boards)
    .where(and(
      eq(v1Boards.status, 'active'),
      search ? ilike(v1Boards.name, `%${search}%`) : undefined,
    ))
    .orderBy(asc(v1Boards.sortOrder), asc(v1Boards.id))

  const boardCountMap = await getPostCountByBoard(db)
  const items = rows.map((row): DiscoveryBoardListItem => {
    const metrics = boardCountMap.get(row.id)
    return {
      color: row.color,
      description: row.description,
      id: row.id.toString(),
      lastActiveAt: metrics?.lastActiveAt ?? null,
      name: row.name,
      postCount: metrics?.postCount ?? 0,
      slug: row.slug,
      speakingMode: row.speakingMode,
    }
  })

  return bySort(items, sort).slice(0, limit)
}

export async function listDiscoveryIndustries(
  db: DatabaseClient,
  query: DiscoveryListQuery & {
    parentSlug?: string | undefined
  } = {},
) {
  const limit = clampLimit(query.limit, 60, 160)
  const sort = query.sort ?? 'hot'
  const search = normalizeSearch(query.search)
  let parentId: bigint | null | undefined

  if (typeof query.parentSlug === 'string' && query.parentSlug.length > 0) {
    if (query.parentSlug === 'root') {
      parentId = null
    }
    else {
      const parentRows = await db.select({
        id: v1Industries.id,
      }).from(v1Industries).where(eq(v1Industries.slug, query.parentSlug)).limit(1)
      parentId = parentRows[0]?.id
      if (!parentId) {
        return []
      }
    }
  }

  const searchPattern = search ? `%${search}%` : null

  const rows = await db.select({
    description: sql<string | null>`${v1Industries.metadata} ->> 'summary'`,
    id: v1Industries.id,
    name: v1Industries.name,
    parentId: v1Industries.parentId,
    slug: v1Industries.slug,
  })
    .from(v1Industries)
    .where(and(
      eq(v1Industries.isActive, true),
      searchPattern
        ? sql`${v1Industries.name} ILIKE ${searchPattern}`
        : undefined,
      typeof parentId === 'bigint' ? eq(v1Industries.parentId, parentId) : undefined,
      parentId === null ? isNull(v1Industries.parentId) : undefined,
    ))
    .orderBy(asc(v1Industries.sortOrder), asc(v1Industries.id))

  const [postCountMap, companyRows, circleRows, translations] = await Promise.all([
    getPostCountByIndustry(db),
    db.select({
      companyCount: sql<number>`cast(count(*) as int)`,
      industryId: v1CompanyIndustries.industryId,
    }).from(v1CompanyIndustries).groupBy(v1CompanyIndustries.industryId),
    db.select({
      circleCount: sql<number>`cast(count(distinct ${v1PostCircles.circleId}) as int)`,
      industryId: v1PostIndustries.industryId,
    })
      .from(v1PostIndustries)
      .innerJoin(v1Posts, eq(v1Posts.id, v1PostIndustries.postId))
      .innerJoin(v1PostCircles, eq(v1PostCircles.postId, v1PostIndustries.postId))
      .where(eq(v1Posts.status, 'published'))
      .groupBy(v1PostIndustries.industryId),
    loadIndustryTranslations(
      db,
      rows.map(row => row.id),
      query.languageCode,
    ),
  ])

  const companyCountMap = new Map(companyRows.map(row => [row.industryId, row.companyCount]))
  const circleCountMap = new Map(circleRows.map(row => [row.industryId, row.circleCount]))

  const items = rows.map((row): DiscoveryIndustryListItem => {
    const postMetrics = postCountMap.get(row.id)
    const translation = translations.get(row.id.toString())
    return {
      circleCount: circleCountMap.get(row.id) ?? 0,
      companyCount: companyCountMap.get(row.id) ?? 0,
      description: translation?.description ?? row.description,
      id: row.id.toString(),
      lastActiveAt: postMetrics?.lastActiveAt ?? null,
      name: translation?.name ?? row.name,
      parentId: row.parentId?.toString() ?? null,
      postCount: postMetrics?.postCount ?? 0,
      slug: row.slug,
    }
  })

  return bySort(items, sort).slice(0, limit)
}

export async function listDiscoveryRegions(
  db: DatabaseClient,
  query: DiscoveryListQuery & {
    level?: string | undefined
  } = {},
) {
  const limit = clampLimit(query.limit, 80, 200)
  const sort = query.sort ?? 'hot'
  const search = normalizeSearch(query.search)
  const searchPattern = search ? `%${search}%` : null
  const rows = await db.select({
    code: v1Regions.code,
    id: v1Regions.id,
    level: v1Regions.level,
    name: v1Regions.name,
    parentId: v1Regions.parentId,
    slug: v1Regions.slug,
  })
    .from(v1Regions)
    .where(and(
      eq(v1Regions.isActive, true),
      query.level ? eq(v1Regions.level, query.level) : undefined,
      searchPattern
        ? sql`${v1Regions.name} ILIKE ${searchPattern}`
        : undefined,
    ))
    .orderBy(asc(v1Regions.sortOrder), asc(v1Regions.id))

  const [postCountMap, companyRows, circleRows, translations] = await Promise.all([
    getPostCountByRegion(db),
    db.select({
      companyCount: sql<number>`cast(count(*) as int)`,
      regionId: v1CompanyRegions.regionId,
    }).from(v1CompanyRegions).groupBy(v1CompanyRegions.regionId),
    db.select({
      circleCount: sql<number>`cast(count(distinct ${v1CircleRegions.circleId}) as int)`,
      regionId: v1CircleRegions.regionId,
    }).from(v1CircleRegions).groupBy(v1CircleRegions.regionId),
    loadRegionTranslations(
      db,
      rows.map(row => row.id),
      query.languageCode,
    ),
  ])

  const companyCountMap = new Map(companyRows.map(row => [row.regionId, row.companyCount]))
  const circleCountMap = new Map(circleRows.map(row => [row.regionId, row.circleCount]))
  const items = rows.map((row): DiscoveryRegionListItem => {
    const postMetrics = postCountMap.get(row.id)
    const translation = translations.get(row.id.toString())
    return {
      circleCount: circleCountMap.get(row.id) ?? 0,
      code: row.code,
      companyCount: companyCountMap.get(row.id) ?? 0,
      id: row.id.toString(),
      lastActiveAt: postMetrics?.lastActiveAt ?? null,
      level: row.level,
      name: translation?.name ?? row.name,
      parentId: row.parentId?.toString() ?? null,
      postCount: postMetrics?.postCount ?? 0,
      slug: row.slug,
    }
  })

  return bySort(items, sort).slice(0, limit)
}

export async function listDiscoveryCompanies(
  db: DatabaseClient,
  query: DiscoveryListQuery & {
    industrySlug?: string | undefined
    regionSlug?: string | undefined
  } = {},
) {
  const limit = clampLimit(query.limit, 60, 160)
  const sort = query.sort ?? 'hot'
  const search = normalizeSearch(query.search)
  let filterIndustryId: bigint | null = null
  let filterRegionId: bigint | null = null

  if (query.industrySlug) {
    const rows = await db.select({ id: v1Industries.id }).from(v1Industries).where(eq(v1Industries.slug, query.industrySlug)).limit(1)
    filterIndustryId = rows[0]?.id ?? null
    if (!filterIndustryId) {
      return []
    }
  }
  if (query.regionSlug) {
    const rows = await db.select({ id: v1Regions.id }).from(v1Regions).where(eq(v1Regions.slug, query.regionSlug)).limit(1)
    filterRegionId = rows[0]?.id ?? null
    if (!filterRegionId) {
      return []
    }
  }

  const searchPattern = search ? `%${search}%` : null

  const rows = await db.select({
    id: v1Companies.id,
    logoUrl: v1Companies.logoUrl,
    name: v1Companies.name,
    slug: v1Companies.slug,
    summary: v1Companies.summary,
  })
    .from(v1Companies)
    .where(and(
      eq(v1Companies.isActive, true),
      searchPattern
        ? sql`(
          ${v1Companies.name} ILIKE ${searchPattern}
          OR ${v1Companies.metadata}::text ILIKE ${searchPattern}
        )`
        : undefined,
      filterIndustryId
        ? sql`EXISTS (SELECT 1 FROM ${v1CompanyIndustries} ci WHERE ci.company_id = ${v1Companies.id} AND ci.industry_id = ${filterIndustryId})`
        : undefined,
      filterRegionId
        ? sql`EXISTS (SELECT 1 FROM ${v1CompanyRegions} cr WHERE cr.company_id = ${v1Companies.id} AND cr.region_id = ${filterRegionId})`
        : undefined,
    ))
    .orderBy(asc(v1Companies.id))
    .limit(limit)

  const companyIds = rows.map(row => row.id)
  const [postCountMap, industryNameMap, regionNameMap, translations] = await Promise.all([
    getPostCountByCompany(db),
    getCompanyIndustryNameMap(db, companyIds, { languageCode: query.languageCode }),
    getCompanyRegionNameMap(db, companyIds, { languageCode: query.languageCode }),
    loadCompanyTranslations(db, companyIds, query.languageCode),
  ])

  const items = rows.map((row): DiscoveryCompanyListItem => {
    const postMetrics = postCountMap.get(row.id)
    const translation = translations.get(row.id.toString())
    return {
      id: row.id.toString(),
      industryNames: industryNameMap.get(row.id) ?? [],
      lastActiveAt: postMetrics?.lastActiveAt ?? null,
      logoUrl: row.logoUrl,
      name: translation?.name ?? row.name,
      postCount: postMetrics?.postCount ?? 0,
      regionNames: regionNameMap.get(row.id) ?? [],
      slug: row.slug,
      summary: translation?.description ?? row.summary,
    }
  })

  return bySort(items, sort)
}

export async function listDiscoveryCircles(
  db: DatabaseClient,
  query: DiscoveryListQuery & {
    industrySlug?: string | undefined
    regionSlug?: string | undefined
  } = {},
) {
  const limit = clampLimit(query.limit, 60, 160)
  const sort = query.sort ?? 'hot'
  const search = normalizeSearch(query.search)
  let filterRegionId: bigint | null = null
  let filterIndustryId: bigint | null = null

  if (query.regionSlug) {
    const rows = await db.select({ id: v1Regions.id }).from(v1Regions).where(eq(v1Regions.slug, query.regionSlug)).limit(1)
    filterRegionId = rows[0]?.id ?? null
    if (!filterRegionId) {
      return []
    }
  }
  if (query.industrySlug) {
    const rows = await db.select({ id: v1Industries.id }).from(v1Industries).where(eq(v1Industries.slug, query.industrySlug)).limit(1)
    filterIndustryId = rows[0]?.id ?? null
    if (!filterIndustryId) {
      return []
    }
  }

  const rows = await db.select({
    description: v1Circles.description,
    icon: v1Circles.icon,
    id: v1Circles.id,
    name: v1Circles.name,
    slug: v1Circles.slug,
    themeId: v1CircleThemes.id,
    themeName: v1CircleThemes.name,
    themeSlug: v1CircleThemes.slug,
  })
    .from(v1Circles)
    .innerJoin(v1CircleThemes, eq(v1Circles.themeId, v1CircleThemes.id))
    .where(and(
      eq(v1Circles.status, 'active'),
      search ? ilike(v1Circles.name, `%${search}%`) : undefined,
      filterRegionId
        ? sql`EXISTS (SELECT 1 FROM ${v1CircleRegions} cr WHERE cr.circle_id = ${v1Circles.id} AND cr.region_id = ${filterRegionId})`
        : undefined,
      filterIndustryId
        ? sql`EXISTS (
            SELECT 1
            FROM ${v1PostCircles} pc
            INNER JOIN ${v1PostIndustries} pi ON pi.post_id = pc.post_id
            INNER JOIN ${v1Posts} p ON p.id = pc.post_id
            WHERE pc.circle_id = ${v1Circles.id}
              AND pi.industry_id = ${filterIndustryId}
              AND p.status = 'published'
          )`
        : undefined,
    ))
    .orderBy(asc(v1Circles.sortOrder), asc(v1Circles.id))
    .limit(limit)

  const circleIds = rows.map(row => row.id)
  const [postCountMap, weeklyActivityMap, regionNameMap] = await Promise.all([
    getPostCountByCircle(db),
    getCircleWeeklyActivityMap(db),
    getCircleRegionNameMap(db, circleIds, { languageCode: query.languageCode }),
  ])

  const items = rows.map((row): DiscoveryCircleListItem => {
    const postMetrics = postCountMap.get(row.id)
    const postCount = postMetrics?.postCount ?? 0
    const rawActivity = weeklyActivityMap.get(row.id) ?? 0
    return {
      icon: row.icon,
      id: row.id.toString(),
      lastActiveAt: postMetrics?.lastActiveAt ?? null,
      name: row.name,
      postCount,
      regionNames: regionNameMap.get(row.id) ?? [],
      slug: row.slug,
      summary: row.description,
      weeklyActivity: applyWeeklyActivityFloor(rawActivity, postCount),
      theme: {
        id: row.themeId.toString(),
        name: row.themeName,
        slug: row.themeSlug,
      },
    }
  })

  return bySort(items, sort)
}

export async function getDiscoveryBoardDetail(db: DatabaseClient, slug: string, filters: DiscoveryFeedFilters = {}): Promise<DiscoveryBoardDetail | null> {
  const items = await listDiscoveryBoards(db, { limit: 120 })
  const board = items.find(item => item.slug === slug)
  if (!board) {
    return null
  }

  const postFilters = buildPostFilters({
    ...filters,
    boardSlug: slug,
  })

  const [allPosts, latestPosts, hotPosts] = await Promise.all([
    listPublishedPosts(db, { ...postFilters, languageCode: filters.languageCode, orderBy: postFilters.sort ?? 'latest' }),
    listPublishedPosts(db, { ...postFilters, languageCode: filters.languageCode, orderBy: 'latest' }),
    listPublishedPosts(db, { ...postFilters, languageCode: filters.languageCode, orderBy: 'hot' }),
  ])

  return {
    board: {
      ...board,
      identityRule: board.speakingMode === 'anonymous'
        ? '该板块统一匿名发言，前台默认展示为 momo。'
        : '该板块为公开发言，展示账户昵称与头像。',
    },
    tabs: {
      allPosts,
      hotPosts,
      latestPosts,
    },
  }
}

export async function getDiscoveryIndustryDetail(db: DatabaseClient, slug: string, filters: DiscoveryFeedFilters = {}): Promise<DiscoveryIndustryDetail | null> {
  const industryRows = await db.select({
    id: v1Industries.id,
    metadata: v1Industries.metadata,
    name: v1Industries.name,
    parentId: v1Industries.parentId,
    slug: v1Industries.slug,
  }).from(v1Industries).where(and(eq(v1Industries.slug, slug), eq(v1Industries.isActive, true))).limit(1)
  const industry = industryRows[0]
  if (!industry) {
    return null
  }

  const postFilters = buildPostFilters({
    ...filters,
    industrySlug: slug,
  })

  const [industryItems, allPosts, featuredPosts, companies, circles] = await Promise.all([
    listDiscoveryIndustries(db, { languageCode: filters.languageCode, limit: 500 }),
    listPublishedPosts(db, { ...postFilters, languageCode: filters.languageCode, orderBy: postFilters.sort ?? 'latest' }),
    listPublishedPosts(db, { ...postFilters, featuredOnly: true, languageCode: filters.languageCode, orderBy: 'hot' }),
    listDiscoveryCompanies(db, { industrySlug: slug, languageCode: filters.languageCode, limit: 12, sort: 'posts' }),
    listDiscoveryCircles(db, { industrySlug: slug, languageCode: filters.languageCode, limit: 12, sort: 'posts' }),
  ])

  const current = industryItems.find(item => item.id === industry.id.toString())
  const displayName = current?.name ?? industry.name
  const metadataProfile = typeof industry.metadata?.profile === 'string' ? industry.metadata.profile : ''
  const summary = current?.description ?? metadataProfile ?? `${displayName} 行业的岗位趋势、公司讨论和就业信号聚合。`

  return {
    industry: {
      circleCount: current?.circleCount ?? circles.length,
      companyCount: current?.companyCount ?? companies.length,
      description: current?.description ?? summary,
      id: industry.id.toString(),
      lastActiveAt: current?.lastActiveAt ?? null,
      name: displayName,
      parentId: industry.parentId?.toString() ?? null,
      postCount: current?.postCount ?? allPosts.length,
      profile: summary,
      slug: industry.slug,
    },
    tabs: {
      allPosts,
      circles,
      companies,
      featuredPosts,
      info: summary,
    },
  }
}

export async function getDiscoveryRegionDetail(db: DatabaseClient, slug: string, filters: DiscoveryFeedFilters = {}): Promise<DiscoveryRegionDetail | null> {
  const regionRows = await db.select({
    code: v1Regions.code,
    id: v1Regions.id,
    level: v1Regions.level,
    metadata: v1Regions.metadata,
    name: v1Regions.name,
    parentId: v1Regions.parentId,
    slug: v1Regions.slug,
  }).from(v1Regions).where(and(eq(v1Regions.slug, slug), eq(v1Regions.isActive, true))).limit(1)
  const region = regionRows[0]
  if (!region) {
    return null
  }

  const postFilters = buildPostFilters({
    ...filters,
    regionSlug: slug,
  })
  const [regionItems, allPosts, hotPosts, companies, circles] = await Promise.all([
    listDiscoveryRegions(db, { languageCode: filters.languageCode, limit: 1200 }),
    listPublishedPosts(db, { ...postFilters, languageCode: filters.languageCode, orderBy: postFilters.sort ?? 'latest' }),
    listPublishedPosts(db, { ...postFilters, languageCode: filters.languageCode, orderBy: 'hot' }),
    listDiscoveryCompanies(db, { languageCode: filters.languageCode, limit: 12, regionSlug: slug, sort: 'posts' }),
    listDiscoveryCircles(db, { languageCode: filters.languageCode, limit: 12, regionSlug: slug, sort: 'posts' }),
  ])

  const current = regionItems.find(item => item.id === region.id.toString())
  const displayName = current?.name ?? region.name
  const metadataProfile = typeof region.metadata?.profile === 'string' ? region.metadata.profile : ''
  const summary = metadataProfile || `${displayName} 地区的招聘环境、公司活跃度和内容讨论聚合。`

  return {
    region: {
      circleCount: current?.circleCount ?? circles.length,
      code: region.code,
      companyCount: current?.companyCount ?? companies.length,
      id: region.id.toString(),
      lastActiveAt: current?.lastActiveAt ?? null,
      level: region.level,
      name: displayName,
      parentId: region.parentId?.toString() ?? null,
      postCount: current?.postCount ?? allPosts.length,
      profile: summary,
      slug: region.slug,
    },
    tabs: {
      allPosts,
      circles,
      companies,
      hotPosts,
      info: summary,
    },
  }
}

const INTERVIEW_POST_KEYWORDS = ['面试', '求职', 'offer', '避雷', '试用期', '入职']

export async function getDiscoveryCompanyDetail(db: DatabaseClient, slug: string, filters: DiscoveryFeedFilters = {}): Promise<DiscoveryCompanyDetail | null> {
  const companies = await listDiscoveryCompanies(db, { languageCode: filters.languageCode, limit: 800 })
  const company = companies.find(item => item.slug === slug)
  if (!company) {
    return null
  }

  const postFilters = buildPostFilters({
    ...filters,
    companySlug: slug,
  })

  const [allPosts, circles] = await Promise.all([
    listPublishedPosts(db, { ...postFilters, languageCode: filters.languageCode, orderBy: postFilters.sort ?? 'latest' }),
    listDiscoveryCircles(db, { languageCode: filters.languageCode, limit: 12, sort: 'posts' }),
  ])

  const companyCircles = circles.filter((circle) => {
    const normalized = circle.name.toLowerCase()
    return normalized.includes(company.name.toLowerCase())
  }).slice(0, 12)

  const interviewPosts = allPosts.filter((post) => {
    const text = `${post.title}\n${post.excerpt ?? ''}`
    return INTERVIEW_POST_KEYWORDS.some(keyword => text.includes(keyword))
  })
  const discussions = allPosts.filter(post => !interviewPosts.some(item => item.id === post.id))
  const profile = company.summary ?? `${company.name} 的基础信息、相关讨论与圈子聚合。`

  return {
    company: {
      ...company,
      profile,
    },
    tabs: {
      allPosts,
      circles: companyCircles,
      discussions,
      info: profile,
      interviewPosts,
    },
  }
}

export async function getDiscoveryCircleDetail(db: DatabaseClient, slug: string, filters: DiscoveryFeedFilters = {}): Promise<DiscoveryCircleDetail | null> {
  const circleRows = await db.select({
    createdAt: v1Circles.createdAt,
    description: v1Circles.description,
    icon: v1Circles.icon,
    id: v1Circles.id,
    name: v1Circles.name,
    slug: v1Circles.slug,
  }).from(v1Circles).where(and(eq(v1Circles.slug, slug), eq(v1Circles.status, 'active'))).limit(1)
  const circle = circleRows[0]
  if (!circle) {
    return null
  }

  const listItems = await listDiscoveryCircles(db, { languageCode: filters.languageCode, limit: 1000 })
  const circleItem = listItems.find(item => item.id === circle.id.toString())

  const postFilters = buildPostFilters({
    ...filters,
    circleSlug: slug,
  })

  const [posts, featuredPosts, memberRows] = await Promise.all([
    listPublishedPosts(db, { ...postFilters, languageCode: filters.languageCode, orderBy: postFilters.sort ?? 'latest' }),
    listPublishedPosts(db, { ...postFilters, featuredOnly: true, languageCode: filters.languageCode, orderBy: 'hot' }),
    db.select({
      avatarUrl: v1Users.avatarUrl,
      id: v1Users.id,
      joinedAt: v1CircleMembers.joinedAt,
      nickname: v1Users.nickname,
      role: v1CircleMembers.role,
      username: v1Users.username,
    })
      .from(v1CircleMembers)
      .innerJoin(v1Users, eq(v1Users.id, v1CircleMembers.userId))
      .where(and(eq(v1CircleMembers.circleId, circle.id), eq(v1CircleMembers.status, 'active')))
      .orderBy(desc(v1CircleMembers.joinedAt))
      .limit(60),
  ])

  return {
    circle: {
      createdAt: circle.createdAt.toISOString(),
      icon: circle.icon,
      id: circle.id.toString(),
      lastActiveAt: circleItem?.lastActiveAt ?? null,
      name: circle.name,
      postCount: circleItem?.postCount ?? posts.length,
      regionNames: circleItem?.regionNames ?? [],
      slug: circle.slug,
      summary: circle.description,
      weeklyActivity: circleItem?.weeklyActivity ?? 0,
      theme: circleItem?.theme ?? { id: '0', name: '', slug: '' },
    },
    tabs: {
      featuredPosts,
      intro: circle.description ?? `${circle.name} 的规则、定位与加入说明。`,
      members: memberRows.map(member => ({
        avatarUrl: member.avatarUrl,
        id: member.id.toString(),
        joinedAt: toIso(member.joinedAt),
        nickname: member.nickname,
        role: member.role,
        username: member.username,
      })),
      posts,
    },
  }
}

export async function getDiscoveryTags(
  db: DatabaseClient,
  options: {
    languageCode?: string | null | undefined
  } = {},
) {
  const rows = await db.select({
    id: v1Tags.id,
    name: v1Tags.name,
    slug: v1Tags.slug,
    usageCount: sql<number>`cast(count(${v1PostTags.postId}) as int)`,
  })
    .from(v1Tags)
    .leftJoin(v1PostTags, eq(v1PostTags.tagId, v1Tags.id))
    .where(eq(v1Tags.isActive, true))
    .groupBy(v1Tags.id)
    .orderBy(desc(sql`count(${v1PostTags.postId})`), asc(v1Tags.sortOrder))
    .limit(120)

  const translations = await loadTagTranslations(
    db,
    rows.map(row => row.id),
    options.languageCode,
  )

  return rows.map(row => ({
    id: row.id.toString(),
    name: translations.get(row.id.toString())?.name ?? row.name,
    slug: row.slug,
    usageCount: row.usageCount,
  }))
}
