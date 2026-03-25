import type { Redis } from 'ioredis'
import type { ServerResponse } from 'node:http'
import { createHash } from 'node:crypto'

const CACHE_KEY_PREFIX = 'v1:community:cache'

export function computeETag(data: unknown): string {
  const json = JSON.stringify(data)
  const hash = createHash('md5').update(json).digest('hex')
  return `"${hash}"`
}

export function handleETagNegotiation(
  request: { headers: Record<string, string | string[] | undefined> },
  response: ServerResponse,
  etag: string,
): boolean {
  response.setHeader('etag', etag)
  response.setHeader('cache-control', 'no-cache')

  const ifNoneMatch = request.headers['if-none-match']
  if (ifNoneMatch && ifNoneMatch === etag) {
    response.statusCode = 304
    response.end()
    return true
  }
  return false
}

export async function getCachedOrFetch<T>(
  redis: Redis,
  cacheKey: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>,
): Promise<T> {
  const fullKey = `${CACHE_KEY_PREFIX}:${cacheKey}`
  const cached = await redis.get(fullKey)
  if (cached) {
    return JSON.parse(cached) as T
  }

  const result = await fetcher()
  await redis.set(fullKey, JSON.stringify(result), 'EX', ttlSeconds)
  return result
}

export function buildSearchCacheKey(params: Record<string, unknown>): string {
  const sorted = Object.keys(params)
    .sort()
    .reduce<Record<string, unknown>>((acc, key) => {
      const value = params[key]
      if (value !== undefined && value !== null && value !== '') {
        acc[key] = value
      }
      return acc
    }, {})
  return `search:${createHash('md5').update(JSON.stringify(sorted)).digest('hex')}`
}

export async function invalidateFeedAndSearchCache(redis: Redis): Promise<void> {
  const pattern = `${CACHE_KEY_PREFIX}:feed:*`
  const searchPattern = `${CACHE_KEY_PREFIX}:search:*`
  const [feedKeys, searchKeys] = await Promise.all([
    redis.keys(pattern),
    redis.keys(searchPattern),
  ])
  const allKeys = [...feedKeys, ...searchKeys]
  if (allKeys.length > 0) {
    await redis.del(...allKeys)
  }
}

export function buildFeedCacheKey(params: Record<string, unknown>): string {
  const sorted = Object.keys(params)
    .sort()
    .reduce<Record<string, unknown>>((acc, key) => {
      const value = params[key]
      if (value !== undefined && value !== null && value !== '') {
        acc[key] = value
      }
      return acc
    }, {})
  return `feed:${createHash('md5').update(JSON.stringify(sorted)).digest('hex')}`
}
