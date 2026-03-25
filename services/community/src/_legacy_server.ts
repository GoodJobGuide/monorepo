import type { DatabaseClient } from '@goodjob/db'
import type { Redis } from 'ioredis'
import type { IncomingMessage } from 'node:http'
import { createServer } from 'node:http'
import process from 'node:process'

import {
  closeDbConnection,
  createDbConnection,
  enableSlowQueryMonitoring,
  getCommunityBootstrap,
  getDiscoveryBoardDetail,
  getDiscoveryCircleDetail,
  getDiscoveryCompanyDetail,
  getDiscoveryIndustryDetail,
  getDiscoveryRegionDetail,
  getDiscoveryTags,
  getPublishedPostDetail,
  getSearchHotKeywords,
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

import { resolveCurrentUserId } from './auth/current-user'
import { buildFeedCacheKey, buildSearchCacheKey, computeETag, getCachedOrFetch, handleETagNegotiation } from './cache'
import { getCommunityServiceConfig } from './config'
import { handleEngagementRoute } from './engagement/router'
import { applyCorsHeaders, createHttpError, writeError, writeJson } from './http'
import { handleMeRoute } from './me/router'
import { handleNotificationsRoute } from './notifications/router'
import { handlePostsWriteRoute } from './posts/router'
import { createRedisClient } from './redis'
import { handleSSERoute } from './sse/router'
import { handleUploadRoute } from './upload/router'
import { handleUserHomeRoute } from './users/router'

function writeNotFound(response: import('node:http').ServerResponse) {
  writeError(response, createHttpError(404, 'NOT_FOUND', 'Not Found'))
}

function readNumericQuery(value: string | null) {
  if (!value) {
    return undefined
  }
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) {
    return undefined
  }
  return parsed
}

function readFeedFilters(url: URL) {
  const limit = readNumericQuery(url.searchParams.get('limit'))
  const sort = url.searchParams.get('sort')
  const normalizedSort = sort === 'hot' ? 'hot' : 'latest'
  const time = url.searchParams.get('time')
  const normalizedTime = time === '24h' || time === '7d' || time === '30d' || time === '1y' || time === 'all'
    ? time
    : undefined

  return {
    boardSlug: url.searchParams.get('board') ?? undefined,
    companySlug: url.searchParams.get('company') ?? undefined,
    industrySlug: url.searchParams.get('industry') ?? undefined,
    limit,
    regionSlug: url.searchParams.get('region') ?? undefined,
    search: url.searchParams.get('q') ?? url.searchParams.get('search') ?? undefined,
    sort: normalizedSort,
    tagSlug: url.searchParams.get('tag') ?? undefined,
    time: normalizedTime,
  } as const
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
  } as const
}

function readSlugList(value: string | null) {
  if (!value) {
    return undefined
  }
  const normalized = [...new Set(value.split(',').map(item => item.trim()).filter(Boolean))]
  return normalized.length > 0 ? normalized : undefined
}

function readManualLanguage(url: URL) {
  return url.searchParams.get('lang')
    ?? url.searchParams.get('language_code')
    ?? url.searchParams.get('languageCode')
}

async function resolveRequestLanguageCode(input: {
  config: ReturnType<typeof getCommunityServiceConfig>
  db: DatabaseClient
  redis: Redis
  request: IncomingMessage
  url: URL
}) {
  const manualLanguage = readManualLanguage(input.url)
  if (manualLanguage) {
    return resolveLanguageCode(manualLanguage)
  }

  const currentUserId = await resolveCurrentUserId({
    config: input.config,
    db: input.db,
    redis: input.redis,
    request: input.request,
  })
  if (currentUserId) {
    const preferred = await getUserPreferredLanguageCodeByUserId(input.db, currentUserId)
    if (preferred) {
      return preferred
    }
  }

  const acceptLanguage = parseAcceptLanguage(input.request.headers['accept-language'])
  return acceptLanguage ?? resolveLanguageCode()
}

async function main() {
  const config = getCommunityServiceConfig()
  if (!config.databaseUrl) {
    throw new Error('DATABASE_URL is required for @goodjob/service-community')
  }

  const connection = createDbConnection({
    connectionString: config.databaseUrl,
  })
  await enableSlowQueryMonitoring(connection)
  const redis = createRedisClient(config.redisUrl)
  await redis.connect()

  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`)

      applyCorsHeaders({
        config,
        request,
        response,
      })

      if (request.method === 'OPTIONS') {
        response.statusCode = 204
        response.end()
        return
      }

      const meHandled = await handleMeRoute({
        config,
        db: connection.db,
        redis,
        request,
        response,
        url,
      })
      if (meHandled) {
        return
      }

      const userHomeHandled = await handleUserHomeRoute({
        config,
        db: connection.db,
        redis,
        request,
        response,
        url,
      })
      if (userHomeHandled) {
        return
      }

      const postsHandled = await handlePostsWriteRoute({
        config,
        db: connection.db,
        redis,
        request,
        response,
        url,
      })
      if (postsHandled) {
        return
      }

      const engagementHandled = await handleEngagementRoute({
        config,
        db: connection.db,
        redis,
        request,
        response,
        url,
      })
      if (engagementHandled) {
        return
      }

      const sseHandled = await handleSSERoute({
        config,
        db: connection.db,
        redis,
        request,
        response,
        url,
      })
      if (sseHandled) {
        return
      }

      const uploadHandled = await handleUploadRoute({
        config,
        db: connection.db,
        redis,
        request,
        response,
        url,
      })
      if (uploadHandled) {
        return
      }

      const notificationsHandled = await handleNotificationsRoute({
        config,
        db: connection.db,
        redis,
        request,
        response,
        url,
      })
      if (notificationsHandled) {
        return
      }

      if (request.method === 'GET' && url.pathname === '/health') {
        writeJson(response, 200, {
          service: 'community',
          status: 'ok',
          uptime: process.uptime(),
          version: process.env.APP_VERSION ?? 'dev',
          time: new Date().toISOString(),
        })
        return
      }

      if (request.method === 'GET' && url.pathname === '/api/v1/bootstrap') {
        const languageCode = await resolveRequestLanguageCode({
          config,
          db: connection.db,
          redis,
          request,
          url,
        })
        const payload = await getCachedOrFetch(
          redis,
          `bootstrap:${languageCode}`,
          120,
          () => getCommunityBootstrap(connection.db, { languageCode }),
        )
        const bootstrapEtag = computeETag(payload)
        if (handleETagNegotiation(request, response, bootstrapEtag)) {
          return
        }
        writeJson(response, 200, payload)
        return
      }

      if (request.method === 'GET' && url.pathname === '/api/v1/boards') {
        const boards = await getCachedOrFetch(redis, 'boards', 120, () =>
          listActiveBoards(connection.db))
        writeJson(response, 200, {
          items: boards,
        })
        return
      }

      if (request.method === 'GET' && url.pathname === '/api/v1/regions') {
        const languageCode = await resolveRequestLanguageCode({
          config,
          db: connection.db,
          redis,
          request,
          url,
        })
        const regions = await getCachedOrFetch(
          redis,
          `regions:${languageCode}`,
          120,
          () => listActiveRegions(connection.db, { languageCode }),
        )
        writeJson(response, 200, {
          items: regions,
        })
        return
      }

      if (request.method === 'GET' && url.pathname === '/api/v1/industries') {
        const languageCode = await resolveRequestLanguageCode({
          config,
          db: connection.db,
          redis,
          request,
          url,
        })
        const industries = await getCachedOrFetch(
          redis,
          `industries:${languageCode}`,
          120,
          () => listActiveIndustries(connection.db, { languageCode }),
        )
        writeJson(response, 200, {
          items: industries,
        })
        return
      }

      if (request.method === 'GET' && url.pathname === '/api/v1/tags') {
        const languageCode = await resolveRequestLanguageCode({
          config,
          db: connection.db,
          redis,
          request,
          url,
        })
        const tags = await getDiscoveryTags(connection.db, { languageCode })
        writeJson(response, 200, {
          items: tags,
        })
        return
      }

      if (request.method === 'GET' && url.pathname === '/api/v1/search') {
        const languageCode = await resolveRequestLanguageCode({
          config,
          db: connection.db,
          redis,
          request,
          url,
        })
        const limit = readNumericQuery(url.searchParams.get('limit'))
        const offset = readNumericQuery(url.searchParams.get('cursor')) ?? readNumericQuery(url.searchParams.get('offset'))
        const scopeType = url.searchParams.get('scopeType')
        const scopeSlug = url.searchParams.get('scopeSlug') ?? url.searchParams.get('scope')
        const payloadInput: {
          languageCode?: string
          keyword?: string
          limit?: number
          offset?: number
          scopeSlug?: string
          scopeType?: 'board' | 'channel' | 'circle' | 'company' | 'industry' | 'region' | null
          sort?: 'hot' | 'latest' | 'relevance'
          tab?: 'all' | 'circles' | 'companies' | 'posts' | 'users'
          time?: '1y' | '24h' | '30d' | '7d' | 'all'
        } = {}
        payloadInput.languageCode = languageCode
        const keyword = url.searchParams.get('q') ?? url.searchParams.get('keyword')
        if (keyword) {
          payloadInput.keyword = keyword
        }
        if (limit !== undefined) {
          payloadInput.limit = limit
        }
        if (offset !== undefined) {
          payloadInput.offset = offset
        }
        if (scopeSlug) {
          payloadInput.scopeSlug = scopeSlug
        }
        if (scopeType === 'board' || scopeType === 'channel' || scopeType === 'circle' || scopeType === 'company' || scopeType === 'industry' || scopeType === 'region') {
          payloadInput.scopeType = scopeType
        }
        const sort = url.searchParams.get('sort')
        if (sort === 'hot' || sort === 'latest' || sort === 'relevance') {
          payloadInput.sort = sort
        }
        const tab = url.searchParams.get('tab')
        if (tab === 'all' || tab === 'circles' || tab === 'companies' || tab === 'posts' || tab === 'users') {
          payloadInput.tab = tab
        }
        const time = url.searchParams.get('time')
        if (time === 'all' || time === '24h' || time === '7d' || time === '30d' || time === '1y') {
          payloadInput.time = time
        }
        const searchCacheKey = buildSearchCacheKey(payloadInput)
        const payload = await getCachedOrFetch(redis, searchCacheKey, 60, () =>
          searchCommunityContent(connection.db, payloadInput))
        const etag = computeETag(payload)
        if (handleETagNegotiation(request, response, etag)) {
          return
        }
        writeJson(response, 200, payload)
        return
      }

      if (request.method === 'GET' && url.pathname === '/api/v1/search/suggest') {
        const languageCode = await resolveRequestLanguageCode({
          config,
          db: connection.db,
          redis,
          request,
          url,
        })
        const limit = readNumericQuery(url.searchParams.get('limit'))
        const scopeType = url.searchParams.get('scopeType')
        const scopeSlug = url.searchParams.get('scopeSlug') ?? url.searchParams.get('scope')
        const payloadInput: {
          languageCode?: string
          keyword?: string
          limit?: number
          scopeSlug?: string
          scopeType?: 'board' | 'channel' | 'circle' | 'company' | 'industry' | 'region' | null
        } = {}
        payloadInput.languageCode = languageCode
        const keyword = url.searchParams.get('q') ?? url.searchParams.get('keyword')
        if (keyword) {
          payloadInput.keyword = keyword
        }
        if (limit !== undefined) {
          payloadInput.limit = limit
        }
        if (scopeSlug) {
          payloadInput.scopeSlug = scopeSlug
        }
        if (scopeType === 'board' || scopeType === 'channel' || scopeType === 'circle' || scopeType === 'company' || scopeType === 'industry' || scopeType === 'region') {
          payloadInput.scopeType = scopeType
        }
        const suggestCacheKey = buildSearchCacheKey({ ...payloadInput, _type: 'suggest' })
        const payload = await getCachedOrFetch(redis, suggestCacheKey, 60, () =>
          searchCommunitySuggest(connection.db, payloadInput))
        const suggestEtag = computeETag(payload)
        if (handleETagNegotiation(request, response, suggestEtag)) {
          return
        }
        writeJson(response, 200, payload)
        return
      }

      if (request.method === 'GET' && url.pathname === '/api/v1/search/hot') {
        const languageCode = await resolveRequestLanguageCode({
          config,
          db: connection.db,
          redis,
          request,
          url,
        })
        const limit = readNumericQuery(url.searchParams.get('limit'))
        const items = await getSearchHotKeywords(
          connection.db,
          limit !== undefined ? { languageCode, limit } : { languageCode },
        )
        writeJson(response, 200, {
          items,
        })
        return
      }

      if (request.method === 'GET' && url.pathname === '/api/v1/discovery/boards') {
        const languageCode = await resolveRequestLanguageCode({
          config,
          db: connection.db,
          redis,
          request,
          url,
        })
        const query = readListQuery(url)
        const items = await listDiscoveryBoards(connection.db, {
          languageCode,
          limit: query.limit,
          search: query.search,
          sort: query.sort as 'active' | 'hot' | 'latest' | 'posts' | undefined,
        })
        writeJson(response, 200, { items })
        return
      }

      if (request.method === 'GET' && url.pathname === '/api/v1/discovery/industries') {
        const languageCode = await resolveRequestLanguageCode({
          config,
          db: connection.db,
          redis,
          request,
          url,
        })
        const query = readListQuery(url)
        const items = await listDiscoveryIndustries(connection.db, {
          languageCode,
          limit: query.limit,
          parentSlug: query.parentSlug,
          search: query.search,
          sort: query.sort as 'active' | 'hot' | 'latest' | 'posts' | undefined,
        })
        writeJson(response, 200, { items })
        return
      }

      if (request.method === 'GET' && url.pathname === '/api/v1/discovery/regions') {
        const languageCode = await resolveRequestLanguageCode({
          config,
          db: connection.db,
          redis,
          request,
          url,
        })
        const query = readListQuery(url)
        const items = await listDiscoveryRegions(connection.db, {
          languageCode,
          level: query.level,
          limit: query.limit,
          search: query.search,
          sort: query.sort as 'active' | 'hot' | 'latest' | 'posts' | undefined,
        })
        writeJson(response, 200, { items })
        return
      }

      if (request.method === 'GET' && url.pathname === '/api/v1/discovery/companies') {
        const languageCode = await resolveRequestLanguageCode({
          config,
          db: connection.db,
          redis,
          request,
          url,
        })
        const query = readListQuery(url)
        const items = await listDiscoveryCompanies(connection.db, {
          industrySlug: query.industrySlug,
          languageCode,
          limit: query.limit,
          regionSlug: query.regionSlug,
          search: query.search,
          sort: query.sort as 'active' | 'hot' | 'latest' | 'posts' | undefined,
        })
        writeJson(response, 200, { items })
        return
      }

      if (request.method === 'GET' && url.pathname === '/api/v1/discovery/circles') {
        const languageCode = await resolveRequestLanguageCode({
          config,
          db: connection.db,
          redis,
          request,
          url,
        })
        const query = readListQuery(url)
        const items = await listDiscoveryCircles(connection.db, {
          industrySlug: query.industrySlug,
          languageCode,
          limit: query.limit,
          regionSlug: query.regionSlug,
          search: query.search,
          sort: query.sort as 'active' | 'hot' | 'latest' | 'posts' | undefined,
        })
        writeJson(response, 200, { items })
        return
      }

      if (request.method === 'GET' && url.pathname.startsWith('/api/v1/discovery/boards/')) {
        const languageCode = await resolveRequestLanguageCode({
          config,
          db: connection.db,
          redis,
          request,
          url,
        })
        const slug = url.pathname.replace('/api/v1/discovery/boards/', '')
        const detail = await getDiscoveryBoardDetail(connection.db, slug, {
          ...readFeedFilters(url),
          languageCode,
        })
        if (!detail) {
          writeNotFound(response)
          return
        }
        writeJson(response, 200, detail)
        return
      }

      if (request.method === 'GET' && url.pathname.startsWith('/api/v1/discovery/industries/')) {
        const languageCode = await resolveRequestLanguageCode({
          config,
          db: connection.db,
          redis,
          request,
          url,
        })
        const slug = url.pathname.replace('/api/v1/discovery/industries/', '')
        const detail = await getDiscoveryIndustryDetail(connection.db, slug, {
          ...readFeedFilters(url),
          languageCode,
        })
        if (!detail) {
          writeNotFound(response)
          return
        }
        writeJson(response, 200, detail)
        return
      }

      if (request.method === 'GET' && url.pathname.startsWith('/api/v1/discovery/regions/')) {
        const languageCode = await resolveRequestLanguageCode({
          config,
          db: connection.db,
          redis,
          request,
          url,
        })
        const slug = url.pathname.replace('/api/v1/discovery/regions/', '')
        const detail = await getDiscoveryRegionDetail(connection.db, slug, {
          ...readFeedFilters(url),
          languageCode,
        })
        if (!detail) {
          writeNotFound(response)
          return
        }
        writeJson(response, 200, detail)
        return
      }

      if (request.method === 'GET' && url.pathname.startsWith('/api/v1/discovery/companies/')) {
        const languageCode = await resolveRequestLanguageCode({
          config,
          db: connection.db,
          redis,
          request,
          url,
        })
        const slug = url.pathname.replace('/api/v1/discovery/companies/', '')
        const detail = await getDiscoveryCompanyDetail(connection.db, slug, {
          ...readFeedFilters(url),
          languageCode,
        })
        if (!detail) {
          writeNotFound(response)
          return
        }
        writeJson(response, 200, detail)
        return
      }

      if (request.method === 'GET' && url.pathname.startsWith('/api/v1/discovery/circles/')) {
        const languageCode = await resolveRequestLanguageCode({
          config,
          db: connection.db,
          redis,
          request,
          url,
        })
        const slug = url.pathname.replace('/api/v1/discovery/circles/', '')
        const detail = await getDiscoveryCircleDetail(connection.db, slug, {
          ...readFeedFilters(url),
          languageCode,
        })
        if (!detail) {
          writeNotFound(response)
          return
        }
        writeJson(response, 200, detail)
        return
      }

      if (request.method === 'GET' && url.pathname === '/api/v1/feed') {
        const languageCode = await resolveRequestLanguageCode({
          config,
          db: connection.db,
          redis,
          request,
          url,
        })
        const options: {
          boardSlug?: string
          companySlug?: string
          circleSlug?: string
          featuredOnly?: boolean
          industrySlug?: string
          languageCode?: string
          limit?: number
          offset?: number
          industrySlugs?: string[]
          orderBy?: 'active' | 'hot' | 'latest'
          protectionModeEnabled?: boolean
          regionSlug?: string
          regionSlugs?: string[]
          tagSlug?: string
        } = {}
        const boardSlug = url.searchParams.get('board')
        const companySlug = url.searchParams.get('company')
        const circleSlug = url.searchParams.get('circle')
        const featuredOnly = url.searchParams.get('featured')
        const industrySlug = url.searchParams.get('industry')
        const regionSlug = url.searchParams.get('region')
        const sort = url.searchParams.get('sort')
        const tagSlug = url.searchParams.get('tag')
        const limit = url.searchParams.get('limit')
        const cursor = url.searchParams.get('cursor')
        const regionSlugs = readSlugList(url.searchParams.get('regions'))
        const industrySlugs = readSlugList(url.searchParams.get('industries'))
        const protectionMode = url.searchParams.get('protection')

        if (boardSlug) {
          options.boardSlug = boardSlug
        }
        if (companySlug) {
          options.companySlug = companySlug
        }
        if (circleSlug) {
          options.circleSlug = circleSlug
        }
        if (featuredOnly === '1' || featuredOnly === 'true') {
          options.featuredOnly = true
        }
        if (industrySlug) {
          options.industrySlug = industrySlug
        }
        if (regionSlug) {
          options.regionSlug = regionSlug
        }
        if (regionSlugs) {
          options.regionSlugs = regionSlugs
        }
        if (industrySlugs) {
          options.industrySlugs = industrySlugs
        }
        if (sort === 'active' || sort === 'hot' || sort === 'latest') {
          options.orderBy = sort
        }
        if (tagSlug) {
          options.tagSlug = tagSlug
        }
        if (limit) {
          options.limit = Number(limit)
        }
        if (cursor) {
          options.offset = Number(cursor)
        }
        if (protectionMode === '1' || protectionMode === 'true') {
          options.protectionModeEnabled = true
        }
        options.languageCode = languageCode

        const requestedLimit = Math.min(Math.max(options.limit ?? 20, 1), 40)
        const offset = Math.max(options.offset ?? 0, 0)
        const feedCacheKey = buildFeedCacheKey({ ...options, limit: requestedLimit + 1, offset })
        const posts = await getCachedOrFetch(redis, feedCacheKey, 15, () =>
          listPublishedPosts(connection.db, {
            ...options,
            limit: requestedLimit + 1,
            offset,
          }))
        const hasNext = posts.length > requestedLimit
        const feedData = {
          items: hasNext ? posts.slice(0, requestedLimit) : posts,
          nextCursor: hasNext ? String(offset + requestedLimit) : null,
        }
        const feedEtag = computeETag(feedData)
        if (handleETagNegotiation(request, response, feedEtag)) {
          return
        }
        writeJson(response, 200, feedData)
        return
      }

      if (request.method === 'GET' && url.pathname.startsWith('/api/v1/posts/')) {
        const languageCode = await resolveRequestLanguageCode({
          config,
          db: connection.db,
          redis,
          request,
          url,
        })
        const postId = url.pathname.replace('/api/v1/posts/', '')
        const currentUserId = await resolveCurrentUserId({ config, db: connection.db, redis, request })
        const post = await getPublishedPostDetail(connection.db, postId, { currentUserId, languageCode })

        if (!post) {
          writeNotFound(response)
          return
        }

        // Record page visit asynchronously
        if (currentUserId) {
          void recordPostPageVisit(connection.db, postId, currentUserId)
        }

        writeJson(response, 200, post)
        return
      }

      writeNotFound(response)
    }
    catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      writeError(response, createHttpError(500, 'INTERNAL_SERVER_ERROR', message))
    }
  })

  let shuttingDown = false
  const shutdown = async () => {
    if (shuttingDown) {
      return
    }
    shuttingDown = true

    server.close(async () => {
      await Promise.allSettled([
        closeDbConnection(connection),
        redis.quit(),
      ])
      process.exit(0)
    })
  }

  process.on('SIGINT', () => {
    void shutdown()
  })
  process.on('SIGTERM', () => {
    void shutdown()
  })

  server.listen(config.port, config.host, () => {
    process.stdout.write(
      `[community-service] listening on http://${config.host}:${config.port}\n`,
    )
  })
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.stack ?? error.message : String(error)}\n`)
  process.exit(1)
})
