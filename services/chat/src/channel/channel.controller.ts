import type { DatabaseClient } from '@goodjob/db'
import type { Request } from 'express'
import type { AuthService } from '../auth/auth.service'
import type { IdentityService } from '../identity/identity.service'
import type { MessageService } from '../message/message.service'
import type { UnreadService } from '../unread/unread.service'
import { getChannelByCircleSlug, getCircleIdByChannelId, isCircleMember } from '@goodjob/db'
import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  Inject,
  NotFoundException,
  Param,
  Post,
  Put,
  Query,
  Req,
  UnauthorizedException,
} from '@nestjs/common'
import { AuthService as AuthServiceClass } from '../auth/auth.service'
import { DATABASE_CLIENT } from '../common/constants'
import { sanitizeMessages, serializeBigInts } from '../common/utils'
import { IdentityService as IdentityServiceClass } from '../identity/identity.service'
import { MessageService as MessageServiceClass } from '../message/message.service'
import { UnreadService as UnreadServiceClass } from '../unread/unread.service'

// ──────────────── Controller ────────────────

@Controller('api/v1')
export class ChannelController {
  constructor(
    @Inject(AuthServiceClass) private readonly authService: AuthService,
    @Inject(IdentityServiceClass) private readonly identityService: IdentityService,
    @Inject(MessageServiceClass) private readonly messageService: MessageService,
    @Inject(UnreadServiceClass) private readonly unreadService: UnreadService,
    @Inject(DATABASE_CLIENT) private readonly db: DatabaseClient,
  ) {}

  // ── GET circles/:slug/channel ──

  @Get('circles/:slug/channel')
  async getChannelBySlug(
    @Param('slug') slug: string,
    @Req() req: Request,
  ) {
    const userId = await this.getUserId(req)

    const channel = await getChannelByCircleSlug(this.db, slug)
    if (!channel) {
      throw new NotFoundException('Channel not found')
    }

    const member = await isCircleMember(this.db, channel.circleId, userId)
    if (!member) {
      throw new ForbiddenException('Not a circle member')
    }

    const identity = await this.identityService.getActiveIdentity(channel.channelId, userId)

    return {
      data: serializeBigInts({
        channel,
        identity,
        memberRole: member.role,
      }),
    }
  }

  // ── GET channels/:channelId/messages ──

  @Get('channels/:channelId/messages')
  async getMessages(
    @Param('channelId') channelIdParam: string,
    @Query('before') beforeParam: string | undefined,
    @Query('limit') limitParam: string | undefined,
    @Req() req: Request,
  ) {
    const userId = await this.getUserId(req)
    const channelId = this.parseBigInt(channelIdParam, 'channel ID')
    await this.assertChannelAccess(channelId, userId)

    const before = beforeParam !== undefined ? this.parseBigInt(beforeParam, 'before cursor') : undefined
    const limit = limitParam !== undefined ? this.parseLimit(limitParam) : 50

    const messages = await this.messageService.getHistory(channelId, before, limit)
    return { data: serializeBigInts(sanitizeMessages(messages as unknown as Record<string, unknown>[])) }
  }

  // ── GET channels/:channelId/pinned ──

  @Get('channels/:channelId/pinned')
  async getPinned(
    @Param('channelId') channelIdParam: string,
    @Req() req: Request,
  ) {
    const userId = await this.getUserId(req)
    const channelId = this.parseBigInt(channelIdParam, 'channel ID')
    await this.assertChannelAccess(channelId, userId)

    const messages = await this.messageService.getPinned(channelId)
    return { data: serializeBigInts(sanitizeMessages(messages as unknown as Record<string, unknown>[])) }
  }

  // ── GET channels/:channelId/announcements ──

  @Get('channels/:channelId/announcements')
  async getAnnouncements(
    @Param('channelId') channelIdParam: string,
    @Req() req: Request,
  ) {
    const userId = await this.getUserId(req)
    const channelId = this.parseBigInt(channelIdParam, 'channel ID')
    await this.assertChannelAccess(channelId, userId)

    const messages = await this.messageService.getAnnouncements(channelId)
    return { data: serializeBigInts(sanitizeMessages(messages as unknown as Record<string, unknown>[])) }
  }

  // ── GET channels/:channelId/search ──

  @Get('channels/:channelId/search')
  async searchMessages(
    @Param('channelId') channelIdParam: string,
    @Query('q') query: string | undefined,
    @Query('before') beforeParam: string | undefined,
    @Query('limit') limitParam: string | undefined,
    @Req() req: Request,
  ) {
    const userId = await this.getUserId(req)
    const channelId = this.parseBigInt(channelIdParam, 'channel ID')
    await this.assertChannelAccess(channelId, userId)

    if (!query || query.trim().length === 0) {
      throw new BadRequestException('Search query "q" is required')
    }

    const before = beforeParam !== undefined ? this.parseBigInt(beforeParam, 'before cursor') : undefined
    const limit = limitParam !== undefined ? this.parseLimit(limitParam) : 50

    const messages = await this.messageService.search(channelId, query.trim(), before, limit)
    return { data: serializeBigInts(sanitizeMessages(messages as unknown as Record<string, unknown>[])) }
  }

  // ── GET channels/:channelId/identity ──

  @Get('channels/:channelId/identity')
  async getIdentity(
    @Param('channelId') channelIdParam: string,
    @Req() req: Request,
  ) {
    const userId = await this.getUserId(req)
    const channelId = this.parseBigInt(channelIdParam, 'channel ID')
    await this.assertChannelAccess(channelId, userId)

    const identity = await this.identityService.getActiveIdentity(channelId, userId)
    return { data: serializeBigInts(identity) }
  }

  // ── POST channels/:channelId/identity ──

  @Post('channels/:channelId/identity')
  async createIdentity(
    @Param('channelId') channelIdParam: string,
    @Body() body: { mode?: string },
    @Req() req: Request,
  ) {
    const userId = await this.getUserId(req)
    const channelId = this.parseBigInt(channelIdParam, 'channel ID')
    await this.assertChannelAccess(channelId, userId)

    const mode = this.validateMode(body?.mode)
    const identity = await this.identityService.getOrCreateIdentity(channelId, userId, mode)
    return { data: serializeBigInts(identity) }
  }

  // ── PUT channels/:channelId/identity/switch ──

  @Put('channels/:channelId/identity/switch')
  async switchIdentity(
    @Param('channelId') channelIdParam: string,
    @Body() body: { mode?: string },
    @Req() req: Request,
  ) {
    const userId = await this.getUserId(req)
    const channelId = this.parseBigInt(channelIdParam, 'channel ID')
    await this.assertChannelAccess(channelId, userId)

    const mode = this.validateMode(body?.mode)
    const identity = await this.identityService.switchMode(channelId, userId, mode)
    return { data: serializeBigInts(identity) }
  }

  // ── GET me/unread-channels ──

  @Get('me/unread-channels')
  async getUnreadChannels(@Req() req: Request) {
    const userId = await this.getUserId(req)
    const channels = await this.unreadService.getUserUnreadChannels(userId)
    return { data: serializeBigInts(channels) }
  }

  // ──────────────── Private helpers ────────────────

  private async getUserId(req: Request): Promise<bigint> {
    const sessionId = this.authService.parseCookieSessionId(req.headers.cookie)
    if (!sessionId)
      throw new UnauthorizedException()
    const session = await this.authService.validateSession(sessionId)
    if (!session)
      throw new UnauthorizedException()
    return session.userId
  }

  /**
   * Verify the user is an active member of the circle that owns this channel.
   * Throws ForbiddenException if not a member or channel not found.
   */
  private async assertChannelAccess(channelId: bigint, userId: bigint): Promise<void> {
    const circleId = await getCircleIdByChannelId(this.db, channelId)
    if (!circleId) {
      throw new ForbiddenException('Channel not found or inactive')
    }

    const member = await isCircleMember(this.db, circleId, userId)
    if (!member) {
      throw new ForbiddenException('Not a circle member')
    }
  }

  private parseBigInt(value: string, label: string): bigint {
    try {
      return BigInt(value)
    }
    catch {
      throw new BadRequestException(`Invalid ${label}`)
    }
  }

  private parseLimit(value: string): number {
    const n = Number.parseInt(value, 10)
    if (Number.isNaN(n) || n < 1 || n > 200) {
      throw new BadRequestException('limit must be between 1 and 200')
    }
    return n
  }

  private validateMode(mode: unknown): 'public' | 'anonymous' {
    if (mode !== 'public' && mode !== 'anonymous') {
      throw new BadRequestException('mode must be "public" or "anonymous"')
    }
    return mode
  }
}
