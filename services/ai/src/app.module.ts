import { Module } from '@nestjs/common'
import { ScheduleModule } from '@nestjs/schedule'
import { AggregationModule } from './aggregation/aggregation.module'
import { ConfigModule } from './common/config.module'
import { DatabaseModule } from './common/database.module'
import { RedisModule } from './common/redis.module'
import { HealthController } from './controllers/health.controller'
import { DeepAnalysisModule } from './deep-analysis/deep-analysis.module'
import { LlmModule } from './llm/llm.module'
import { PromptModule } from './prompt/prompt.module'
import { QueueModule } from './queue/queue.module'
import { SummaryModule } from './summary/summary.module'

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    RedisModule,
    ScheduleModule.forRoot(),
    LlmModule,
    PromptModule,
    SummaryModule,
    AggregationModule,
    DeepAnalysisModule,
    QueueModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
