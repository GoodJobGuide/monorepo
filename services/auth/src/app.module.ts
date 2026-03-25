import { Module } from '@nestjs/common'
import { ConfigModule } from './common/config.module'
import { DatabaseModule } from './common/database.module'
import { RedisModule } from './common/redis.module'
import { AuthController } from './controllers/auth.controller'
import { HealthController } from './controllers/health.controller'
import { HistoryController } from './controllers/history.controller'
import { OAuthController } from './controllers/oauth.controller'
import { SettingsController } from './controllers/settings.controller'

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    RedisModule,
  ],
  controllers: [
    HealthController,
    AuthController,
    OAuthController,
    SettingsController,
    HistoryController,
  ],
})
export class AppModule {}
