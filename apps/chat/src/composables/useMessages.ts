import type { ChatApi } from '@/api/chat-api'
import type { useSocket } from '@/composables/useSocket'
import type { ChatMessage, RawServerMessage } from '@/types'
import { useChatStore } from '@/stores/chat'
import { normalizeMessage } from '@/types'

type SocketInstance = ReturnType<typeof useSocket>

// ── Socket event payload types ─────────────────────────────────────────────

interface ChannelJoinedPayload {
  channelId: string
  circleId: string
  circleSlug?: string
  userId?: string
  userNickname?: string | null
  userAvatar?: string | null
  userIdentityIds?: string[]
  identity: {
    id: string
    channelId: string
    mode: 'public' | 'anonymous'
    isActive: boolean
    anonymousName: string | null
    anonymousSeed: string | null
  } | null
  memberRole?: string | null
  messages: ChatMessage[]
  unreadCount: number
  pinnedMessages: ChatMessage[]
  announcements: ChatMessage[]
}

interface NewMessagePayload {
  id: string
  channelId: string
  identityId: string
  type: 'text' | 'image' | 'file' | 'voice' | 'system'
  content: string | null
  replyToId: string | null
  metadata: Record<string, unknown> | null
  isPinned: boolean
  isAnnouncement: boolean
  createdAt: string
  identityMode?: 'public' | 'anonymous'
  anonymousName?: string | null
  anonymousSeed?: string | null
  userId: string | null
  username: string | null
  nickname?: string | null
  avatarUrl?: string | null
  avatar?: string | null
  identity: {
    id: string
    mode: 'public' | 'anonymous'
    anonymousName: string | null
    anonymousSeed: string | null
  }
}

interface MessageDeletedPayload {
  messageId: string
}

interface MessagePinnedPayload {
  messageId: string
  pinned: boolean
}

interface MessageAnnouncedPayload {
  messageId: string
  isAnnouncement: boolean
}

interface UnreadUpdatePayload {
  channelId: string
  unreadCount: number
}

interface MemberOnlinePayload {
  channelId: string
  onlineCount: number
}

// ── Composable ────────────────────────────────────────────────────────────

export function useMessages(socket: SocketInstance, api: ChatApi) {
  const store = useChatStore()

  // ── Socket event handlers ──────────────────────────────────────────────

  function onChannelJoined(payload: ChannelJoinedPayload) {
    store.handleChannelJoined(payload)
    // 服务端在 join_channel 时已直接标记已读（markRead），无需客户端再发 read_ack
    // 通知宿主应用（社区页面）该频道已读，以便即时更新所有位置的未读数
    if (payload.circleSlug && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('gj-chat-channel-read', {
        detail: { circleSlug: payload.circleSlug },
      }))
    }
  }

  function onNewMessage(payload: NewMessagePayload) {
    const msg = normalizeMessage({
      id: payload.id,
      channelId: payload.channelId,
      identityId: payload.identityId,
      type: payload.type,
      content: payload.content,
      replyToId: payload.replyToId,
      metadata: payload.metadata,
      isPinned: payload.isPinned,
      isAnnouncement: payload.isAnnouncement,
      createdAt: payload.createdAt,
      identityMode: payload.identityMode ?? payload.identity.mode,
      anonymousName: payload.anonymousName ?? payload.identity.anonymousName,
      anonymousSeed: payload.anonymousSeed ?? payload.identity.anonymousSeed,
      userId: payload.userId ?? null,
      username: payload.username ?? null,
      nickname: payload.nickname,
      avatarUrl: payload.avatarUrl,
      avatar: payload.avatar,
    })

    // Try to match against a pending message for optimistic confirmation
    // Use content + type + identityId + timestamp proximity (within 15s) to reduce false matches
    const msgTime = new Date(msg.createdAt).getTime()
    let matchedTempId: string | null = null
    for (const [tempId, entry] of store.pendingMessages.entries()) {
      if (entry.status !== 'pending')
        continue
      if (entry.msg.type !== msg.type)
        continue
      if (entry.msg.identityId !== msg.identityId)
        continue
      if (entry.msg.content !== msg.content)
        continue
      const pendingTime = new Date(entry.msg.createdAt).getTime()
      if (Math.abs(msgTime - pendingTime) > 15_000)
        continue
      matchedTempId = tempId
      break
    }

    if (matchedTempId !== null) {
      store.confirmPendingMessage(matchedTempId, msg)
    }
    else {
      store.addMessage(msg)
    }
  }

  function onMessageDeleted(payload: MessageDeletedPayload) {
    store.removeMessage(payload.messageId)
  }

  function onMessagePinned(payload: MessagePinnedPayload) {
    store.updatePinStatus(payload.messageId, payload.pinned)
  }

  function onMessageAnnounced(payload: MessageAnnouncedPayload) {
    store.updateAnnouncementStatus(payload.messageId, payload.isAnnouncement)
  }

  function onUnreadUpdate(payload: UnreadUpdatePayload) {
    if (payload.channelId === store.channelId) {
      store.setUnreadCount(payload.unreadCount)
    }
  }

  function onMemberOnline(payload: MemberOnlinePayload) {
    if (payload.channelId === store.channelId) {
      store.setOnlineCount(payload.onlineCount)
    }
  }

  function setupSocketListeners() {
    socket.on('channel_joined', onChannelJoined as (...args: unknown[]) => void)
    socket.on('new_message', onNewMessage as (...args: unknown[]) => void)
    socket.on('message_deleted', onMessageDeleted as (...args: unknown[]) => void)
    socket.on('message_pinned', onMessagePinned as (...args: unknown[]) => void)
    socket.on('message_announced', onMessageAnnounced as (...args: unknown[]) => void)
    socket.on('unread_update', onUnreadUpdate as (...args: unknown[]) => void)
    socket.on('member_online', onMemberOnline as (...args: unknown[]) => void)
  }

  function teardownSocketListeners() {
    socket.off('channel_joined', onChannelJoined as (...args: unknown[]) => void)
    socket.off('new_message', onNewMessage as (...args: unknown[]) => void)
    socket.off('message_deleted', onMessageDeleted as (...args: unknown[]) => void)
    socket.off('message_pinned', onMessagePinned as (...args: unknown[]) => void)
    socket.off('message_announced', onMessageAnnounced as (...args: unknown[]) => void)
    socket.off('unread_update', onUnreadUpdate as (...args: unknown[]) => void)
    socket.off('member_online', onMemberOnline as (...args: unknown[]) => void)
  }

  // ── History loading ────────────────────────────────────────────────────

  async function loadHistory() {
    if (store.isLoadingHistory || !store.hasMoreHistory || !store.channelId)
      return

    store.isLoadingHistory = true
    try {
      // Use the first (oldest) message id as the `before` cursor
      const firstMsg = store.messages[0]
      const before = firstMsg?.id

      const rawOlder = await api.getMessages(store.channelId, {
        before,
        limit: 50,
      })
      const older = (rawOlder as unknown as RawServerMessage[]).map(normalizeMessage)

      store.prependMessages(older)

      // If fewer than requested, no more history remains
      if (older.length < 50) {
        store.hasMoreHistory = false
      }
    }
    finally {
      store.isLoadingHistory = false
    }
  }

  // ── Send message (optimistic) ──────────────────────────────────────────

  function sendMessage(
    type: 'text' | 'image' | 'file' | 'voice',
    content: string | null,
    replyToId?: string,
    metadata?: Record<string, unknown>,
  ) {
    if (!store.channelId || !store.identity)
      return

    const tempId = `temp_${Date.now()}_${Math.random().toString(36).slice(2)}`
    const now = new Date().toISOString()

    const isAnonymous = store.identity.mode === 'anonymous'

    const optimisticMsg: ChatMessage = {
      id: tempId,
      channelId: store.channelId,
      identityId: store.identity.id,
      type,
      content: content ?? null,
      replyToId: replyToId ?? null,
      metadata: metadata ?? null,
      isPinned: false,
      isAnnouncement: false,
      createdAt: now,
      identityMode: store.identity.mode,
      anonymousName: store.identity.anonymousName,
      anonymousSeed: store.identity.anonymousSeed,
      // For anonymous messages, don't include real user info
      userId: isAnonymous ? null : (store.userId ?? ''),
      username: isAnonymous ? null : '',
      nickname: isAnonymous ? null : (store.userNickname ?? null),
      avatar: isAnonymous ? null : (store.userAvatar ?? null),
    }

    store.addPendingMessage(tempId, optimisticMsg)

    socket.sendMessage({
      channelId: store.channelId,
      type,
      ...(content != null ? { content } : {}),
      ...(replyToId != null ? { replyToId } : {}),
      ...(metadata != null ? { metadata } : {}),
    })

    // Auto-fail after 10 seconds if no confirmation received
    setTimeout(() => {
      if (store.pendingMessages.has(tempId)) {
        store.failPendingMessage(tempId)
      }
    }, 10_000)
  }

  // ── Moderation actions ─────────────────────────────────────────────────

  function deleteMessage(messageId: string) {
    if (!store.channelId || !store.circleId)
      return
    socket.deleteMessage({ messageId, channelId: store.channelId, circleId: store.circleId })
  }

  function pinMessage(messageId: string, pinned: boolean) {
    if (!store.channelId || !store.circleId)
      return
    socket.pinMessage({ messageId, channelId: store.channelId, circleId: store.circleId, pinned })
  }

  function announceMessage(messageId: string, isAnnouncement: boolean) {
    if (!store.channelId || !store.circleId)
      return
    socket.announceMessage({ messageId, channelId: store.channelId, circleId: store.circleId, isAnnouncement })
  }

  function markRead(messageId: string) {
    if (!store.channelId)
      return
    socket.readAck(store.channelId, messageId)
  }

  return {
    setupSocketListeners,
    teardownSocketListeners,
    loadHistory,
    sendMessage,
    deleteMessage,
    pinMessage,
    announceMessage,
    markRead,
  }
}
