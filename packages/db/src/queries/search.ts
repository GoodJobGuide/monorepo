import type { DatabaseClient } from '../client'
import type { CommunityFeedItem, ListPublishedPostsOptions } from './community'
import { and, asc, desc, eq, ilike, inArray, isNull, or } from 'drizzle-orm'

import {
  v1Boards,
  v1CircleChannels,
  v1Circles,
  v1Companies,
  v1Industries,
  v1PostAttachments,
  v1Regions,
  v1Users,
} from '../schema'
import { listPublishedPosts } from './community'
import {
  getDiscoveryTags,
  listDiscoveryBoards,
  listDiscoveryCircles,
  listDiscoveryCompanies,
} from './discovery'
import { loadCompanyTranslations, loadIndustryTranslations, loadRegionTranslations } from './language'

export type SearchTab = 'all' | 'circles' | 'companies' | 'posts' | 'users'
export type SearchSort = 'hot' | 'latest' | 'relevance'
export type SearchTimeRange = '1y' | '24h' | '30d' | '7d' | 'all'
export type SearchScopeType = 'board' | 'channel' | 'circle' | 'company' | 'industry' | 'region'
export type SearchResultType = Exclude<SearchTab, 'all'>
export type SearchSuggestionType = SearchResultType | 'keyword'

const SEARCH_RESULT_TYPES: SearchResultType[] = ['posts', 'circles', 'companies', 'users']
const SEARCH_TAB_SET: Set<SearchTab> = new Set(['all', ...SEARCH_RESULT_TYPES])
const SEARCH_SORT_SET: Set<SearchSort> = new Set(['relevance', 'latest', 'hot'])
const SEARCH_TIME_SET: Set<SearchTimeRange> = new Set(['all', '24h', '7d', '30d', '1y'])

const TOKEN_PATTERN = /[\s,./\\|;:!?()[\]{}"'`<>+=*&^%$#@~-]+/u
const HOT_KEYWORD_SYMBOL_PATTERN = /[#*_`>()\]]/gu
const HOT_KEYWORD_SPACE_PATTERN = /\s+/gu

export interface SearchScopeInfo {
  href: string
  name: string
  slug: string
  type: SearchScopeType
}

export interface SearchPostResult extends Pick<
  CommunityFeedItem,
  | 'author'
  | 'board'
  | 'commentCount'
  | 'dislikeCount'
  | 'excerpt'
  | 'favoriteCount'
  | 'id'
  | 'industries'
  | 'publishedAt'
  | 'reactionCount'
  | 'regions'
  | 'speakingMode'
  | 'title'
  | 'trustScore'
  | 'trustStatus'
  | 'viewCount'
> {
  coverUrl: string | null
  href: string
  type: 'posts'
}

export interface SearchEntityResult {
  description: string | null
  href: string
  id: string
  lastActiveAt: string | null
  metric: number
  name: string
  slug: string
  type: Exclude<SearchResultType, 'posts'>
}

export type SearchResultItem = SearchEntityResult | SearchPostResult

export interface CommunitySearchResponse {
  counts: Record<SearchResultType, number>
  items: SearchResultItem[]
  keyword: string
  nextCursor: string | null
  scope: SearchScopeInfo | null
  sections: Record<SearchResultType, SearchResultItem[]>
  sort: SearchSort
  tab: SearchTab
  time: SearchTimeRange
}

export interface SearchSuggestItem {
  description: string | null
  href: string
  label: string
  type: SearchSuggestionType
  value: string
}

export interface SearchSuggestResponse {
  items: SearchSuggestItem[]
  keyword: string
  scope: SearchScopeInfo | null
}

function clampLimit(value: number | undefined, fallback: number, max: number) {
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) {
    return fallback
  }
  return Math.min(Math.max(Math.floor(parsed), 1), max)
}

function clampOffset(value: number | undefined) {
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed < 0) {
    return 0
  }
  return Math.floor(parsed)
}

function normalizeKeyword(value: string | undefined) {
  if (!value) {
    return ''
  }
  return value.trim().slice(0, 120)
}

function normalizeSearchTab(value: string | undefined): SearchTab {
  if (!value) {
    return 'all'
  }
  return SEARCH_TAB_SET.has(value as SearchTab) ? (value as SearchTab) : 'all'
}

function normalizeSearchSort(value: string | undefined): SearchSort {
  if (!value) {
    return 'relevance'
  }
  return SEARCH_SORT_SET.has(value as SearchSort) ? (value as SearchSort) : 'relevance'
}

function normalizeSearchTime(value: string | undefined): SearchTimeRange {
  if (!value) {
    return 'all'
  }
  return SEARCH_TIME_SET.has(value as SearchTimeRange) ? (value as SearchTimeRange) : 'all'
}

function getSearchTimeRangeStart(time: SearchTimeRange): Date | undefined {
  if (time === 'all') {
    return undefined
  }

  const now = Date.now()
  const ONE_HOUR_MS = 60 * 60 * 1000
  const HOURS_BY_TIME: Record<Exclude<SearchTimeRange, 'all'>, number> = {
    '1y': 24 * 365,
    '24h': 24,
    '30d': 24 * 30,
    '7d': 24 * 7,
  }

  return new Date(now - HOURS_BY_TIME[time] * ONE_HOUR_MS)
}

function normalizeSearchTokens(keyword: string) {
  return keyword
    .toLowerCase()
    .split(TOKEN_PATTERN)
    .map(item => item.trim())
    .filter(Boolean)
}

function scoreTextRelevance(text: string, keyword: string) {
  const normalizedText = text.toLowerCase()
  const normalizedKeyword = keyword.toLowerCase()
  const tokens = normalizeSearchTokens(keyword)
  let score = 0

  if (normalizedText === normalizedKeyword) {
    score += 500
  }
  if (normalizedText.startsWith(normalizedKeyword)) {
    score += 240
  }
  if (normalizedText.includes(normalizedKeyword)) {
    score += 140
  }

  for (const token of tokens) {
    if (!token) {
      continue
    }
    if (normalizedText === token) {
      score += 80
      continue
    }
    if (normalizedText.startsWith(token)) {
      score += 40
      continue
    }
    if (normalizedText.includes(token)) {
      score += 16
    }
  }

  return score
}

function sortByRelevance<T>(
  items: T[],
  options: {
    getActiveAt: (item: T) => string | null
    getMetric: (item: T) => number
    getText: (item: T) => string
    keyword: string
  },
) {
  // eslint-disable-next-line e18e/prefer-array-to-sorted
  return [...items].sort((left, right) => {
    const leftScore = scoreTextRelevance(options.getText(left), options.keyword)
    const rightScore = scoreTextRelevance(options.getText(right), options.keyword)
    if (leftScore !== rightScore) {
      return rightScore - leftScore
    }

    const leftMetric = options.getMetric(left)
    const rightMetric = options.getMetric(right)
    if (leftMetric !== rightMetric) {
      return rightMetric - leftMetric
    }

    const leftTime = options.getActiveAt(left) ? new Date(options.getActiveAt(left)!).getTime() : 0
    const rightTime = options.getActiveAt(right) ? new Date(options.getActiveAt(right)!).getTime() : 0
    return rightTime - leftTime
  })
}

function toSearchEntityResult(input: {
  description: string | null
  href: string
  id: string
  lastActiveAt: string | null
  metric: number
  name: string
  slug: string
  type: Exclude<SearchResultType, 'posts'>
}): SearchEntityResult {
  return {
    description: input.description,
    href: input.href,
    id: input.id,
    lastActiveAt: input.lastActiveAt,
    metric: input.metric,
    name: input.name,
    slug: input.slug,
    type: input.type,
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

function toSearchPostResult(post: CommunityFeedItem, coverMap: Map<string, string>): SearchPostResult {
  return {
    ...post,
    coverUrl: coverMap.get(post.id) ?? null,
    href: `/p/${post.id}`,
    type: 'posts',
  }
}

async function resolveSearchScope(
  db: DatabaseClient,
  options: {
    languageCode?: string | null | undefined
    scopeSlug?: string
    scopeType?: SearchScopeType | null
  },
): Promise<SearchScopeInfo | null> {
  const scopeType = options.scopeType
  const scopeSlug = options.scopeSlug?.trim()

  if (!scopeType || !scopeSlug) {
    return null
  }

  if (scopeType === 'board') {
    const rows = await db.select({
      name: v1Boards.name,
      slug: v1Boards.slug,
    }).from(v1Boards).where(and(eq(v1Boards.slug, scopeSlug), eq(v1Boards.status, 'active'))).limit(1)
    if (rows[0]) {
      return {
        href: `/s/${rows[0].slug}`,
        name: rows[0].name,
        slug: rows[0].slug,
        type: 'board',
      }
    }
    return null
  }

  if (scopeType === 'circle') {
    const rows = await db.select({
      name: v1Circles.name,
      slug: v1Circles.slug,
    }).from(v1Circles).where(and(eq(v1Circles.slug, scopeSlug), eq(v1Circles.status, 'active'))).limit(1)
    if (rows[0]) {
      return {
        href: `/c/${rows[0].slug}`,
        name: rows[0].name,
        slug: rows[0].slug,
        type: 'circle',
      }
    }
    return null
  }

  if (scopeType === 'company') {
    const rows = await db.select({
      id: v1Companies.id,
      name: v1Companies.name,
      slug: v1Companies.slug,
    }).from(v1Companies).where(and(eq(v1Companies.slug, scopeSlug), eq(v1Companies.isActive, true))).limit(1)
    if (rows[0]) {
      const translation = (await loadCompanyTranslations(db, [rows[0].id], options.languageCode)).get(rows[0].id.toString())
      return {
        href: `/bc/${rows[0].slug}`,
        name: translation?.name ?? rows[0].name,
        slug: rows[0].slug,
        type: 'company',
      }
    }
    return null
  }

  if (scopeType === 'industry') {
    const rows = await db.select({
      id: v1Industries.id,
      name: v1Industries.name,
      slug: v1Industries.slug,
    }).from(v1Industries).where(and(eq(v1Industries.slug, scopeSlug), eq(v1Industries.isActive, true))).limit(1)
    if (rows[0]) {
      const translation = (await loadIndustryTranslations(db, [rows[0].id], options.languageCode)).get(rows[0].id.toString())
      return {
        href: `/b/${rows[0].slug}`,
        name: translation?.name ?? rows[0].name,
        slug: rows[0].slug,
        type: 'industry',
      }
    }
    return null
  }

  if (scopeType === 'region') {
    const rows = await db.select({
      id: v1Regions.id,
      name: v1Regions.name,
      slug: v1Regions.slug,
    }).from(v1Regions).where(and(eq(v1Regions.slug, scopeSlug), eq(v1Regions.isActive, true))).limit(1)
    if (rows[0]) {
      const translation = (await loadRegionTranslations(db, [rows[0].id], options.languageCode)).get(rows[0].id.toString())
      return {
        href: `/r/${rows[0].slug}`,
        name: translation?.name ?? rows[0].name,
        slug: rows[0].slug,
        type: 'region',
      }
    }
    return null
  }

  const rows = await db.select({
    name: v1CircleChannels.name,
    slug: v1CircleChannels.slug,
  }).from(v1CircleChannels).where(eq(v1CircleChannels.slug, scopeSlug)).limit(1)
  if (rows[0]) {
    return {
      href: `/c/${rows[0].slug}`,
      name: rows[0].name,
      slug: rows[0].slug,
      type: 'channel',
    }
  }
  return null
}

function buildScopedPostFilters(scope: SearchScopeInfo | null): Pick<
  ListPublishedPostsOptions,
  'boardSlug' | 'circleSlug' | 'companySlug' | 'industrySlug' | 'regionSlug'
> {
  if (!scope) {
    return {}
  }

  if (scope.type === 'board') {
    return { boardSlug: scope.slug }
  }
  if (scope.type === 'circle' || scope.type === 'channel') {
    return { circleSlug: scope.slug }
  }
  if (scope.type === 'company') {
    return { companySlug: scope.slug }
  }
  if (scope.type === 'industry') {
    return { industrySlug: scope.slug }
  }
  return { regionSlug: scope.slug }
}

async function searchPosts(
  db: DatabaseClient,
  params: {
    languageCode?: string | null | undefined
    keyword: string
    limit: number
    offset: number
    scope: SearchScopeInfo | null
    sort: SearchSort
    time: SearchTimeRange
  },
) {
  const rawPosts = await listPublishedPosts(db, {
    ...buildScopedPostFilters(params.scope),
    languageCode: params.languageCode,
    limit: params.limit + 1,
    offset: params.offset,
    orderBy: params.sort === 'hot' ? 'hot' : 'latest',
    publishedAfter: getSearchTimeRangeStart(params.time),
    search: params.keyword,
  })

  const sortedPosts = params.sort === 'relevance'
    ? sortByRelevance(rawPosts, {
        getActiveAt: item => item.publishedAt,
        getMetric: item => item.reactionCount + item.commentCount + item.favoriteCount,
        getText: item => `${item.title}\n${item.excerpt ?? ''}`,
        keyword: params.keyword,
      })
    : rawPosts

  const hasNext = sortedPosts.length > params.limit
  const pagePosts = hasNext ? sortedPosts.slice(0, params.limit) : sortedPosts
  const coverMap = await getPostCoverMap(db, pagePosts.map(item => item.id))
  const items = pagePosts.map(item => toSearchPostResult(item, coverMap))

  return {
    countHint: rawPosts.length,
    items,
    nextCursor: hasNext ? String(params.offset + params.limit) : null,
  } as const
}

async function searchUsers(
  db: DatabaseClient,
  params: {
    keyword: string
    limit: number
    offset: number
    sort: SearchSort
  },
) {
  const searchText = `%${params.keyword}%`
  const allUsers = await db.select({
    avatarUrl: v1Users.avatarUrl,
    bio: v1Users.bio,
    createdAt: v1Users.createdAt,
    id: v1Users.id,
    nickname: v1Users.nickname,
    updatedAt: v1Users.updatedAt,
    username: v1Users.username,
  })
    .from(v1Users)
    .where(and(
      eq(v1Users.isBanned, false),
      or(
        ilike(v1Users.username, searchText),
        ilike(v1Users.nickname, searchText),
        ilike(v1Users.bio, searchText),
      )!,
    ))
    .orderBy(desc(v1Users.updatedAt), desc(v1Users.createdAt))
    .limit(800)

  const orderedUsers = params.sort === 'relevance'
    ? sortByRelevance(allUsers, {
        getActiveAt: item => item.updatedAt.toISOString(),
        getMetric: () => 0,
        getText: item => `${item.nickname}\n${item.username}\n${item.bio ?? ''}`,
        keyword: params.keyword,
      })
    : allUsers

  const paged = paginateResultItems(orderedUsers, params.offset, params.limit)
  const items = paged.items.map(item => toSearchEntityResult({
    description: item.bio,
    href: `/u/${item.username}`,
    id: item.id.toString(),
    lastActiveAt: item.updatedAt.toISOString(),
    metric: 0,
    name: item.nickname,
    slug: item.username,
    type: 'users',
  }))

  return {
    countHint: orderedUsers.length,
    items,
    nextCursor: paged.nextCursor,
  } as const
}

function mapSortToDiscoverySort(sort: SearchSort): 'hot' | 'latest' | 'posts' {
  if (sort === 'latest') {
    return 'latest'
  }
  if (sort === 'hot') {
    return 'hot'
  }
  return 'posts'
}

function paginateResultItems<T>(items: T[], offset: number, limit: number) {
  const hasNext = items.length > offset + limit
  return {
    items: items.slice(offset, offset + limit),
    nextCursor: hasNext ? String(offset + limit) : null,
  } as const
}

export async function searchCommunityContent(
  db: DatabaseClient,
  query: {
    languageCode?: string | undefined
    keyword?: string
    limit?: number
    offset?: number
    scopeSlug?: string
    scopeType?: SearchScopeType | null
    sort?: SearchSort
    tab?: SearchTab
    time?: SearchTimeRange
  } = {},
): Promise<CommunitySearchResponse> {
  const keyword = normalizeKeyword(query.keyword)
  const tab = normalizeSearchTab(query.tab)
  const sort = normalizeSearchSort(query.sort)
  const time = normalizeSearchTime(query.time)
  const limit = clampLimit(query.limit, 20, 60)
  const offset = clampOffset(query.offset)
  const scopeInput: {
    scopeSlug?: string
    scopeType?: SearchScopeType | null
  } = {}
  if (query.scopeSlug) {
    scopeInput.scopeSlug = query.scopeSlug
  }
  if (query.scopeType !== undefined) {
    scopeInput.scopeType = query.scopeType
  }
  const languageCode = query.languageCode
  const scope = await resolveSearchScope(db, {
    ...scopeInput,
    languageCode,
  })

  const emptyResult: CommunitySearchResponse = {
    counts: {
      circles: 0,
      companies: 0,
      posts: 0,
      users: 0,
    },
    items: [],
    keyword,
    nextCursor: null,
    scope,
    sections: {
      circles: [],
      companies: [],
      posts: [],
      users: [],
    },
    sort,
    tab,
    time,
  }

  if (!keyword) {
    return emptyResult
  }

  const discoverySort = mapSortToDiscoverySort(sort)

  if (tab === 'posts') {
    const postResult = await searchPosts(db, {
      languageCode,
      keyword,
      limit,
      offset,
      scope,
      sort,
      time,
    })

    return {
      ...emptyResult,
      counts: {
        ...emptyResult.counts,
        posts: postResult.countHint,
      },
      items: postResult.items,
      nextCursor: postResult.nextCursor,
      sections: {
        ...emptyResult.sections,
        posts: postResult.items,
      },
    }
  }

  if (tab === 'circles') {
    const allCircles = await listDiscoveryCircles(db, {
      languageCode,
      limit: 800,
      search: keyword,
      sort: discoverySort,
    })
    const orderedCircles = sort === 'relevance'
      ? sortByRelevance(allCircles, {
          getActiveAt: item => item.lastActiveAt,
          getMetric: item => item.weeklyActivity + item.postCount,
          getText: item => `${item.name}\n${item.summary ?? ''}`,
          keyword,
        })
      : allCircles
    const paged = paginateResultItems(orderedCircles, offset, limit)
    const items = paged.items.map(item => toSearchEntityResult({
      description: item.summary,
      href: `/c/${item.slug}`,
      id: item.id,
      lastActiveAt: item.lastActiveAt,
      metric: item.weeklyActivity + item.postCount,
      name: item.name,
      slug: item.slug,
      type: 'circles',
    }))
    return {
      ...emptyResult,
      counts: {
        ...emptyResult.counts,
        circles: orderedCircles.length,
      },
      items,
      nextCursor: paged.nextCursor,
      sections: {
        ...emptyResult.sections,
        circles: items,
      },
    }
  }

  if (tab === 'companies') {
    const allCompanies = await listDiscoveryCompanies(db, {
      languageCode,
      limit: 800,
      search: keyword,
      sort: discoverySort,
    })
    const orderedCompanies = sort === 'relevance'
      ? sortByRelevance(allCompanies, {
          getActiveAt: item => item.lastActiveAt,
          getMetric: item => item.postCount,
          getText: item => `${item.name}\n${item.summary ?? ''}`,
          keyword,
        })
      : allCompanies
    const paged = paginateResultItems(orderedCompanies, offset, limit)
    const items = paged.items.map(item => toSearchEntityResult({
      description: item.summary,
      href: `/bc/${item.slug}`,
      id: item.id,
      lastActiveAt: item.lastActiveAt,
      metric: item.postCount,
      name: item.name,
      slug: item.slug,
      type: 'companies',
    }))
    return {
      ...emptyResult,
      counts: {
        ...emptyResult.counts,
        companies: orderedCompanies.length,
      },
      items,
      nextCursor: paged.nextCursor,
      sections: {
        ...emptyResult.sections,
        companies: items,
      },
    }
  }

  if (tab === 'users') {
    const userResult = await searchUsers(db, {
      keyword,
      limit,
      offset,
      sort,
    })
    return {
      ...emptyResult,
      counts: {
        ...emptyResult.counts,
        users: userResult.countHint,
      },
      items: userResult.items,
      nextCursor: userResult.nextCursor,
      sections: {
        ...emptyResult.sections,
        users: userResult.items,
      },
    }
  }

  const sectionLimit = Math.min(limit, 5)
  const [postResult, circles, companies, userResult] = await Promise.all([
    searchPosts(db, {
      languageCode,
      keyword,
      limit: sectionLimit,
      offset: 0,
      scope,
      sort,
      time,
    }),
    listDiscoveryCircles(db, { languageCode, limit: sectionLimit, search: keyword, sort: discoverySort }),
    listDiscoveryCompanies(db, { languageCode, limit: sectionLimit, search: keyword, sort: discoverySort }),
    searchUsers(db, { keyword, limit: sectionLimit, offset: 0, sort }),
  ])
  const circleItems = circles.map(item => toSearchEntityResult({
    description: item.summary,
    href: `/c/${item.slug}`,
    id: item.id,
    lastActiveAt: item.lastActiveAt,
    metric: item.weeklyActivity + item.postCount,
    name: item.name,
    slug: item.slug,
    type: 'circles',
  }))
  const companyItems = companies.map(item => toSearchEntityResult({
    description: item.summary,
    href: `/bc/${item.slug}`,
    id: item.id,
    lastActiveAt: item.lastActiveAt,
    metric: item.postCount,
    name: item.name,
    slug: item.slug,
    type: 'companies',
  }))
  const userItems = userResult.items

  return {
    ...emptyResult,
    counts: {
      circles: circleItems.length,
      companies: companyItems.length,
      posts: postResult.countHint,
      users: userItems.length,
    },
    items: [
      ...postResult.items,
      ...companyItems,
      ...circleItems,
      ...userItems,
    ],
    sections: {
      circles: circleItems,
      companies: companyItems,
      posts: postResult.items,
      users: userItems,
    },
  }
}

export async function searchCommunitySuggest(
  db: DatabaseClient,
  query: {
    languageCode?: string | undefined
    keyword?: string
    limit?: number
    scopeSlug?: string
    scopeType?: SearchScopeType | null
  } = {},
): Promise<SearchSuggestResponse> {
  const keyword = normalizeKeyword(query.keyword)
  const scopeInput: {
    scopeSlug?: string
    scopeType?: SearchScopeType | null
  } = {}
  if (query.scopeSlug) {
    scopeInput.scopeSlug = query.scopeSlug
  }
  if (query.scopeType !== undefined) {
    scopeInput.scopeType = query.scopeType
  }
  const scope = await resolveSearchScope(db, {
    ...scopeInput,
    languageCode: query.languageCode,
  })
  const limit = clampLimit(query.limit, 12, 24)

  if (!keyword) {
    return {
      items: [],
      keyword,
      scope,
    }
  }

  const [postResult, circles, companies, userResult] = await Promise.all([
    searchPosts(db, {
      languageCode: query.languageCode,
      keyword,
      limit: 4,
      offset: 0,
      scope,
      sort: 'relevance',
      time: 'all',
    }),
    listDiscoveryCircles(db, { languageCode: query.languageCode, limit: 3, search: keyword, sort: 'posts' }),
    listDiscoveryCompanies(db, { languageCode: query.languageCode, limit: 3, search: keyword, sort: 'posts' }),
    searchUsers(db, { keyword, limit: 3, offset: 0, sort: 'relevance' }),
  ])

  const suggestionItems: SearchSuggestItem[] = [
    {
      description: scope ? `在 ${scope.name} 内搜索帖子` : '全站搜索',
      href: `/search?q=${encodeURIComponent(keyword)}`,
      label: keyword,
      type: 'keyword',
      value: keyword,
    },
    ...companies.map(item => ({
      description: item.summary,
      href: `/bc/${item.slug}`,
      label: item.name,
      type: 'companies' as const,
      value: item.slug,
    })),
    ...circles.map(item => ({
      description: item.summary,
      href: `/c/${item.slug}`,
      label: item.name,
      type: 'circles' as const,
      value: item.slug,
    })),
    ...userResult.items.map(item => ({
      description: item.description,
      href: item.href,
      label: item.name,
      type: 'users' as const,
      value: item.slug,
    })),
    ...postResult.items.map(item => ({
      description: item.excerpt,
      href: item.href,
      label: item.title,
      type: 'posts' as const,
      value: item.id,
    })),
  ]

  const unique = new Map<string, SearchSuggestItem>()
  for (const item of suggestionItems) {
    const key = `${item.type}:${item.href}`
    if (!unique.has(key)) {
      unique.set(key, item)
    }
  }

  return {
    items: [...unique.values()].slice(0, limit),
    keyword,
    scope,
  }
}

export async function getSearchHotKeywords(
  db: DatabaseClient,
  options: {
    languageCode?: string | null | undefined
    limit?: number
  } = {},
) {
  const limit = clampLimit(options.limit, 10, 20)
  const [tags, posts, boards] = await Promise.all([
    getDiscoveryTags(db, { languageCode: options.languageCode }),
    listPublishedPosts(db, {
      languageCode: options.languageCode,
      limit,
      orderBy: 'hot',
    }),
    listDiscoveryBoards(db, {
      languageCode: options.languageCode ?? undefined,
      limit,
      sort: 'posts',
    }),
  ])

  const normalizeHotKeyword = (value: string) => value
    .replace(HOT_KEYWORD_SYMBOL_PATTERN, ' ')
    .replace(HOT_KEYWORD_SPACE_PATTERN, ' ')
    .trim()
    .slice(0, 24)

  const values = [
    ...tags.map(item => item.name),
    ...boards.map(item => item.name),
    ...posts.map(item => item.title),
  ]
    .map(normalizeHotKeyword)
    .filter(item => item.length >= 2)

  return [...new Set(values)].slice(0, limit)
}
