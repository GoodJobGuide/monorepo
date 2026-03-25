import { Module } from '@nestjs/common'
import { OSS_CONFIG } from '../common/constants'
import { getOssServiceConfig } from '../config'

@Module({
  providers: [
    {
      provide: OSS_CONFIG,
      useFactory: () => getOssServiceConfig(),
    },
  ],
  exports: [OSS_CONFIG],
})
export class ConfigModule {}
