import { Global, Module } from '@nestjs/common'
import { getChatServiceConfig } from '../config'
import { createRedisClient } from '../redis'
import { REDIS_CLIENT } from './constants'

@Global()
@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      useFactory: async () => {
        const config = getChatServiceConfig()
        const redis = createRedisClient(config.redisUrl)
        await redis.connect()
        return redis
      },
    },
  ],
  exports: [REDIS_CLIENT],
})
export class RedisModule {}
