import { Module } from '@nestjs/common'
import { AggregationModule } from '../aggregation/aggregation.module'
import { ProfileModule } from '../profile/profile.module'
import { StatsController } from './stats.controller'
import { StatsService } from './stats.service'

@Module({
  imports: [AggregationModule, ProfileModule],
  controllers: [StatsController],
  providers: [StatsService],
  exports: [StatsService],
})
export class StatsModule {}
