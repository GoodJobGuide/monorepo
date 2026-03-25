import { Module } from '@nestjs/common'
import { AggregationScheduler } from './aggregation.scheduler'
import { AggregationService } from './aggregation.service'

@Module({
  providers: [AggregationService, AggregationScheduler],
  exports: [AggregationService],
})
export class AggregationModule {}
