import { Global, Module } from '@nestjs/common'
import { REDIS_CLIENT } from '../common/constants'
import { getAnalyzeServiceConfig } from '../config'
import { createRedisClient } from './redis'

@Global()
@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      useFactory: async () => {
        const config = getAnalyzeServiceConfig()
        const redis = createRedisClient(config.redisUrl)
        await redis.connect()
        return redis
      },
    },
  ],
  exports: [REDIS_CLIENT],
})
export class RedisModule {}
