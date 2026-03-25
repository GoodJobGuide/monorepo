import { Module } from '@nestjs/common'
import { ProfileController } from './profile.controller'
import { ProfileScheduler } from './profile.scheduler'
import { ProfileService } from './profile.service'

@Module({
  controllers: [ProfileController],
  providers: [ProfileService, ProfileScheduler],
  exports: [ProfileService],
})
export class ProfileModule {}
