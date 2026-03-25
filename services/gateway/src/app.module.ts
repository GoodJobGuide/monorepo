import { Module } from '@nestjs/common'
import { HealthController } from './controllers/health.controller'
import { ProxyController } from './controllers/proxy.controller'
import { ConfigModule } from './modules/config.module'
import { RateLimiterModule } from './modules/rate-limiter.module'
import { RedisModule } from './modules/redis.module'
import { AuthService } from './services/auth.service'
import { ContextService } from './services/context.service'
import { PolicyService } from './services/policy.service'
import { ProxyService } from './services/proxy.service'
import { SecurityService } from './services/security.service'

@Module({
  imports: [
    ConfigModule,
    RedisModule,
    RateLimiterModule,
  ],
  controllers: [HealthController, ProxyController],
  providers: [
    ProxyService,
    AuthService,
    SecurityService,
    PolicyService,
    ContextService,
  ],
})
export class AppModule {}
