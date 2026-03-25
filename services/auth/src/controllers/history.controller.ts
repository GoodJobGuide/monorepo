import type { DatabaseClient } from '@goodjob/db'
import type { Request, Response } from 'express'
import type { Redis } from 'ioredis'
import type { AuthServiceConfig } from '../config'
import { Body, Controller, Delete, HttpCode, Inject, Post, Query, Req, Res } from '@nestjs/common'
import {
  handleClearBrowseHistory,
  handleMarkAllNotificationsRead,
  handleTrackBrowseHistory,
} from '../auth/settings'
import { parseBrowseHistoryTrackBody } from '../auth/validation'
import { AUTH_CONFIG, DATABASE_CLIENT, REDIS_CLIENT } from '../common/constants'
import { createHttpError } from '../http'

@Controller('auth')
export class HistoryController {
  constructor(
    @Inject(AUTH_CONFIG) private readonly config: AuthServiceConfig,
    @Inject(DATABASE_CLIENT) private readonly db: DatabaseClient,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {}

  private buildContext(req: Request, res: Response) {
    return {
      config: this.config,
      db: this.db,
      redis: this.redis,
      request: req,
      response: res,
      url: new URL(req.originalUrl ?? req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`),
    }
  }

  @Post('history')
  @HttpCode(200)
  async trackHistory(
    @Body() body: Record<string, unknown>,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return handleTrackBrowseHistory(this.buildContext(req, res), parseBrowseHistoryTrackBody(body))
  }

  @Delete('history')
  async clearHistory(
    @Query('targetType') targetType: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    let parsed: 'post' | 'board' | 'circle' | 'company' | undefined
    if (targetType) {
      if (!['post', 'board', 'circle', 'company'].includes(targetType)) {
        throw createHttpError(400, 'INVALID_REQUEST', 'targetType 非法')
      }
      parsed = targetType as 'post' | 'board' | 'circle' | 'company'
    }
    return handleClearBrowseHistory(this.buildContext(req, res), parsed)
  }

  @Post('notifications/read-all')
  @HttpCode(200)
  async markAllRead(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return handleMarkAllNotificationsRead(this.buildContext(req, res))
  }
}
