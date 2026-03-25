import { Module } from '@nestjs/common'
import { ConfigModule } from './common/config.module'
import { DatabaseModule } from './common/database.module'
import { RedisModule } from './common/redis.module'
import { CommunityController } from './controllers/community.controller'
import { HealthController } from './controllers/health.controller'

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    RedisModule,
  ],
  controllers: [HealthController, CommunityController],
})
export class AppModule {}
