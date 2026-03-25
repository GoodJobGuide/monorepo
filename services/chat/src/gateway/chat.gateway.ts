import type { DatabaseClient } from '@goodjob/db'
import type { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets'
import type { Server, Socket } from 'socket.io'
import type { AuthService } from '../auth/auth.service'
import type { IdentityService } from '../identity/identity.service'
import type { MessageService } from '../message/message.service'
import type { UnreadService } from '../unread/unread.service'
import { getChannelByCircleSlug, getChatUserBasicInfo, getCircleMemberUserIds, getUserChannelIdentities, isCircleMember } from '@goodjob/db'
import { Inject, Logger } from '@nestjs/common'
import {
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets'
import { AuthService as AuthServiceClass } from '../auth/auth.service'
import { DATABASE_CLIENT } from '../common/constants'
import { sanitizeMessage, sanitizeMessages, serializeBigInts } from '../common/utils'
import { IdentityService as IdentityServiceClass } from '../identity/identity.service'
import { MessageService as MessageServiceClass } from '../message/message.service'
import { UnreadService as UnreadServiceClass } from '../unread/unread.service'

// ──────────────── Socket data typing ────────────────

interface SocketData {
  userId: bigint
  username: string
  nickname: string | null
  avatarUrl: string | null
  channelId?: bigint | undefined
  circleId?: bigint | undefined
}

function roomName(channelId: bigint): string {
  return `channel:${channelId}`
}

// ──────────────── Gateway ────────────────

@WebSocketGateway({
  namespace: '/chat',
  cors: { origin: true, credentials: true },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server

  private readonly logger = new Logger(ChatGateway.name)

  constructor(
    @Inject(AuthServiceClass) private readonly authService: AuthService,
    @Inject(IdentityServiceClass) private readonly identityService: IdentityService,
    @Inject(MessageServiceClass) private readonly messageService: MessageService,
    @Inject(UnreadServiceClass) private readonly unreadService: UnreadService,
    @Inject(DATABASE_CLIENT) private readonly db: DatabaseClient,
  ) {}

  // ──────── Connection lifecycle ────────

  async handleConnection(client: Socket): Promise<void> {
    try {
      const cookieHeader = client.handshake.headers.cookie
      const sessionId = this.authService.parseCookieSessionId(cookieHeader)

      if (!sessionId) {
        this.logger.debug(`Connection rejected: no session cookie`)
        client.disconnect(true)
        return
      }

      const session = await this.authService.validateSession(sessionId)
      if (!session) {
        this.logger.debug(`Connection rejected: invalid session`)
        client.disconnect(true)
        return
      }

      const data = client.data as SocketData
      data.userId = session.userId

      // Fetch user profile for message broadcasting
      const userInfo = await getChatUserBasicInfo(this.db, session.userId)
      data.username = userInfo?.username ?? ''
      data.nickname = userInfo?.nickname ?? null
      data.avatarUrl = userInfo?.avatarUrl ?? null

      this.logger.log(`Client connected: ${client.id} (userId=${session.userId})`)
    }
    catch (error) {
      this.logger.error(`Connection error: ${error instanceof Error ? error.message : String(error)}`)
      client.disconnect(true)
    }
  }

  async handleDisconnect(client: Socket): Promise<void> {
    const data = client.data as SocketData

    try {
      // Broadcast updated online count for any channel room the client was in
      if (data.channelId) {
        const room = roomName(data.channelId)
        const onlineCount = await this.getRoomOnlineCount(room)
        this.server.to(room).emit('member_online', serializeBigInts({
          channelId: data.channelId,
          onlineCount,
        }))
      }

      this.logger.log(`Client disconnected: ${client.id} (userId=${data.userId ?? 'unknown'})`)
    }
    catch (error) {
      this.logger.error(`Disconnect error: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  // ──────── join_channel ────────

  @SubscribeMessage('join_channel')
  async handleJoinChannel(
    client: Socket,
    payload: { circleSlug: string },
  ): Promise<void> {
    const data = client.data as SocketData

    try {
      if (!payload.circleSlug) {
        client.emit('error', { message: 'circleSlug is required' })
        return
      }

      // Look up channel by circle slug
      const channel = await getChannelByCircleSlug(this.db, payload.circleSlug)
      if (!channel) {
        client.emit('error', { message: 'Channel not found' })
        return
      }

      // Verify user is a circle member
      const membership = await isCircleMember(this.db, channel.circleId, data.userId)
      if (!membership) {
        client.emit('error', { message: 'Not a member of this circle' })
        return
      }

      // Get or create identity (default mode: public)
      const identity = await this.identityService.getOrCreateIdentity(
        channel.channelId,
        data.userId,
        'public',
      )

      // Join the Socket.IO room
      const room = roomName(channel.channelId)
      await client.join(room)

      // Store channel info on client data
      data.channelId = channel.channelId
      data.circleId = channel.circleId

      // Load channel data in parallel
      const [messages, pinnedMessages, announcements, userIdentities] = await Promise.all([
        this.messageService.getHistory(channel.channelId),
        this.messageService.getPinned(channel.channelId),
        this.messageService.getAnnouncements(channel.channelId),
        getUserChannelIdentities(this.db, channel.channelId, data.userId),
      ])

      // 进入频道 = 已读：直接把游标移到最新消息，不依赖客户端 read_ack
      // getHistory 返回降序（desc），第一条是最新消息
      const lastMsg = messages[0] as { id: bigint } | undefined
      if (lastMsg) {
        await this.unreadService.markRead(channel.channelId, data.userId, lastMsg.id)
      }

      // Collect all identity IDs belonging to this user (for isSelf check on client)
      const userIdentityIds = userIdentities.map(i => i.id)

      // Sanitize anonymous messages — strip real user info before sending to client
      const sanitizedMessages = sanitizeMessages(messages as unknown as Record<string, unknown>[])
      const sanitizedPinned = sanitizeMessages(pinnedMessages as unknown as Record<string, unknown>[])
      const sanitizedAnnouncements = sanitizeMessages(announcements as unknown as Record<string, unknown>[])

      // Emit channel_joined back to client
      client.emit('channel_joined', serializeBigInts({
        channelId: channel.channelId,
        circleId: channel.circleId,
        circleSlug: channel.circleSlug,
        circleName: channel.circleName,
        userId: data.userId,
        userNickname: data.nickname,
        userAvatar: data.avatarUrl,
        userIdentityIds,
        identity,
        memberRole: membership.role,
        messages: sanitizedMessages,
        unreadCount: 0,
        pinnedMessages: sanitizedPinned,
        announcements: sanitizedAnnouncements,
      }))

      // Broadcast member_online to room with updated count
      const onlineCount = await this.getRoomOnlineCount(room)
      this.server.to(room).emit('member_online', serializeBigInts({
        channelId: channel.channelId,
        onlineCount,
      }))

      this.logger.log(`User ${data.userId} joined channel ${channel.channelId} (circle=${payload.circleSlug})`)
    }
    catch (error) {
      this.logger.error(`join_channel error: ${error instanceof Error ? error.message : String(error)}`)
      client.emit('error', { message: 'Failed to join channel' })
    }
  }

  // ──────── leave_channel ────────

  @SubscribeMessage('leave_channel')
  async handleLeaveChannel(
    client: Socket,
    payload: { channelId: string },
  ): Promise<void> {
    const data = client.data as SocketData

    try {
      if (!payload.channelId) {
        client.emit('error', { message: 'channelId is required' })
        return
      }

      const channelId = BigInt(payload.channelId)
      const room = roomName(channelId)

      await client.leave(room)

      // Clear channel info from client data
      if (data.channelId === channelId) {
        data.channelId = undefined
        data.circleId = undefined
      }

      // Broadcast updated online count
      const onlineCount = await this.getRoomOnlineCount(room)
      this.server.to(room).emit('member_online', serializeBigInts({
        channelId,
        onlineCount,
      }))

      this.logger.log(`User ${data.userId} left channel ${channelId}`)
    }
    catch (error) {
      this.logger.error(`leave_channel error: ${error instanceof Error ? error.message : String(error)}`)
      client.emit('error', { message: 'Failed to leave channel' })
    }
  }

  // ──────── send_message ────────

  @SubscribeMessage('send_message')
  async handleSendMessage(
    client: Socket,
    payload: {
      channelId: string
      type: 'text' | 'image' | 'file' | 'voice' | 'system'
      content?: string
      replyToId?: string
      metadata?: Record<string, unknown>
    },
  ): Promise<void> {
    const data = client.data as SocketData

    try {
      if (!payload.channelId) {
        client.emit('error', { message: 'channelId is required' })
        return
      }

      const channelId = BigInt(payload.channelId)

      // Get active identity for user
      const identity = await this.identityService.getActiveIdentity(channelId, data.userId)
      if (!identity) {
        client.emit('error', { message: 'No active identity in this channel' })
        return
      }

      // Send the message — build input without undefined values (exactOptionalPropertyTypes)
      const messageInput: {
        type: 'text' | 'image' | 'file' | 'voice' | 'system'
        content?: string
        replyToId?: bigint
        metadata?: Record<string, unknown>
      } = { type: payload.type }
      if (payload.content !== undefined)
        messageInput.content = payload.content
      if (payload.replyToId)
        messageInput.replyToId = BigInt(payload.replyToId)
      if (payload.metadata !== undefined)
        messageInput.metadata = payload.metadata

      const message = await this.messageService.sendMessage(channelId, identity.id, messageInput)

      // Build the message payload with identity + user info
      const rawPayload: Record<string, unknown> = {
        ...message,
        identityMode: identity.mode,
        anonymousName: identity.anonymousName,
        anonymousSeed: identity.anonymousSeed,
        identity: {
          id: identity.id,
          mode: identity.mode,
          anonymousName: identity.anonymousName,
          anonymousSeed: identity.anonymousSeed,
        },
        // Include real user info — sanitizeMessage will strip it for anonymous
        userId: data.userId,
        username: data.username,
        nickname: data.nickname,
        avatarUrl: data.avatarUrl,
      }

      // Sanitize anonymous messages — strip real user info before broadcasting
      const messagePayload = serializeBigInts(sanitizeMessage(rawPayload))

      // Broadcast new_message to room
      const room = roomName(channelId)
      this.server.to(room).emit('new_message', messagePayload)

      // Increment unread for all circle members except sender and online users
      const circleId = data.circleId
      if (circleId) {
        // 获取当前在频道内的用户 ID，这些用户能实时看到消息，不应递增未读数
        const roomSockets = await this.server.in(room).fetchSockets()
        const onlineUserIds = new Set(
          roomSockets
            .map(s => (s.data as SocketData).userId)
            .filter((uid): uid is bigint => uid != null),
        )

        const memberUserIds = await getCircleMemberUserIds(this.db, circleId)
        await this.unreadService.incrementUnread(channelId, data.userId, memberUserIds, onlineUserIds)

        // Emit unread_update to all connected sockets in the room
        await this.broadcastUnreadUpdate(room, channelId, data.userId)
      }

      this.logger.debug(`Message sent in channel ${channelId} by user ${data.userId}`)
    }
    catch (error) {
      this.logger.error(`send_message error: ${error instanceof Error ? error.message : String(error)}`)
      client.emit('error', { message: 'Failed to send message' })
    }
  }

  // ──────── delete_message ────────

  @SubscribeMessage('delete_message')
  async handleDeleteMessage(
    client: Socket,
    payload: { messageId: string, channelId: string, circleId: string },
  ): Promise<void> {
    const data = client.data as SocketData

    try {
      if (!payload.messageId || !payload.channelId || !payload.circleId) {
        client.emit('error', { message: 'messageId, channelId, and circleId are required' })
        return
      }

      const messageId = BigInt(payload.messageId)
      const channelId = BigInt(payload.channelId)
      const circleId = BigInt(payload.circleId)

      await this.messageService.deleteMessage(messageId, data.userId, circleId)

      // Invalidate unread cache — deletion changes counts for all users
      await this.unreadService.invalidateChannelCache(channelId)

      // Broadcast message_deleted to room
      const room = roomName(channelId)
      this.server.to(room).emit('message_deleted', serializeBigInts({ messageId }))

      this.logger.debug(`Message ${messageId} deleted in channel ${channelId} by user ${data.userId}`)
    }
    catch (error) {
      this.logger.error(`delete_message error: ${error instanceof Error ? error.message : String(error)}`)
      client.emit('error', { message: 'Failed to delete message' })
    }
  }

  // ──────── pin_message ────────

  @SubscribeMessage('pin_message')
  async handlePinMessage(
    client: Socket,
    payload: { messageId: string, channelId: string, circleId: string, pinned: boolean },
  ): Promise<void> {
    const data = client.data as SocketData

    try {
      if (!payload.messageId || !payload.channelId || !payload.circleId) {
        client.emit('error', { message: 'messageId, channelId, and circleId are required' })
        return
      }

      const messageId = BigInt(payload.messageId)
      const channelId = BigInt(payload.channelId)
      const circleId = BigInt(payload.circleId)

      await this.messageService.pinMessage(messageId, data.userId, circleId, payload.pinned)

      // Broadcast message_pinned to room
      const room = roomName(channelId)
      this.server.to(room).emit('message_pinned', serializeBigInts({
        messageId,
        pinned: payload.pinned,
      }))

      this.logger.debug(`Message ${messageId} ${payload.pinned ? 'pinned' : 'unpinned'} in channel ${channelId}`)
    }
    catch (error) {
      this.logger.error(`pin_message error: ${error instanceof Error ? error.message : String(error)}`)
      client.emit('error', { message: 'Failed to pin message' })
    }
  }

  // ──────── announce_message ────────

  @SubscribeMessage('announce_message')
  async handleAnnounceMessage(
    client: Socket,
    payload: { messageId: string, channelId: string, circleId: string, isAnnouncement: boolean },
  ): Promise<void> {
    const data = client.data as SocketData

    try {
      if (!payload.messageId || !payload.channelId || !payload.circleId) {
        client.emit('error', { message: 'messageId, channelId, and circleId are required' })
        return
      }

      const messageId = BigInt(payload.messageId)
      const channelId = BigInt(payload.channelId)
      const circleId = BigInt(payload.circleId)

      await this.messageService.announceMessage(messageId, data.userId, circleId, payload.isAnnouncement)

      // Broadcast message_announced to room
      const room = roomName(channelId)
      this.server.to(room).emit('message_announced', serializeBigInts({
        messageId,
        isAnnouncement: payload.isAnnouncement,
      }))

      this.logger.debug(`Message ${messageId} ${payload.isAnnouncement ? 'announced' : 'unannounced'} in channel ${channelId}`)
    }
    catch (error) {
      this.logger.error(`announce_message error: ${error instanceof Error ? error.message : String(error)}`)
      client.emit('error', { message: 'Failed to announce message' })
    }
  }

  // ──────── read_ack ────────

  @SubscribeMessage('read_ack')
  async handleReadAck(
    client: Socket,
    payload: { channelId: string, messageId: string },
  ): Promise<void> {
    const data = client.data as SocketData

    try {
      if (!payload.channelId || !payload.messageId) {
        client.emit('error', { message: 'channelId and messageId are required' })
        return
      }

      const channelId = BigInt(payload.channelId)
      const messageId = BigInt(payload.messageId)

      await this.unreadService.markRead(channelId, data.userId, messageId)

      // Emit unread_update back to client
      const unreadCount = await this.unreadService.getUnread(channelId, data.userId)
      client.emit('unread_update', serializeBigInts({
        channelId,
        unreadCount,
      }))
    }
    catch (error) {
      this.logger.error(`read_ack error: ${error instanceof Error ? error.message : String(error)}`)
      client.emit('error', { message: 'Failed to mark as read' })
    }
  }

  // ──────── typing ────────

  @SubscribeMessage('typing')
  async handleTyping(
    client: Socket,
    payload: { channelId: string },
  ): Promise<void> {
    const data = client.data as SocketData

    try {
      if (!payload.channelId) {
        return
      }

      const channelId = BigInt(payload.channelId)

      // Get the active identity for display name
      const identity = await this.identityService.getActiveIdentity(channelId, data.userId)
      const isAnonymous = identity?.mode === 'anonymous'
      const identityName = isAnonymous
        ? (identity.anonymousName ?? 'Anonymous')
        : (data.nickname ?? data.username)

      // Broadcast typing to room, excluding sender
      // For anonymous mode, use identityId instead of real userId to prevent info leak
      const room = roomName(channelId)
      client.to(room).emit('typing', serializeBigInts({
        userId: isAnonymous ? `anon_${identity.id}` : data.userId,
        identityName,
      }))
    }
    catch (error) {
      this.logger.error(`typing error: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  // ──────── Helpers ────────

  private async getRoomOnlineCount(room: string): Promise<number> {
    const sockets = await this.server.in(room).fetchSockets()
    return sockets.length
  }

  /**
   * Broadcast unread_update to all connected sockets in a room,
   * each with their own personalized unread count.
   */
  private async broadcastUnreadUpdate(
    room: string,
    channelId: bigint,
    excludeUserId: bigint,
  ): Promise<void> {
    const sockets = await this.server.in(room).fetchSockets()

    const updates = sockets
      .filter((s) => {
        const socketData = s.data as SocketData
        return socketData.userId && socketData.userId !== excludeUserId
      })
      .map(async (s) => {
        const socketData = s.data as SocketData
        const unreadCount = await this.unreadService.getUnread(channelId, socketData.userId)
        s.emit('unread_update', serializeBigInts({
          channelId,
          unreadCount,
        }))
      })

    await Promise.all(updates)
  }
}
