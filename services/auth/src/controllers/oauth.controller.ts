import type { DatabaseClient } from '@goodjob/db'
import type { Request, Response } from 'express'
import type { Redis } from 'ioredis'
import type { AuthServiceConfig } from '../config'
import { Controller, Get, Inject, Param, Query, Req, Res } from '@nestjs/common'
import { handleOAuthCallback, handleOAuthStart } from '../auth/oauth'
import { AUTH_CONFIG, DATABASE_CLIENT, REDIS_CLIENT } from '../common/constants'

@Controller('auth/oauth')
export class OAuthController {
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

  @Get(':provider/start')
  async start(
    @Param('provider') provider: string,
    @Query('action') action: string,
    @Query('returnTo') returnTo: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    if (provider !== 'google' && provider !== 'github') {
      const errorUrl = new URL('/login', this.config.authCenterBaseUrl)
      errorUrl.searchParams.set('oauthError', 'INVALID_REQUEST')
      res.redirect(302, errorUrl.toString())
      return
    }
    try {
      const result = await handleOAuthStart(this.buildContext(req, res), {
        action: action === 'link' ? 'link' : 'login',
        provider,
        ...(returnTo ? { returnTo } : {}),
      })
      res.redirect(302, result.authorizationUrl)
    }
    catch (error) {
      const errorCode = error && typeof error === 'object' && 'code' in error
        ? (error as { code: string }).code
        : 'UNKNOWN_ERROR'
      const errorUrl = new URL(returnTo || '/login', this.config.authCenterBaseUrl)
      errorUrl.searchParams.set('oauthError', errorCode)
      errorUrl.searchParams.set('oauthProvider', provider)
      res.redirect(302, errorUrl.toString())
    }
  }

  @Get(':provider/callback')
  async callback(
    @Param('provider') provider: string,
    @Query('code') code: string,
    @Query('state') state: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    if (provider !== 'google' && provider !== 'github') {
      const errorUrl = new URL('/login', this.config.authCenterBaseUrl)
      errorUrl.searchParams.set('oauthError', 'INVALID_REQUEST')
      res.redirect(302, errorUrl.toString())
      return
    }
    if (!code || !state) {
      const errorUrl = new URL('/login', this.config.authCenterBaseUrl)
      errorUrl.searchParams.set('oauthError', 'INVALID_REQUEST')
      errorUrl.searchParams.set('oauthProvider', provider)
      res.redirect(302, errorUrl.toString())
      return
    }
    try {
      const redirectTo = await handleOAuthCallback(this.buildContext(req, res), {
        code,
        provider,
        state,
      })
      res.redirect(302, redirectTo)
    }
    catch (error) {
      const errorCode = error && typeof error === 'object' && 'code' in error
        ? (error as { code: string }).code
        : 'UNKNOWN_ERROR'
      const errorUrl = new URL('/login', this.config.authCenterBaseUrl)
      errorUrl.searchParams.set('oauthError', errorCode)
      errorUrl.searchParams.set('oauthProvider', provider)
      res.redirect(302, errorUrl.toString())
    }
  }
}
