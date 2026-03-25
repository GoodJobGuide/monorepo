import Redis from 'ioredis'

export function createRedisClient(redisUrl: string) {
  const client = new Redis(redisUrl, {
    enableAutoPipelining: true,
    lazyConnect: true,
    maxRetriesPerRequest: null,
  })

  return client
}
