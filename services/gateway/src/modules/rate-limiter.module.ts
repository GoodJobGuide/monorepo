import type Redis from 'ioredis'
import { Global, Module } from '@nestjs/common'
import { RedisRateLimiter } from '../rate-limit'
import { RATE_LIMITER, REDIS_CLIENT } from './constants'

@Global()
@Module({
  providers: [
    {
      provide: RATE_LIMITER,
      useFactory: (redis: Redis) => new RedisRateLimiter(redis),
      inject: [REDIS_CLIENT],
    },
  ],
  exports: [RATE_LIMITER],
})
export class RateLimiterModule {}
