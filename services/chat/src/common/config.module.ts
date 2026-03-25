import { Global, Module } from '@nestjs/common'
import { getChatServiceConfig } from '../config'
import { CHAT_CONFIG } from './constants'

@Global()
@Module({
  providers: [
    {
      provide: CHAT_CONFIG,
      useFactory: () => getChatServiceConfig(),
    },
  ],
  exports: [CHAT_CONFIG],
})
export class ConfigModule {}
