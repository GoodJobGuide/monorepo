import type { IncomingMessage } from 'node:http'
import type { GatewayServiceConfig } from '../config'
import { Inject, Injectable } from '@nestjs/common'
import { GATEWAY_CONFIG } from '../modules/constants'
import { validateHost, validateOriginAndReferer } from '../security'

@Injectable()
export class SecurityService {
  constructor(@Inject(GATEWAY_CONFIG) private readonly config: GatewayServiceConfig) {}

  validateHost(request: IncomingMessage): boolean {
    return validateHost(this.config, request)
  }

  validateOriginAndReferer(request: IncomingMessage): boolean {
    return validateOriginAndReferer(this.config, request)
  }

  isIpBlocked(ip: string): boolean {
    return this.config.ipBlacklist.has(ip)
  }

  isIpWhitelisted(ip: string): boolean {
    return this.config.ipWhitelist.has(ip)
  }

  isUserBlocked(userId: string): boolean {
    return this.config.userBlacklist.has(userId)
  }

  isAnonymousBlocked(anonymousId: string): boolean {
    return this.config.anonymousBlacklist.has(anonymousId)
  }

  isAdminBlocked(adminId: string): boolean {
    return this.config.adminBlacklist.has(adminId)
  }

  isMethodAllowed(method: string): boolean {
    return this.config.allowedMethods.has(method)
  }
}
