import { Global, Module } from '@nestjs/common'
import Redis from 'ioredis'
import { getGatewayServiceConfig } from '../config'
import { REDIS_CLIENT } from './constants'

@Global()
@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      useFactory: () => {
        const config = getGatewayServiceConfig()
        return new Redis(config.redisUrl)
      },
    },
  ],
  exports: [REDIS_CLIENT],
})
export class RedisModule {}
