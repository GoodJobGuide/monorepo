import { Global, Module } from '@nestjs/common'
import { getCommunityServiceConfig } from '../config'
import { COMMUNITY_CONFIG } from './constants'

@Global()
@Module({
  providers: [
    {
      provide: COMMUNITY_CONFIG,
      useFactory: () => getCommunityServiceConfig(),
    },
  ],
  exports: [COMMUNITY_CONFIG],
})
export class ConfigModule {}
