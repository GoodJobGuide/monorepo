import type { ChannelIdentity, ChatMessage, RawServerMessage } from '@/types'
import { defineStore } from 'pinia'
import { computed, reactive, ref } from 'vue'
import { normalizeMessage } from '@/types'

/** Compare two numeric-string IDs (BigInt serialized) in numeric order. */
function compareId(a: string, b: string): number {
  if (a.length !== b.length)
    return a.length - b.length
  return a < b ? -1 : a > b ? 1 : 0
}

interface PendingEntry {
  msg: ChatMessage
  status: 'pending' | 'failed'
}

export const useChatStore = defineStore('chat', () => {
  // ── State ──────────────────────────────────────────────────────────────────
  const channelId = ref<string | null>(null)
  const circleId = ref<string | null>(null)
  const circleSlug = ref<string | null>(null)
  const circleName = ref<string | null>(null)
  const userId = ref<string | null>(null)
  const userNickname = ref<string | null>(null)
  const userAvatar = ref<string | null>(null)
  const userIdentityIds = ref<string[]>([])
  const messages = ref<ChatMessage[]>([])
  const identity = ref<ChannelIdentity | null>(null)
  const memberRole = ref<string | null>(null)
  const pinnedMessages = ref<ChatMessage[]>([])
  const announcements = ref<ChatMessage[]>([])
  const onlineCount = ref(0)
  const unreadCount = ref(0)
  const isLoadingHistory = ref(false)
  const hasMoreHistory = ref(true)

  // Map is not reactive by default with ref — use reactive()
  const pendingMessages = reactive(new Map<string, PendingEntry>())

  // ── Getters ────────────────────────────────────────────────────────────────
  const lastMessage = computed<ChatMessage | undefined>(() => {
    return messages.value.at(-1)
  })

  const isPrivileged = computed<boolean>(() => {
    return memberRole.value === 'owner'
      || memberRole.value === 'admin'
      || memberRole.value === 'moderator'
  })

  /** Check if a message belongs to the current user by identity ID */
  function isOwnMessage(msg: ChatMessage): boolean {
    // For anonymous messages, userId is null — use identityId match
    if (msg.identityMode === 'anonymous') {
      return userIdentityIds.value.includes(msg.identityId)
    }
    // For public messages, use userId match
    return msg.userId === userId.value
  }

  // ── Actions ────────────────────────────────────────────────────────────────

  function handleChannelJoined(data: {
    channelId: string
    circleId: string
    circleSlug?: string
    circleName?: string
    userId?: string
    userNickname?: string | null
    userAvatar?: string | null
    userIdentityIds?: string[]
    identity: ChannelIdentity | null
    memberRole?: string | null
    messages: ChatMessage[]
    unreadCount: number
    pinnedMessages: ChatMessage[]
    announcements: ChatMessage[]
  }) {
    channelId.value = data.channelId
    circleId.value = data.circleId
    circleSlug.value = data.circleSlug ?? null
    circleName.value = data.circleName ?? null
    userId.value = data.userId ?? null
    userNickname.value = data.userNickname ?? null
    userAvatar.value = data.userAvatar ?? null
    userIdentityIds.value = data.userIdentityIds ?? []
    identity.value = data.identity
    memberRole.value = data.memberRole ?? null
    unreadCount.value = data.unreadCount
    // Normalize server messages (avatarUrl → avatar) and sort by id ascending
    const norm = (msgs: ChatMessage[]) =>
      (msgs as unknown as RawServerMessage[]).map(normalizeMessage)
    messages.value = norm(data.messages).toSorted((a, b) => compareId(a.id, b.id))
    pinnedMessages.value = norm(data.pinnedMessages)
    announcements.value = norm(data.announcements)
  }

  function addMessage(msg: ChatMessage) {
    // Insert in sorted order by id
    const idx = messages.value.findIndex(m => compareId(m.id, msg.id) > 0)
    if (idx === -1) {
      messages.value.push(msg)
    }
    else {
      messages.value.splice(idx, 0, msg)
    }
  }

  function addPendingMessage(tempId: string, msg: ChatMessage) {
    pendingMessages.set(tempId, { msg, status: 'pending' })
    messages.value.push(msg)
  }

  function confirmPendingMessage(tempId: string, realMsg: ChatMessage) {
    const entry = pendingMessages.get(tempId)
    if (!entry)
      return

    // Replace the pending message in-place to ensure reactivity triggers
    const idx = messages.value.findIndex(m => m.id === entry.msg.id)
    if (idx !== -1) {
      messages.value.splice(idx, 1, realMsg)
    }
    else {
      addMessage(realMsg)
    }
    pendingMessages.delete(tempId)
  }

  function failPendingMessage(tempId: string) {
    const entry = pendingMessages.get(tempId)
    if (!entry)
      return
    entry.status = 'failed'
    // Update the message in the list to reflect failed state
    const idx = messages.value.findIndex(m => m.id === entry.msg.id)
    if (idx !== -1) {
      const existing = messages.value[idx]
      if (existing) {
        messages.value.splice(idx, 1, { ...existing, type: 'system', content: '[发送失败]' })
      }
    }
  }

  function removeMessage(messageId: string) {
    const idx = messages.value.findIndex(m => m.id === messageId)
    if (idx !== -1) {
      const existing = messages.value[idx]
      if (existing) {
        messages.value.splice(idx, 1, { ...existing, content: null, type: 'system' })
      }
    }
    // Also remove from pinned/announcements if present
    pinnedMessages.value = pinnedMessages.value.filter(m => m.id !== messageId)
    announcements.value = announcements.value.filter(m => m.id !== messageId)
  }

  function updatePinStatus(messageId: string, pinned: boolean) {
    const idx = messages.value.findIndex(m => m.id === messageId)
    if (idx !== -1) {
      const existing = messages.value[idx]
      if (existing) {
        messages.value.splice(idx, 1, { ...existing, isPinned: pinned })
      }
    }
    if (pinned) {
      const msg = messages.value.find(m => m.id === messageId)
      if (msg && !pinnedMessages.value.some(m => m.id === messageId)) {
        pinnedMessages.value.push(msg)
      }
    }
    else {
      pinnedMessages.value = pinnedMessages.value.filter(m => m.id !== messageId)
    }
  }

  function updateAnnouncementStatus(messageId: string, isAnnouncement: boolean) {
    const idx = messages.value.findIndex(m => m.id === messageId)
    if (idx !== -1) {
      const existing = messages.value[idx]
      if (existing) {
        messages.value.splice(idx, 1, { ...existing, isAnnouncement })
      }
    }
    if (isAnnouncement) {
      const msg = messages.value.find(m => m.id === messageId)
      if (msg && !announcements.value.some(m => m.id === messageId)) {
        announcements.value.push(msg)
      }
    }
    else {
      announcements.value = announcements.value.filter(m => m.id !== messageId)
    }
  }

  function setOnlineCount(count: number) {
    onlineCount.value = count
  }

  function setUnreadCount(count: number) {
    unreadCount.value = count
  }

  function prependMessages(older: ChatMessage[]) {
    if (older.length === 0) {
      hasMoreHistory.value = false
      return
    }
    const sorted = older.toSorted((a, b) => compareId(a.id, b.id))
    messages.value = [...sorted, ...messages.value]
  }

  function reset() {
    channelId.value = null
    circleId.value = null
    circleSlug.value = null
    circleName.value = null
    userId.value = null
    userNickname.value = null
    userAvatar.value = null
    userIdentityIds.value = []
    messages.value = []
    identity.value = null
    memberRole.value = null
    pinnedMessages.value = []
    announcements.value = []
    onlineCount.value = 0
    unreadCount.value = 0
    isLoadingHistory.value = false
    hasMoreHistory.value = true
    pendingMessages.clear()
  }

  return {
    // State
    channelId,
    circleId,
    circleSlug,
    circleName,
    userId,
    userNickname,
    userAvatar,
    userIdentityIds,
    messages,
    identity,
    memberRole,
    pinnedMessages,
    announcements,
    onlineCount,
    unreadCount,
    isLoadingHistory,
    hasMoreHistory,
    pendingMessages,
    // Getters
    lastMessage,
    isPrivileged,
    isOwnMessage,
    // Actions
    handleChannelJoined,
    addMessage,
    addPendingMessage,
    confirmPendingMessage,
    failPendingMessage,
    removeMessage,
    updatePinStatus,
    updateAnnouncementStatus,
    setOnlineCount,
    setUnreadCount,
    prependMessages,
    reset,
  }
})
