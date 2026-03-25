import { Module } from '@nestjs/common'
import { SummaryModule } from '../summary/summary.module'
import { QueueConsumer } from './queue.consumer'

@Module({
  imports: [SummaryModule],
  providers: [QueueConsumer],
  exports: [QueueConsumer],
})
export class QueueModule {}
