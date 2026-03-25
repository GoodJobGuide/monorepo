import type { Response } from 'express'
import { Controller, Get, Inject, Param, Query, Res } from '@nestjs/common'
import { ProfileService } from './profile.service'

@Controller('api/v1/users')
export class ProfileController {
  constructor(@Inject(ProfileService) private readonly profileService: ProfileService) {}

  @Get(':id/profile')
  async getProfile(
    @Param('id') id: string,
    @Res() res: Response,
  ): Promise<void> {
    const profile = await this.profileService.getUserProfile(id)
    if (!profile) {
      res.status(404).json({ error: 'NOT_FOUND', message: 'User profile not found' })
      return
    }
    res.json(profile)
  }

  @Get(':id/timeline')
  async getTimeline(
    @Param('id') id: string,
    @Query('days') daysParam: string | undefined,
    @Res() res: Response,
  ): Promise<void> {
    const days = daysParam ? Math.min(Math.max(Number.parseInt(daysParam, 10) || 30, 1), 90) : 30
    const timeline = await this.profileService.getUserTimeline(id, days)
    res.json({ userId: id, days, data: timeline })
  }
}
