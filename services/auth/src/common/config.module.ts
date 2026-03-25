import { Global, Module } from '@nestjs/common'
import { getAuthServiceConfig } from '../config'
import { AUTH_CONFIG } from './constants'

@Global()
@Module({
  providers: [
    {
      provide: AUTH_CONFIG,
      useFactory: () => getAuthServiceConfig(),
    },
  ],
  exports: [AUTH_CONFIG],
})
export class ConfigModule {}
