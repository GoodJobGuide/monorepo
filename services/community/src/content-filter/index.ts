import type { DatabaseClient } from '@goodjob/db'
import type { Redis } from 'ioredis'
import type { FilterResult } from './types'
import { isSensitiveWordFilterEnabled, loadActiveSensitiveWords } from '@goodjob/db'
import { logger } from '../logger'
import { SensitiveWordFilter } from './filter'

const REDIS_KEY = 'v1:content-filter:words'
const REDIS_VERSION_KEY = 'v1:content-filter:version'
const REDIS_FILTER_ENABLED_KEY = 'v1:content-filter:enabled'

let filterInstance: SensitiveWordFilter | null = null
let cachedVersion: string | null = null

export async function initContentFilter(db: DatabaseClient, redis: Redis): Promise<SensitiveWordFilter> {
  const version = await redis.get(REDIS_VERSION_KEY)

  // If we have a cached instance and version matches, reuse it
  if (filterInstance && cachedVersion && cachedVersion === version) {
    return filterInstance
  }

  // Try loading from Redis cache first
  const cached = await redis.get(REDIS_KEY)
  let words: Array<{ word: string, category: string }>

  if (cached && version) {
    words = JSON.parse(cached)
    logger.info({ msg: '从 Redis 缓存加载敏感词', count: words.length })
  }
  else {
    // Load from database
    words = await loadActiveSensitiveWords(db)
    logger.info({ msg: '从数据库加载敏感词', count: words.length })

    // Cache to Redis (expire in 24h, will be refreshed on update)
    const newVersion = Date.now().toString()
    await redis.set(REDIS_KEY, JSON.stringify(words), 'EX', 86400)
    await redis.set(REDIS_VERSION_KEY, newVersion, 'EX', 86400)
    cachedVersion = newVersion
  }

  filterInstance = new SensitiveWordFilter(words)
  cachedVersion = version ?? cachedVersion
  logger.info({ msg: '敏感词过滤器构建完成', wordCount: filterInstance.wordCount })
  return filterInstance
}

export async function getContentFilter(db: DatabaseClient, redis: Redis): Promise<SensitiveWordFilter> {
  return initContentFilter(db, redis)
}

export async function refreshContentFilter(db: DatabaseClient, redis: Redis): Promise<void> {
  // Force reload from database
  const words = await loadActiveSensitiveWords(db)
  const newVersion = Date.now().toString()
  await redis.set(REDIS_KEY, JSON.stringify(words), 'EX', 86400)
  await redis.set(REDIS_VERSION_KEY, newVersion, 'EX', 86400)
  filterInstance = new SensitiveWordFilter(words)
  cachedVersion = newVersion
  logger.info({ msg: '敏感词过滤器已刷新', wordCount: filterInstance.wordCount })
}

export async function scanContent(db: DatabaseClient, redis: Redis, title: string, content: string): Promise<FilterResult> {
  // Check if filtering is enabled (cached in Redis for 5 minutes)
  const cachedEnabled = await redis.get(REDIS_FILTER_ENABLED_KEY)
  let enabled: boolean
  if (cachedEnabled !== null) {
    enabled = cachedEnabled === 'true'
  }
  else {
    enabled = await isSensitiveWordFilterEnabled(db)
    await redis.set(REDIS_FILTER_ENABLED_KEY, String(enabled), 'EX', 300)
  }

  if (!enabled) {
    return { matched: false, matches: [], categories: [] }
  }

  const filter = await getContentFilter(db, redis)
  return filter.scan(`${title}\n${content}`)
}

export type { FilterMatch, FilterResult } from './types'
