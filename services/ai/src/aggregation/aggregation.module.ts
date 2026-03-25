import { Module } from '@nestjs/common'
import { PromptModule } from '../prompt/prompt.module'
import { AggregationRouter } from './aggregation.router'
import { AggregationScheduler } from './aggregation.scheduler'
import { AggregationService } from './aggregation.service'

@Module({
  imports: [PromptModule],
  controllers: [AggregationRouter],
  providers: [AggregationService, AggregationScheduler],
  exports: [AggregationService],
})
export class AggregationModule {}
