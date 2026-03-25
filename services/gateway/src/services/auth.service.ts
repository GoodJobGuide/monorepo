import type { Redis } from 'ioredis'
import type { GatewayServiceConfig } from '../config'
import type { AuthIdentity } from '../types'
import { Inject, Injectable } from '@nestjs/common'
import { authorizeRequest } from '../auth'
import { GATEWAY_CONFIG, REDIS_CLIENT } from '../modules/constants'

@Injectable()
export class AuthService {
  constructor(
    @Inject(GATEWAY_CONFIG) private readonly config: GatewayServiceConfig,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {}

  authorize(params: {
    accessMode: AuthIdentity['accessMode']
    context: Parameters<typeof authorizeRequest>[0]['context']
  }) {
    return authorizeRequest({
      accessMode: params.accessMode,
      config: this.config,
      context: params.context,
      redis: this.redis,
    })
  }
}
