import { Inject, Injectable, Logger } from '@nestjs/common'
import { Cron } from '@nestjs/schedule'
import { ProfileService } from './profile.service'

@Injectable()
export class ProfileScheduler {
  private readonly logger = new Logger(ProfileScheduler.name)

  constructor(@Inject(ProfileService) private readonly profileService: ProfileService) {}

  // 每天凌晨 4:00 计算用户画像（在聚合 2:00 和清理 3:00 之后）
  @Cron('0 4 * * *')
  async handleProfileComputation(): Promise<void> {
    this.logger.log('Starting daily profile computation')
    const count = await this.profileService.computeAllProfiles()
    this.logger.log(`Profile computation complete: ${count} users updated`)
  }
}
