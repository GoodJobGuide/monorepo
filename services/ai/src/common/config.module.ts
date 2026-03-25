import { Global, Module } from '@nestjs/common'
import { getAiServiceConfig } from '../config'
import { AI_CONFIG } from './constants'

@Global()
@Module({
  providers: [
    {
      provide: AI_CONFIG,
      useFactory: () => getAiServiceConfig(),
    },
  ],
  exports: [AI_CONFIG],
})
export class ConfigModule {}
