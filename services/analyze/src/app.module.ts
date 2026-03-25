import { Module } from '@nestjs/common'
import { ScheduleModule } from '@nestjs/schedule'
import { AggregationModule } from './aggregation/aggregation.module'
import { ConfigModule } from './common/config.module'
import { HealthController } from './controllers/health.controller'
import { DatabaseModule } from './database/database.module'
import { IngestModule } from './ingest/ingest.module'
import { ProfileModule } from './profile/profile.module'
import { RedisModule } from './redis/redis.module'
import { RetentionModule } from './retention/retention.module'
import { StatsModule } from './stats/stats.module'

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    RedisModule,
    ScheduleModule.forRoot(),
    IngestModule,
    AggregationModule,
    RetentionModule,
    ProfileModule,
    StatsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
