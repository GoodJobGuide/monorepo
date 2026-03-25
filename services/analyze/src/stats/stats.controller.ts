import { Controller, Get, Inject, Param, Post, Query } from '@nestjs/common'
import { AggregationService } from '../aggregation/aggregation.service'
import { ProfileService } from '../profile/profile.service'
import { StatsService } from './stats.service'

function clampDays(raw: string | undefined, defaultVal = 30): number {
  const n = raw !== undefined ? Number.parseInt(raw, 10) : defaultVal
  if (!Number.isFinite(n))
    return defaultVal
  return Math.min(90, Math.max(1, n))
}

function clampLimit(raw: string | undefined, defaultVal = 20): number {
  const n = raw !== undefined ? Number.parseInt(raw, 10) : defaultVal
  if (!Number.isFinite(n))
    return defaultVal
  return Math.min(100, Math.max(1, n))
}

@Controller('api/v1/stats')
export class StatsController {
  constructor(
    @Inject(StatsService) private readonly statsService: StatsService,
    @Inject(AggregationService) private readonly aggregationService: AggregationService,
    @Inject(ProfileService) private readonly profileService: ProfileService,
  ) {}

  @Get('overview')
  async getOverview(@Query('days') rawDays?: string) {
    const days = clampDays(rawDays)
    return this.statsService.getOverview(days)
  }

  @Get('active-users')
  async getActiveUsers(@Query('days') rawDays?: string) {
    const days = clampDays(rawDays)
    return { items: await this.statsService.getActiveUsers(days) }
  }

  @Get('top-pages')
  async getTopPages(
    @Query('days') rawDays?: string,
    @Query('limit') rawLimit?: string,
  ) {
    const days = clampDays(rawDays)
    const limit = clampLimit(rawLimit)
    return { items: await this.statsService.getTopPages(days, limit) }
  }

  @Get('event-breakdown')
  async getEventBreakdown(@Query('days') rawDays?: string) {
    const days = clampDays(rawDays)
    return { items: await this.statsService.getEventBreakdown(days) }
  }

  @Get('search-keywords')
  async getSearchKeywords(
    @Query('days') rawDays?: string,
    @Query('limit') rawLimit?: string,
  ) {
    const days = clampDays(rawDays)
    const limit = clampLimit(rawLimit)
    return { items: await this.statsService.getSearchKeywords(days, limit) }
  }

  @Get('funnel')
  async getFunnel(@Query('days') rawDays?: string) {
    const days = clampDays(rawDays)
    return { items: await this.statsService.getFunnel(days) }
  }

  @Get('user-ranking')
  async getUserRanking(
    @Query('days') rawDays?: string,
    @Query('limit') rawLimit?: string,
  ) {
    const days = clampDays(rawDays)
    const limit = clampLimit(rawLimit, 50)
    return { items: await this.statsService.getUserRanking(days, limit) }
  }

  @Get('user-timeline/:userId')
  async getUserTimeline(
    @Param('userId') userId: string,
    @Query('days') rawDays?: string,
  ) {
    const days = clampDays(rawDays)
    return { items: await this.statsService.getUserTimeline(userId, days) }
  }

  @Get('profile-distribution')
  async getProfileDistribution() {
    return this.statsService.getProfileDistribution()
  }

  @Post('aggregate')
  async triggerAggregation() {
    const now = new Date()
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    await this.aggregationService.aggregateDay(today)
    const profileCount = await this.profileService.computeAllProfiles()
    return { date: today, profileCount }
  }
}
