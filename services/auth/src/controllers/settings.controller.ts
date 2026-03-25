import type { DatabaseClient } from '@goodjob/db'
import type { Request, Response } from 'express'
import type { Redis } from 'ioredis'
import type { AuthServiceConfig } from '../config'
import { Body, Controller, Delete, Get, HttpCode, Inject, Param, Post, Put, Query, Req, Res } from '@nestjs/common'
import {
  handleBlockUser,
  handleChangeEmail,
  handleChangePassword,
  handleDeleteAccount,
  handleGetAuthCenterDetails,
  handleResetPassword,
  handleSearchUsers,
  handleToggleTwoFactor,
  handleUnblockUser,
  handleUnlinkOAuthProvider,
  handleUpdateAccountSettings,
  handleUpdateNotifications,
  handleUpdatePreferences,
  handleUpdatePrivacy,
  handleUpdateProfile,
} from '../auth/settings'
import {
  parseAccountUpdateBody,
  parseBlockUserBody,
  parseChangeEmailBody,
  parseChangePasswordBody,
  parseDeleteAccountBody,
  parseNotificationUpdateBody,
  parsePreferenceUpdateBody,
  parsePrivacyUpdateBody,
  parseProfileUpdateBody,
  parseResetPasswordBody,
  parseTwoFactorToggleBody,
} from '../auth/validation'
import { AUTH_CONFIG, DATABASE_CLIENT, REDIS_CLIENT } from '../common/constants'
import { createHttpError } from '../http'

@Controller('auth/settings')
export class SettingsController {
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

  @Get()
  async getDetails(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return handleGetAuthCenterDetails(this.buildContext(req, res))
  }

  @Put('account')
  @HttpCode(200)
  async updateAccount(
    @Body() body: Record<string, unknown>,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return handleUpdateAccountSettings(this.buildContext(req, res), parseAccountUpdateBody(body))
  }

  @Put('account/email')
  @HttpCode(200)
  async changeEmail(
    @Body() body: Record<string, unknown>,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return handleChangeEmail(this.buildContext(req, res), parseChangeEmailBody(body))
  }

  @Put('account/password')
  @HttpCode(200)
  async changePassword(
    @Body() body: Record<string, unknown>,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return handleChangePassword(this.buildContext(req, res), parseChangePasswordBody(body))
  }

  @Put('account/password/reset')
  @HttpCode(200)
  async resetPassword(
    @Body() body: Record<string, unknown>,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return handleResetPassword(this.buildContext(req, res), parseResetPasswordBody(body))
  }

  @Put('account/two-factor')
  @HttpCode(200)
  async toggleTwoFactor(
    @Body() body: Record<string, unknown>,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return handleToggleTwoFactor(this.buildContext(req, res), parseTwoFactorToggleBody(body))
  }

  @Delete('account/oauth/:provider')
  async unlinkOAuth(
    @Param('provider') provider: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    if (provider !== 'google' && provider !== 'github') {
      throw createHttpError(400, 'INVALID_REQUEST', '不支持的 OAuth 提供方')
    }
    return handleUnlinkOAuthProvider(this.buildContext(req, res), provider)
  }

  @Delete('account')
  async deleteAccount(
    @Body() body: Record<string, unknown>,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return handleDeleteAccount(this.buildContext(req, res), parseDeleteAccountBody(body))
  }

  @Put('profile')
  @HttpCode(200)
  async updateProfile(
    @Body() body: Record<string, unknown>,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return handleUpdateProfile(this.buildContext(req, res), parseProfileUpdateBody(body))
  }

  @Put('privacy')
  @HttpCode(200)
  async updatePrivacy(
    @Body() body: Record<string, unknown>,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return handleUpdatePrivacy(this.buildContext(req, res), parsePrivacyUpdateBody(body))
  }

  @Put('preferences')
  @HttpCode(200)
  async updatePreferences(
    @Body() body: Record<string, unknown>,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return handleUpdatePreferences(this.buildContext(req, res), parsePreferenceUpdateBody(body))
  }

  @Put('notifications')
  @HttpCode(200)
  async updateNotifications(
    @Body() body: Record<string, unknown>,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return handleUpdateNotifications(this.buildContext(req, res), parseNotificationUpdateBody(body))
  }

  @Get('users/search')
  async searchUsers(
    @Query('q') q: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return handleSearchUsers(this.buildContext(req, res), q ?? '')
  }

  @Post('privacy/blocks')
  @HttpCode(200)
  async blockUser(
    @Body() body: Record<string, unknown>,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return handleBlockUser(this.buildContext(req, res), parseBlockUserBody(body))
  }

  @Delete('privacy/blocks/:userId')
  async unblockUser(
    @Param('userId') userId: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return handleUnblockUser(this.buildContext(req, res), userId)
  }
}
