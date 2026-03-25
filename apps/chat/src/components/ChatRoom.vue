<script setup lang="ts">
import type { ComputedRef, Ref } from 'vue'
import type { ChatMessage } from '../types/index'
import { computed, inject, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { createChatApi } from '../api/chat-api'
import { useIdentity } from '../composables/useIdentity'
import { useMediaPreview } from '../composables/useMediaPreview'
import { useMessages } from '../composables/useMessages'
import { useSocket } from '../composables/useSocket'
import { useChatStore } from '../stores/chat'
import AnnouncementBar from './AnnouncementBar.vue'
import IdentitySwitch from './IdentitySwitch.vue'
import InputBar from './InputBar.vue'
import MediaViewer from './MediaViewer.vue'
import MemberSidebar from './MemberSidebar.vue'
import MessageList from './MessageList.vue'
import PinnedPanel from './PinnedPanel.vue'
import SearchPanel from './SearchPanel.vue'

// ── Injected config ───────────────────────────────────────────────────────

const circleSlugRef = inject<ComputedRef<string> | Ref<string>>('circleSlug')!
const gatewayUrlRef = inject<ComputedRef<string> | Ref<string>>('gatewayUrl')!
const chatUrlRef = inject<ComputedRef<string> | Ref<string>>('chatUrl')!

const circleSlugValue = computed(() => {
  const v = circleSlugRef
  return typeof v === 'object' && 'value' in v ? v.value : v as string
})
const gatewayUrlValue = computed(() => {
  const v = gatewayUrlRef
  return typeof v === 'object' && 'value' in v ? v.value : v as string
})
const chatUrlValue = computed(() => {
  const v = chatUrlRef
  return typeof v === 'object' && 'value' in v ? v.value : v as string
})

// ── Store ─────────────────────────────────────────────────────────────────

const store = useChatStore()

// ── API + Socket ──────────────────────────────────────────────────────────

const api = computed(() => createChatApi(gatewayUrlValue.value))

const socket = useSocket(chatUrlValue.value)

const messages = useMessages(socket, api.value)

// ── Identity ──────────────────────────────────────────────────────────────

const channelIdRef = computed(() => store.channelId)

const { currentIdentity, showSelector, selectInitialMode, switchMode: rawSwitchMode } = useIdentity({
  channelId: channelIdRef,
  api: api.value,
})

// Seed currentIdentity from store when channel_joined fires
watch(() => store.identity, (newIdentity) => {
  if (newIdentity && !currentIdentity.value) {
    currentIdentity.value = newIdentity
  }
})

// After switch, sync back to store so message display uses the new identity
async function switchMode() {
  await rawSwitchMode()
  if (currentIdentity.value) {
    store.identity = currentIdentity.value
    // 将新身份 ID 加入已知列表，确保 isOwnMessage 能识别切换后的消息
    if (!store.userIdentityIds.includes(currentIdentity.value.id)) {
      store.userIdentityIds.push(currentIdentity.value.id)
    }
  }
}

// Prefer currentIdentity (updated on switch) over store.identity (initial only)
const identity = computed(() => currentIdentity.value ?? store.identity)

// ── Panel toggles ─────────────────────────────────────────────────────────

const showPinned = ref(false)
const showSearch = ref(false)
const showMembers = ref(false)

// ── Message list ref ──────────────────────────────────────────────────────

const messageListRef = ref<InstanceType<typeof MessageList> | null>(null)

// ── Media preview ─────────────────────────────────────────────────────────

const messagesRef = computed(() => store.messages)
const { isOpen: previewVisible, currentIndex: previewCurrentIndex, images: previewImages, open: openPreview, close: closePreview } = useMediaPreview(messagesRef)

function handlePreviewImage(url: string) {
  // Find the message that contains this image URL and open preview by ID
  const msg = store.messages.find(m => m.type === 'image' && m.metadata && (m.metadata as Record<string, unknown>).url === url)
  if (msg) {
    openPreview(msg.id)
  }
}

function handlePreviewIndexUpdate(i: number) {
  previewCurrentIndex.value = i
}

// ── Circle info from store ────────────────────────────────────────────────

const circleName = computed(() => {
  // Prefer Chinese name from store; fall back to slug
  return store.circleName ?? store.circleSlug ?? circleSlugValue.value
})

// Circle icon / color: not in store yet, derive from slug letter
const circleInitial = computed(() => {
  const name = circleName.value
  return name ? name.charAt(0).toUpperCase() : '?'
})

// ── User info ─────────────────────────────────────────────────────────────

// Display name for IdentitySwitch: nickname for public, anonymousName for anonymous
const currentDisplayName = computed(() => {
  if (identity.value?.mode === 'anonymous')
    return identity.value.anonymousName ?? '匿名用户'
  return store.userNickname ?? store.userId ?? ''
})

// User's real avatar for IdentitySwitch public mode (with dicebear fallback)
const currentUserAvatar = computed<string | null>(() => store.userAvatar ?? null)

// ── Reconnect state ───────────────────────────────────────────────────────

const isReconnecting = computed(() => !socket.connected.value && !!store.channelId)

// ── Lifecycle helpers ─────────────────────────────────────────────────────

const joinIntervalRef = ref<ReturnType<typeof setInterval> | null>(null)
const isJoining = ref(false)

// ── Lifecycle ─────────────────────────────────────────────────────────────

onMounted(() => {
  // Connect first so socket.value is available for listener registration
  socket.connect()

  // Setup socket listeners after connect() so socket.value exists
  messages.setupSocketListeners()

  const tryJoinChannel = () => {
    if (socket.connected.value && circleSlugValue.value && !store.channelId && !isJoining.value) {
      isJoining.value = true
      socket.joinChannel(circleSlugValue.value)
    }
  }

  // Reset joining flag when channel is joined, then scroll to bottom
  socket.on('channel_joined', () => {
    isJoining.value = false
    // 进入频道后滚动到最新消息，双重 nextTick 确保虚拟滚动完成测量
    void nextTick(() => {
      requestAnimationFrame(() => {
        messageListRef.value?.scrollToBottom(false)
      })
    })
  })

  // Reset joining flag on error so retry can happen
  socket.on('error', () => {
    isJoining.value = false
  })

  // Attempt immediately
  tryJoinChannel()

  // Poll every second until joined (self-cancels once channelId is set)
  const joinInterval = setInterval(() => {
    if (store.channelId) {
      clearInterval(joinInterval)
      return
    }
    tryJoinChannel()
  }, 1000)

  // Re-join after socket reconnect
  socket.on('connect', () => {
    isJoining.value = false
    tryJoinChannel()
  })

  // Save interval ref for unmount cleanup
  joinIntervalRef.value = joinInterval
})

onUnmounted(() => {
  if (joinIntervalRef.value !== null) {
    clearInterval(joinIntervalRef.value)
    joinIntervalRef.value = null
  }

  messages.teardownSocketListeners()

  if (store.channelId) {
    socket.leaveChannel(store.channelId)
  }

  socket.disconnect()
  store.reset()
})

// ── Message actions ───────────────────────────────────────────────────────

const inputBarRef = ref<InstanceType<typeof InputBar> | null>(null)

function handleReply(msg: ChatMessage) {
  inputBarRef.value?.setReplyTo(msg)
}

function handleDelete(messageId: string) {
  messages.deleteMessage(messageId)
}

function handlePin(messageId: string, pinned: boolean) {
  messages.pinMessage(messageId, pinned)
}

function handleAnnounce(messageId: string, isAnnouncement: boolean) {
  messages.announceMessage(messageId, isAnnouncement)
}

function handleMarkRead(messageId: string) {
  messages.markRead(messageId)
}

function handleLoadMore() {
  void messages.loadHistory()
}

// ── Send message ──────────────────────────────────────────────────────────

function handleSend(payload: { type: string, content?: string, replyToId?: string, metadata?: Record<string, unknown> }) {
  const type = payload.type as 'text' | 'image' | 'file' | 'voice'
  messages.sendMessage(type, payload.content ?? null, payload.replyToId, payload.metadata)
  // 发送后滚动到底部
  void nextTick(() => messageListRef.value?.scrollToBottom(false))
}

// ── Jump to message ───────────────────────────────────────────────────────

function handleJumpToMessage(messageId: string) {
  messageListRef.value?.scrollToMessage(messageId)
  showPinned.value = false
  showSearch.value = false
}

// ── Pin unpin ────────────────────────────────────────────────────────────

function handleUnpin(messageId: string) {
  messages.pinMessage(messageId, false)
}

// ── Search API adapter ────────────────────────────────────────────────────

const searchApiAdapter = computed(() => ({
  searchMessages: async (channelId: string, q: string, before?: string, limit?: number) => {
    const results = await api.value.searchMessages(channelId, { q, before, limit })
    return { data: results }
  },
}))
</script>

<template>
  <div class="chat-room">
    <!-- ── Header ──────────────────────────────────────────────────── -->
    <header class="chat-header">
      <div class="header-left">
        <!-- Circle icon -->
        <div class="circle-icon">
          <span class="circle-initial">{{ circleInitial }}</span>
        </div>
        <div class="header-info">
          <span class="circle-name">{{ circleName }}</span>
          <div class="online-badge">
            <span class="online-dot" />
            <span class="online-count">{{ store.onlineCount }} 在线</span>
          </div>
        </div>
      </div>

      <div class="header-right">
        <!-- Connection status -->
        <div v-if="isReconnecting" class="reconnecting-badge">
          <span class="reconnect-dot" />
          <span class="reconnect-text">重连中</span>
        </div>

        <!-- Search button -->
        <button
          class="header-btn"
          type="button"
          :class="{ 'header-btn--active': showSearch }"
          title="搜索消息"
          @click="showSearch = !showSearch; showPinned = false"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
        </button>

        <!-- Pin button -->
        <button
          class="header-btn"
          type="button"
          :class="{ 'header-btn--active': showPinned }"
          title="置顶消息"
          @click="showPinned = !showPinned; showSearch = false"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M16 12V4a1 1 0 00-1-1H9a1 1 0 00-1 1v8l-2 4h12l-2-4zM12 22a2 2 0 002-2h-4a2 2 0 002 2z" />
          </svg>
          <span v-if="store.pinnedMessages.length > 0" class="pin-badge">{{ store.pinnedMessages.length }}</span>
        </button>

        <!-- Members button (PC only) -->
        <button
          class="header-btn header-btn--members"
          type="button"
          :class="{ 'header-btn--active': showMembers }"
          title="在线成员"
          @click="showMembers = !showMembers"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
          </svg>
        </button>
      </div>
    </header>

    <!-- ── Main layout ────────────────────────────────────────────── -->
    <div class="chat-body">
      <!-- Left: messages + input -->
      <div class="chat-main">
        <!-- Announcement bar -->
        <AnnouncementBar
          v-if="store.announcements.length > 0"
          :announcements="store.announcements"
          @jump-to-message="handleJumpToMessage"
        />

        <!-- Message list -->
        <MessageList
          ref="messageListRef"
          :messages="store.messages"
          :current-user-id="store.userId ?? ''"
          :is-loading-history="store.isLoadingHistory"
          :has-more-history="store.hasMoreHistory"
          @load-more="handleLoadMore"
          @reply="handleReply"
          @delete="handleDelete"
          @pin="handlePin"
          @announce="handleAnnounce"
          @preview-image="handlePreviewImage"
          @mark-read="handleMarkRead"
        />

        <!-- Identity switch + input bar -->
        <div class="input-section">
          <div class="identity-row">
            <IdentitySwitch
              :identity="identity"
              :show-selector="showSelector"
              :username="currentDisplayName"
              :avatar="currentUserAvatar"
              @select-mode="selectInitialMode"
              @switch-mode="switchMode"
              @close-selector="showSelector = false"
            />
          </div>

          <InputBar
            ref="inputBarRef"
            :channel-id="store.channelId ?? ''"
            :disabled="!store.channelId || !identity"
            @send="handleSend"
          />
        </div>
      </div>

      <!-- Right: member sidebar (PC) -->
      <MemberSidebar
        :online-count="store.onlineCount"
        :expanded="showMembers"
        @toggle="showMembers = !showMembers"
      />
    </div>

    <!-- ── Overlay panels ─────────────────────────────────────────── -->
    <PinnedPanel
      :messages="store.pinnedMessages"
      :visible="showPinned"
      :is-privileged="store.isPrivileged"
      @close="showPinned = false"
      @jump-to-message="handleJumpToMessage"
      @unpin="handleUnpin"
    />

    <SearchPanel
      v-if="store.channelId"
      :channel-id="store.channelId"
      :visible="showSearch"
      :api="searchApiAdapter"
      @close="showSearch = false"
      @jump-to-message="handleJumpToMessage"
    />

    <!-- Media viewer -->
    <MediaViewer
      v-if="previewVisible"
      :images="previewImages"
      :current-index="previewCurrentIndex"
      :visible="previewVisible"
      @close="closePreview"
      @update:current-index="handlePreviewIndexUpdate"
    />
  </div>
</template>

<style scoped>
/* ── Root ──────────────────────────────────────────────────────── */
.chat-room {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background: var(--gj-bg);
  overflow: hidden;
  position: relative;
}

/* ── Header ──────────────────────────────────────────────────── */
.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--gj-space-md);
  height: 52px;
  flex-shrink: 0;
  background: var(--chat-header-bg, var(--gj-panel));
  border-bottom: 1px solid var(--gj-border);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  position: relative;
  z-index: 10;
}

.header-left {
  display: flex;
  align-items: center;
  gap: var(--gj-space-sm);
  min-width: 0;
  flex: 1;
}

.circle-icon {
  width: 32px;
  height: 32px;
  border-radius: var(--gj-radius-md);
  background: var(--gj-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
}

.circle-initial {
  font-size: 14px;
  font-weight: 700;
  color: #fff;
  line-height: 1;
}

.header-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 1px;
}

.circle-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--gj-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.online-badge {
  display: flex;
  align-items: center;
  gap: 4px;
}

.online-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--gj-success, #22c55e);
  flex-shrink: 0;
  animation: pulse-online 2s ease-in-out infinite;
}

@keyframes pulse-online {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.online-count {
  font-size: 11px;
  color: var(--gj-muted);
}

.header-right {
  display: flex;
  align-items: center;
  gap: var(--gj-space-xs);
  flex-shrink: 0;
}

.reconnecting-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  background: color-mix(in srgb, var(--gj-warning, #f59e0b) 15%, transparent);
  border-radius: var(--gj-radius-full);
}

.reconnect-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--gj-warning, #f59e0b);
  animation: blink 1s ease-in-out infinite;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.2; }
}

.reconnect-text {
  font-size: 11px;
  color: var(--gj-warning, #f59e0b);
  font-weight: 500;
}

.header-btn {
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  border-radius: var(--gj-radius-sm);
  color: var(--gj-muted);
  cursor: pointer;
  transition: background 0.12s, color 0.12s;
  position: relative;
  flex-shrink: 0;
  padding: 0;
}

.header-btn:hover {
  background: var(--gj-hover);
  color: var(--gj-text);
}

.header-btn--active {
  background: color-mix(in srgb, var(--gj-primary) 12%, transparent);
  color: var(--gj-primary);
}

.pin-badge {
  position: absolute;
  top: 4px;
  right: 4px;
  min-width: 14px;
  height: 14px;
  padding: 0 3px;
  background: var(--gj-primary);
  color: #fff;
  font-size: 9px;
  font-weight: 700;
  border-radius: var(--gj-radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

/* Hide members button on mobile */
.header-btn--members {
  display: none;
}

@media (min-width: 768px) {
  .header-btn--members {
    display: flex;
  }
}

/* ── Body ────────────────────────────────────────────────────── */
.chat-body {
  flex: 1;
  min-height: 0;
  display: flex;
  overflow: hidden;
}

/* ── Main column ─────────────────────────────────────────────── */
.chat-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* ── Identity + input section ────────────────────────────────── */
.input-section {
  flex-shrink: 0;
  border-top: 1px solid var(--gj-border);
  background: var(--chat-input-bg, var(--gj-panel));
}

.identity-row {
  display: flex;
  align-items: center;
  padding: 6px 12px 0;
  min-height: 32px;
}
</style>
