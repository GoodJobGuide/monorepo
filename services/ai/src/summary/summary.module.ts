import { Module } from '@nestjs/common'
import { PromptModule } from '../prompt/prompt.module'
import { SummaryRouter } from './summary.router'
import { SummaryService } from './summary.service'

@Module({
  imports: [PromptModule],
  controllers: [SummaryRouter],
  providers: [SummaryService],
  exports: [SummaryService],
})
export class SummaryModule {}
