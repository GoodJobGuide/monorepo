import type { DatabaseClient, UserFeedExclusions } from '@goodjob/db'
import type { Request, Response } from 'express'
import type { Redis } from 'ioredis'
import type { IncomingMessage } from 'node:http'
import type { getCommunityServiceConfig } from '../config'
import {
  getCommunityBootstrap,
  getDiscoveryBoardDetail,
  getDiscoveryCircleDetail,
  getDiscoveryCompanyDetail,
  getDiscoveryIndustryDetail,
  getDiscoveryRegionDetail,
  getDiscoveryTags,
  getPublishedPostDetail,
  getSearchHotKeywords,
  getUserFeedExclusions,
  getUserPreferredLanguageCodeByUserId,
  listActiveBoards,
  listActiveIndustries,
  listActiveRegions,
  listDiscoveryBoards,
  listDiscoveryCircles,
  listDiscoveryCompanies,
  listDiscoveryIndustries,
  listDiscoveryRegions,
  listPublishedPosts,
  parseAcceptLanguage,
  recordPostPageVisit,
  resolveLanguageCode,
  searchCommunityContent,
  searchCommunitySuggest,
} from '@goodjob/db'
import { All, Controller, Inject, Req, Res } from '@nestjs/common'
import { resolveCurrentUserId } from '../auth/current-user'
import { buildFeedCacheKey, buildSearchCacheKey, computeETag, getCachedOrFetch, handleETagNegotiation } from '../cache'
import { handleCirclesRoute } from '../circles/router'
import { COMMUNITY_CONFIG, DATABASE_CLIENT, REDIS_CLIENT } from '../common/constants'
import { handleEngagementRoute } from '../engagement/router'
import { createHttpError, writeError, writeJson } from '../http'
import { handleMeRoute } from '../me/router'
import { handleNotificationsRoute } from '../notifications/router'
import { handlePostsWriteRoute } from '../posts/router'
import { handleReportsRoute } from '../reports/router'
import { handleSSERoute } from '../sse/router'
import { handleUserHomeRoute } from '../users/router'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function readNumericQuery(value: string | null) {
  if (!value)
    return undefined
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : undefined
}

function readSlugList(value: string | null) {
  if (!value)
    return undefined
  const normalized = [...new Set(value.split(',').map(i => i.trim()).filter(Boolean))]
  return normalized.length > 0 ? normalized : undefined
}

function readFeedFilters(url: URL) {
  const limit = readNumericQuery(url.searchParams.get('limit'))
  const sort = url.searchParams.get('sort')
  const time = url.searchParams.get('time')
  return {
    boardSlug: url.searchParams.get('board') ?? undefined,
    companySlug: url.searchParams.get('company') ?? undefined,
    industrySlug: url.searchParams.get('industry') ?? undefined,
    limit,
    regionSlug: url.searchParams.get('region') ?? undefined,
    search: url.searchParams.get('q') ?? url.searchParams.get('search') ?? undefined,
    sort: sort === 'hot' ? 'hot' as const : 'latest' as const,
    tagSlug: url.searchParams.get('tag') ?? undefined,
    time: ['24h', '7d', '30d', '1y', 'all'].includes(time ?? '') ? time as any : undefined,
  }
}

function readListQuery(url: URL) {
  return {
    industrySlug: url.searchParams.get('industry') ?? undefined,
    level: url.searchParams.get('level') ?? undefined,
    limit: readNumericQuery(url.searchParams.get('limit')),
    parentSlug: url.searchParams.get('parent') ?? undefined,
    regionSlug: url.searchParams.get('region') ?? undefined,
    search: url.searchParams.get('search') ?? undefined,
    sort: url.searchParams.get('sort') ?? undefined,
  }
}

@Controller()
export class CommunityController {
  constructor(
    @Inject(COMMUNITY_CONFIG) private readonly config: ReturnType<typeof getCommunityServiceConfig>,
    @Inject(DATABASE_CLIENT) private readonly db: DatabaseClient,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {}

  private async resolveLanguageCode(request: IncomingMessage, url: URL) {
    const manualLang = url.searchParams.get('lang')
      ?? url.searchParams.get('language_code')
      ?? url.searchParams.get('languageCode')
    if (manualLang)
      return resolveLanguageCode(manualLang)

    const userId = await resolveCurrentUserId({
      config: this.config,
      db: this.db,
      redis: this.redis,
      request,
    })
    if (userId) {
      const preferred = await getUserPreferredLanguageCodeByUserId(this.db, userId)
      if (preferred)
        return preferred
    }

    const acceptLang = parseAcceptLanguage(request.headers['accept-language'])
    return acceptLang ?? resolveLanguageCode()
  }

  @All('api/v1/*path')
  async handleAll(@Req() req: Request, @Res() res: Response) {
    try {
      const url = new URL(req.originalUrl ?? req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`)
      const pathname = url.pathname
      const method = req.method

      const ctx = {
        config: this.config,
        db: this.db,
        redis: this.redis,
        request: req,
        response: res,
        url,
      }

      // Delegate to module routers (they write response directly)
      // Note: notifications must come before me, as both match /api/v1/me/*
      if (await handleNotificationsRoute(ctx))
        return
      if (await handleMeRoute(ctx))
        return
      if (await handleUserHomeRoute(ctx))
        return
      if (await handlePostsWriteRoute(ctx))
        return
      if (await handleEngagementRoute(ctx))
        return
      if (await handleReportsRoute(ctx))
        return
      if (await handleCirclesRoute(ctx))
        return
      if (await handleSSERoute(ctx))
        return
      // Inline read-only routes
      if (method === 'GET' && pathname === '/api/v1/bootstrap') {
        const lang = await this.resolveLanguageCode(req, url)
        const payload = await getCachedOrFetch(this.redis, `bootstrap:${lang}`, 120, () =>
          getCommunityBootstrap(this.db, { languageCode: lang }))
        const etag = computeETag(payload)
        if (handleETagNegotiation(req, res, etag))
          return
        writeJson(res, 200, payload)
        return
      }

      if (method === 'GET' && pathname === '/api/v1/boards') {
        const boards = await getCachedOrFetch(this.redis, 'boards', 120, () =>
          listActiveBoards(this.db))
        writeJson(res, 200, { items: boards })
        return
      }

      if (method === 'GET' && pathname === '/api/v1/regions') {
        const lang = await this.resolveLanguageCode(req, url)
        const regions = await getCachedOrFetch(this.redis, `regions:${lang}`, 120, () =>
          listActiveRegions(this.db, { languageCode: lang }))
        writeJson(res, 200, { items: regions })
        return
      }

      if (method === 'GET' && pathname === '/api/v1/industries') {
        const lang = await this.resolveLanguageCode(req, url)
        const industries = await getCachedOrFetch(this.redis, `industries:${lang}`, 120, () =>
          listActiveIndustries(this.db, { languageCode: lang }))
        writeJson(res, 200, { items: industries })
        return
      }

      if (method === 'GET' && pathname === '/api/v1/tags') {
        const lang = await this.resolveLanguageCode(req, url)
        const tags = await getDiscoveryTags(this.db, { languageCode: lang })
        writeJson(res, 200, { items: tags })
        return
      }

      if (method === 'GET' && pathname === '/api/v1/search') {
        const lang = await this.resolveLanguageCode(req, url)
        const limit = readNumericQuery(url.searchParams.get('limit'))
        const offset = readNumericQuery(url.searchParams.get('cursor')) ?? readNumericQuery(url.searchParams.get('offset'))
        const scopeType = url.searchParams.get('scopeType')
        const scopeSlug = url.searchParams.get('scopeSlug') ?? url.searchParams.get('scope')
        const input: Record<string, any> = { languageCode: lang }
        const keyword = url.searchParams.get('q') ?? url.searchParams.get('keyword')
        if (keyword)
          input.keyword = keyword
        if (limit !== undefined)
          input.limit = limit
        if (offset !== undefined)
          input.offset = offset
        if (scopeSlug)
          input.scopeSlug = scopeSlug
        if (['board', 'channel', 'circle', 'company', 'industry', 'region'].includes(scopeType ?? ''))
          input.scopeType = scopeType
        const sort = url.searchParams.get('sort')
        if (['hot', 'latest', 'relevance'].includes(sort ?? ''))
          input.sort = sort
        const tab = url.searchParams.get('tab')
        if (['all', 'circles', 'companies', 'posts', 'users'].includes(tab ?? ''))
          input.tab = tab
        const time = url.searchParams.get('time')
        if (['all', '24h', '7d', '30d', '1y'].includes(time ?? ''))
          input.time = time

        const cacheKey = buildSearchCacheKey(input)
        const payload = await getCachedOrFetch(this.redis, cacheKey, 60, () =>
          searchCommunityContent(this.db, input))
        const etag = computeETag(payload)
        if (handleETagNegotiation(req, res, etag))
          return
        writeJson(res, 200, payload)
        return
      }

      if (method === 'GET' && pathname === '/api/v1/search/suggest') {
        const lang = await this.resolveLanguageCode(req, url)
        const limit = readNumericQuery(url.searchParams.get('limit'))
        const scopeType = url.searchParams.get('scopeType')
        const scopeSlug = url.searchParams.get('scopeSlug') ?? url.searchParams.get('scope')
        const input: Record<string, any> = { languageCode: lang }
        const keyword = url.searchParams.get('q') ?? url.searchParams.get('keyword')
        if (keyword)
          input.keyword = keyword
        if (limit !== undefined)
          input.limit = limit
        if (scopeSlug)
          input.scopeSlug = scopeSlug
        if (['board', 'channel', 'circle', 'company', 'industry', 'region'].includes(scopeType ?? ''))
          input.scopeType = scopeType
        const cacheKey = buildSearchCacheKey({ ...input, _type: 'suggest' })
        const payload = await getCachedOrFetch(this.redis, cacheKey, 60, () =>
          searchCommunitySuggest(this.db, input))
        const etag = computeETag(payload)
        if (handleETagNegotiation(req, res, etag))
          return
        writeJson(res, 200, payload)
        return
      }

      if (method === 'GET' && pathname === '/api/v1/search/hot') {
        const lang = await this.resolveLanguageCode(req, url)
        const limit = readNumericQuery(url.searchParams.get('limit'))
        const items = await getSearchHotKeywords(this.db, limit !== undefined ? { languageCode: lang, limit } : { languageCode: lang })
        writeJson(res, 200, { items })
        return
      }

      // Discovery list endpoints
      if (method === 'GET' && pathname === '/api/v1/discovery/boards') {
        const lang = await this.resolveLanguageCode(req, url)
        const q = readListQuery(url)
        const items = await listDiscoveryBoards(this.db, { languageCode: lang, limit: q.limit, search: q.search, sort: q.sort as any })
        writeJson(res, 200, { items })
        return
      }
      if (method === 'GET' && pathname === '/api/v1/discovery/industries') {
        const lang = await this.resolveLanguageCode(req, url)
        const q = readListQuery(url)
        const items = await listDiscoveryIndustries(this.db, { languageCode: lang, limit: q.limit, parentSlug: q.parentSlug, search: q.search, sort: q.sort as any })
        writeJson(res, 200, { items })
        return
      }
      if (method === 'GET' && pathname === '/api/v1/discovery/regions') {
        const lang = await this.resolveLanguageCode(req, url)
        const q = readListQuery(url)
        const items = await listDiscoveryRegions(this.db, { languageCode: lang, level: q.level, limit: q.limit, search: q.search, sort: q.sort as any })
        writeJson(res, 200, { items })
        return
      }
      if (method === 'GET' && pathname === '/api/v1/discovery/companies') {
        const lang = await this.resolveLanguageCode(req, url)
        const q = readListQuery(url)
        const items = await listDiscoveryCompanies(this.db, { industrySlug: q.industrySlug, languageCode: lang, limit: q.limit, regionSlug: q.regionSlug, search: q.search, sort: q.sort as any })
        writeJson(res, 200, { items })
        return
      }
      if (method === 'GET' && pathname === '/api/v1/discovery/circles') {
        const lang = await this.resolveLanguageCode(req, url)
        const q = readListQuery(url)
        const items = await listDiscoveryCircles(this.db, { industrySlug: q.industrySlug, languageCode: lang, limit: q.limit, regionSlug: q.regionSlug, search: q.search, sort: q.sort as any })
        writeJson(res, 200, { items })
        return
      }

      // Discovery detail endpoints
      if (method === 'GET' && pathname.startsWith('/api/v1/discovery/boards/')) {
        const lang = await this.resolveLanguageCode(req, url)
        const slug = pathname.replace('/api/v1/discovery/boards/', '')
        const detail = await getDiscoveryBoardDetail(this.db, slug, { ...readFeedFilters(url), languageCode: lang })
        if (!detail) {
          writeError(res, createHttpError(404, 'NOT_FOUND', 'Not Found'))
          return
        }
        writeJson(res, 200, detail)
        return
      }
      if (method === 'GET' && pathname.startsWith('/api/v1/discovery/industries/')) {
        const lang = await this.resolveLanguageCode(req, url)
        const slug = pathname.replace('/api/v1/discovery/industries/', '')
        const detail = await getDiscoveryIndustryDetail(this.db, slug, { ...readFeedFilters(url), languageCode: lang })
        if (!detail) {
          writeError(res, createHttpError(404, 'NOT_FOUND', 'Not Found'))
          return
        }
        writeJson(res, 200, detail)
        return
      }
      if (method === 'GET' && pathname.startsWith('/api/v1/discovery/regions/')) {
        const lang = await this.resolveLanguageCode(req, url)
        const slug = pathname.replace('/api/v1/discovery/regions/', '')
        const detail = await getDiscoveryRegionDetail(this.db, slug, { ...readFeedFilters(url), languageCode: lang })
        if (!detail) {
          writeError(res, createHttpError(404, 'NOT_FOUND', 'Not Found'))
          return
        }
        writeJson(res, 200, detail)
        return
      }
      if (method === 'GET' && pathname.startsWith('/api/v1/discovery/companies/')) {
        const lang = await this.resolveLanguageCode(req, url)
        const slug = pathname.replace('/api/v1/discovery/companies/', '')
        const detail = await getDiscoveryCompanyDetail(this.db, slug, { ...readFeedFilters(url), languageCode: lang })
        if (!detail) {
          writeError(res, createHttpError(404, 'NOT_FOUND', 'Not Found'))
          return
        }
        writeJson(res, 200, detail)
        return
      }
      if (method === 'GET' && pathname.startsWith('/api/v1/discovery/circles/')) {
        const lang = await this.resolveLanguageCode(req, url)
        const slug = pathname.replace('/api/v1/discovery/circles/', '')
        const detail = await getDiscoveryCircleDetail(this.db, slug, { ...readFeedFilters(url), languageCode: lang })
        if (!detail) {
          writeError(res, createHttpError(404, 'NOT_FOUND', 'Not Found'))
          return
        }
        writeJson(res, 200, detail)
        return
      }

      // Feed
      if (method === 'GET' && pathname === '/api/v1/feed') {
        const lang = await this.resolveLanguageCode(req, url)
        const userId = await resolveCurrentUserId({ config: this.config, db: this.db, redis: this.redis, request: req })
        const options: Record<string, any> = {}
        const fields: [string, string][] = [
          ['board', 'boardSlug'],
          ['company', 'companySlug'],
          ['circle', 'circleSlug'],
          ['industry', 'industrySlug'],
          ['region', 'regionSlug'],
          ['tag', 'tagSlug'],
        ]
        for (const [param, key] of fields) {
          const v = url.searchParams.get(param)
          if (v)
            options[key] = v
        }
        const featured = url.searchParams.get('featured')
        if (featured === '1' || featured === 'true')
          options.featuredOnly = true
        const regionSlugs = readSlugList(url.searchParams.get('regions'))
        const industrySlugs = readSlugList(url.searchParams.get('industries'))
        if (regionSlugs)
          options.regionSlugs = regionSlugs
        if (industrySlugs)
          options.industrySlugs = industrySlugs
        const sort = url.searchParams.get('sort')
        if (sort === 'active' || sort === 'hot' || sort === 'latest')
          options.orderBy = sort
        const limit = url.searchParams.get('limit')
        const cursor = url.searchParams.get('cursor')
        if (limit)
          options.limit = Number(limit)
        if (cursor)
          options.offset = Number(cursor)
        const protection = url.searchParams.get('protection')
        if (protection === '1' || protection === 'true')
          options.protectionModeEnabled = true
        options.languageCode = lang
        if (userId)
          options.currentUserId = BigInt(userId)

        const requestedLimit = Math.min(Math.max(options.limit ?? 20, 1), 40)
        const offset = Math.max(options.offset ?? 0, 0)

        // Pre-fetch and cache user exclusions separately (60s TTL).
        // This allows the base feed query to be cached for ALL users.
        let exclusions: UserFeedExclusions | undefined
        if (userId) {
          const exclusionCacheKey = `user-exclusions:${userId}`
          exclusions = await getCachedOrFetch(
            this.redis,
            exclusionCacheKey,
            60,
            () => getUserFeedExclusions(this.db, BigInt(userId)),
          )
          options.exclusions = exclusions
          // Remove currentUserId so listPublishedPosts won't re-query exclusions
          delete options.currentUserId
        }

        const feedCacheKey = buildFeedCacheKey({
          ...options,
          // Include exclusion fingerprint in cache key for per-user differentiation
          _ep: exclusions ? exclusions.excludePostIds.length : 0,
          _ea: exclusions ? exclusions.excludeAuthorUserIds.map(String).join(',') : '',
          limit: requestedLimit + 1,
          offset,
        })
        const fetchPosts = () => listPublishedPosts(this.db, { ...options, limit: requestedLimit + 1, offset })
        const posts = await getCachedOrFetch(this.redis, feedCacheKey, 15, fetchPosts)
        const hasNext = posts.length > requestedLimit
        const feedData = {
          items: hasNext ? posts.slice(0, requestedLimit) : posts,
          nextCursor: hasNext ? String(offset + requestedLimit) : null,
        }
        const etag = computeETag(feedData)
        if (handleETagNegotiation(req, res, etag))
          return
        writeJson(res, 200, feedData)
        return
      }

      // Post detail (read-only GET)
      if (method === 'GET' && pathname.startsWith('/api/v1/posts/')) {
        const postId = pathname.replace('/api/v1/posts/', '')
        if (!UUID_RE.test(postId)) {
          writeError(res, createHttpError(404, 'NOT_FOUND', 'Not Found'))
          return
        }
        const lang = await this.resolveLanguageCode(req, url)
        const currentUserId = await resolveCurrentUserId({ config: this.config, db: this.db, redis: this.redis, request: req })
        const post = await getPublishedPostDetail(this.db, postId, { currentUserId, languageCode: lang })
        if (!post) {
          writeError(res, createHttpError(404, 'NOT_FOUND', 'Not Found'))
          return
        }
        if (currentUserId) {
          void recordPostPageVisit(this.db, postId, currentUserId)
        }
        writeJson(res, 200, post)
        return
      }

      writeError(res, createHttpError(404, 'NOT_FOUND', 'Not Found'))
    }
    catch (error) {
      if (!res.headersSent) {
        const message = error instanceof Error ? error.message : 'Unknown error'
        writeError(res, createHttpError(500, 'INTERNAL_SERVER_ERROR', message))
      }
    }
  }
}
