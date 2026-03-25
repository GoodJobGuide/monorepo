import type { DatabaseClient } from '@goodjob/db'
import type { Request, Response } from 'express'
import type { Redis } from 'ioredis'
import type { AuthServiceConfig } from '../config'
import { Body, Controller, Get, HttpCode, Inject, Post, Req, Res } from '@nestjs/common'
import {
  handleBootstrap,
  handleCompleteTwoFactorLogin,
  handleForgotPassword,
  handleLogin,
  handleLogout,
  handleMe,
  handleRefresh,
  handleRegister,
  handleSendCode,
  verifyAnonymousToken,
} from '../auth/service'
import {
  parseForgotPasswordBody,
  parseLoginBody,
  parseRegisterBody,
  parseSendCodeBody,
  parseTwoFactorLoginBody,
} from '../auth/validation'
import { AUTH_CONFIG, DATABASE_CLIENT, REDIS_CLIENT } from '../common/constants'
import { createHttpError } from '../http'

@Controller('auth')
export class AuthController {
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

  @Get('bootstrap')
  async bootstrap(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return handleBootstrap(this.buildContext(req, res))
  }

  @Post('send-code')
  @HttpCode(200)
  async sendCode(
    @Body() body: Record<string, unknown>,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return handleSendCode(this.buildContext(req, res), parseSendCodeBody(body))
  }

  @Get('me')
  async me(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const session = await handleMe(this.buildContext(req, res))
    if (!session) {
      return { loggedIn: false, user: null }
    }
    return { loggedIn: true, session: session.session, user: session.user }
  }

  @Post('login')
  @HttpCode(200)
  async login(
    @Body() body: Record<string, unknown>,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return handleLogin(this.buildContext(req, res), parseLoginBody(body))
  }

  @Post('login/2fa')
  @HttpCode(200)
  async completeTwoFactor(
    @Body() body: Record<string, unknown>,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return handleCompleteTwoFactorLogin(this.buildContext(req, res), parseTwoFactorLoginBody(body))
  }

  @Post('register')
  async register(
    @Body() body: Record<string, unknown>,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    res.status(201)
    return handleRegister(this.buildContext(req, res), parseRegisterBody(body))
  }

  @Post('forgot-password')
  @HttpCode(200)
  async forgotPassword(
    @Body() body: Record<string, unknown>,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return handleForgotPassword(this.buildContext(req, res), parseForgotPasswordBody(body))
  }

  @Post('refresh')
  @HttpCode(200)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return handleRefresh(this.buildContext(req, res))
  }

  @Post('logout')
  @HttpCode(200)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return handleLogout(this.buildContext(req, res))
  }

  @Post('anonymous/verify')
  @HttpCode(200)
  async verifyAnonymous(
    @Body() body: { token?: string },
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const token = typeof body.token === 'string' ? body.token.trim() : ''
    if (!token) {
      throw createHttpError(400, 'INVALID_REQUEST', 'token 不能为空')
    }
    const result = await verifyAnonymousToken(
      this.buildContext(req, res),
      token,
    )
    return { ok: true, ...result }
  }
}
