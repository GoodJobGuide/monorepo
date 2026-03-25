import { Global, Module } from '@nestjs/common'
import { getGatewayServiceConfig } from '../config'
import { GATEWAY_CONFIG } from './constants'

@Global()
@Module({
  providers: [
    {
      provide: GATEWAY_CONFIG,
      useFactory: () => getGatewayServiceConfig(),
    },
  ],
  exports: [GATEWAY_CONFIG],
})
export class ConfigModule {}
