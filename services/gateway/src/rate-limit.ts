import type { Redis } from 'ioredis'

import type { RateLimitPolicy } from './types'

interface RateLimitConsumeContext {
  adminId: string | null
  anonymousId: string | null
  deviceId: string | null
  ip: string
  method: string
  pathname: string
  userId: string | null
}

export interface RateLimitHit {
  current: number
  key: string
  limit: number
  resetInSeconds: number
  windowSeconds: number
}

function valueForDimension(context: RateLimitConsumeContext, dimension: RateLimitPolicy['dimensions'][number]) {
  switch (dimension) {
    case 'admin':
      return context.adminId ?? 'none'
    case 'anonymous':
      return context.anonymousId ?? 'none'
    case 'device':
      return context.deviceId ?? 'none'
    case 'ip':
      return context.ip
    case 'method':
      return context.method
    case 'path':
      return context.pathname
    case 'user':
      return context.userId ?? 'guest'
    default:
      return 'unknown'
  }
}

export class RedisRateLimiter {
  constructor(private readonly redis: Redis, private readonly keyPrefix = 'v1:gateway:ratelimit') {}

  async consumeMany(policies: RateLimitPolicy[], context: RateLimitConsumeContext) {
    for (const policy of policies) {
      const values = policy.dimensions.map(dimension => valueForDimension(context, dimension))
      const key = `${this.keyPrefix}:${policy.key}:${values.join(':')}`
      const current = await this.redis.incr(key)
      if (current === 1) {
        await this.redis.expire(key, policy.windowSeconds)
      }

      if (current > policy.max) {
        const ttl = await this.redis.ttl(key)
        return {
          current,
          key,
          limit: policy.max,
          resetInSeconds: ttl > 0 ? ttl : policy.windowSeconds,
          windowSeconds: policy.windowSeconds,
        } satisfies RateLimitHit
      }
    }

    return null
  }
}
