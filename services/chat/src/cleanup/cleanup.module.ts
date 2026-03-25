import { Module } from '@nestjs/common'
import { ScheduleModule } from '@nestjs/schedule'
import { CleanupScheduler } from './cleanup.scheduler'

@Module({
  imports: [ScheduleModule.forRoot()],
  providers: [CleanupScheduler],
})
export class CleanupModule {}
