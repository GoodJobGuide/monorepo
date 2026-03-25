import { Global, Module } from '@nestjs/common'
import { getAnalyzeServiceConfig } from '../config'
import { ANALYZE_CONFIG } from './constants'

@Global()
@Module({
  providers: [
    {
      provide: ANALYZE_CONFIG,
      useFactory: () => getAnalyzeServiceConfig(),
    },
  ],
  exports: [ANALYZE_CONFIG],
})
export class ConfigModule {}
