<script setup lang="ts">
import type { ChatMessage } from '../types/index'
import { computed, ref, watch } from 'vue'
import { useVirtualScroll } from '../composables/useVirtualScroll'
import { useChatStore } from '../stores/chat'
import MessageBubble from './MessageBubble.vue'
import NewMessageBubble from './NewMessageBubble.vue'
import UnreadDivider from './UnreadDivider.vue'

// ── Props / Emits ─────────────────────────────────────────────────────────────

const props = defineProps<{
  messages: ChatMessage[]
  currentUserId: string
  isLoadingHistory: boolean
  hasMoreHistory: boolean
}>()

const emit = defineEmits<{
  loadMore: []
  reply: [message: ChatMessage]
  delete: [messageId: string]
  pin: [messageId: string, pinned: boolean]
  announce: [messageId: string, isAnnouncement: boolean]
  previewImage: [url: string]
  markRead: [messageId: string]
}>()

// ── Store ─────────────────────────────────────────────────────────────────────

const store = useChatStore()

// ── Virtual scroll ─────────────────────────────────────────────────────────

const containerRef = ref<HTMLElement | null>(null)

const messagesRef = computed(() => props.messages)

const {
  visibleRange,
  totalHeight,
  offsetY,
  isAtBottom,
  isLoadingMore,
  scrollToBottom,
  scrollToMessage,
  onItemRendered,
} = useVirtualScroll({
  containerRef,
  items: messagesRef,
  onLoadMore: async () => {
    emit('loadMore')
  },
})

// ── Visible messages (only the slice needed for rendering) ────────────────

const visibleMessages = computed(() => {
  const { start, end } = visibleRange.value
  const slice: { msg: ChatMessage, idx: number }[] = []
  for (let i = start; i < end && i < props.messages.length; i++) {
    const msg = props.messages[i]
    if (msg) {
      slice.push({ msg, idx: i })
    }
  }
  return slice
})

// ── Unread divider tracking ────────────────────────────────────────────────

// The index of the first unread message when we joined
const unreadBoundaryIndex = ref<number | null>(null)

watch(
  () => store.unreadCount,
  (count) => {
    if (count > 0 && unreadBoundaryIndex.value === null) {
      // Mark unread boundary: unreadCount messages from the end
      const idx = props.messages.length - count
      if (idx > 0) {
        unreadBoundaryIndex.value = idx
      }
    }
    if (count === 0) {
      unreadBoundaryIndex.value = null
    }
  },
  { immediate: true },
)

// ── New-message bubble ─────────────────────────────────────────────────────

const newMessageCount = ref(0)
const showNewBubble = computed(() => !isAtBottom.value && newMessageCount.value > 0)

// Count newly arriving messages while scrolled up
watch(
  () => props.messages.length,
  (newLen, oldLen) => {
    if (newLen > oldLen && !isAtBottom.value) {
      newMessageCount.value += newLen - oldLen
    }
    if (isAtBottom.value) {
      newMessageCount.value = 0
    }
  },
)

watch(isAtBottom, (atBottom) => {
  if (atBottom) {
    newMessageCount.value = 0
  }
})

function onNewBubbleClick() {
  scrollToBottom(true)
  newMessageCount.value = 0
}

// ── Time dividers ─────────────────────────────────────────────────────────

const FIVE_MINUTES = 5 * 60 * 1000

function shouldShowTimeDivider(index: number): boolean {
  if (index === 0)
    return false
  const prev = props.messages[index - 1]
  const curr = props.messages[index]
  if (!prev || !curr)
    return false
  const prevTime = new Date(prev.createdAt).getTime()
  const currTime = new Date(curr.createdAt).getTime()
  return currTime - prevTime > FIVE_MINUTES
}

function formatDividerDate(isoString: string): string {
  const date = new Date(isoString)
  const now = new Date()
  const isToday = date.toDateString() === now.toDateString()
  if (isToday) {
    return `今天 ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })}`
  }
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (date.toDateString() === yesterday.toDateString()) {
    return `昨天 ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })}`
  }
  return date.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })
}

// ── Avatar grouping ────────────────────────────────────────────────────────

function shouldShowAvatar(index: number): boolean {
  const curr = props.messages[index]
  if (!curr)
    return false
  if (index === 0)
    return true
  const prev = props.messages[index - 1]
  if (!prev)
    return true
  // Show avatar if previous message is from different identity or > 2 min ago
  if (prev.identityId !== curr.identityId)
    return true
  const prevTime = new Date(prev.createdAt).getTime()
  const currTime = new Date(curr.createdAt).getTime()
  return currTime - prevTime > 2 * 60 * 1000
}

// ── Mark read on scroll into view ─────────────────────────────────────────

/** Compare two numeric-string IDs in numeric order. */
function cmpId(a: string, b: string): number {
  if (a.length !== b.length)
    return a.length - b.length
  return a < b ? -1 : a > b ? 1 : 0
}

let latestReadId: string | null = null

function handleItemRendered(id: string, el: HTMLElement) {
  onItemRendered(id, el)
  // 跳过临时消息 ID，避免向服务端发送无效 read_ack 并导致 latestReadId 被锁死
  if (id.startsWith('temp_'))
    return
  // Send read_ack for the numerically largest visible message
  // The chat window being open means the user is reading messages
  if (latestReadId === null || cmpId(id, latestReadId) > 0) {
    latestReadId = id
    emit('markRead', id)
  }
}

// ── Expose for ChatRoom ───────────────────────────────────────────────────

defineExpose({ scrollToMessage, scrollToBottom })
</script>

<template>
  <div class="message-list-wrapper">
    <!-- Virtual scroll container -->
    <div ref="containerRef" class="message-list">
      <!-- Load more indicator (top) -->
      <div class="load-more-area">
        <div v-if="isLoadingHistory || isLoadingMore" class="loading-spinner">
          <span class="spinner" />
          <span class="loading-text">加载历史记录...</span>
        </div>
        <div v-else-if="!hasMoreHistory && messages.length > 0" class="no-more-text">
          没有更多消息了
        </div>
        <div v-else-if="hasMoreHistory && !isLoadingHistory && !isLoadingMore" class="load-more-hint">
          <button class="load-more-btn" type="button" @click="emit('loadMore')">
            加载更多
          </button>
        </div>
      </div>

      <!-- Virtual scroll: spacer + visible items -->
      <div class="virtual-spacer" :style="{ height: `${totalHeight}px`, position: 'relative' }">
        <div class="virtual-items" :style="{ transform: `translateY(${offsetY}px)` }">
          <template v-for="{ msg, idx } in visibleMessages" :key="msg.id">
            <!-- Unread divider -->
            <UnreadDivider v-if="unreadBoundaryIndex !== null && idx === unreadBoundaryIndex" />

            <!-- Time divider -->
            <div v-if="shouldShowTimeDivider(idx)" class="time-divider">
              <div class="time-divider-line" />
              <span class="time-divider-text">{{ formatDividerDate(msg.createdAt) }}</span>
              <div class="time-divider-line" />
            </div>

            <!-- Message bubble -->
            <div
              :ref="(el) => { if (el) handleItemRendered(msg.id, el as HTMLElement) }"
              :data-msg-id="msg.id"
            >
              <MessageBubble
                :message="msg"
                :is-self="store.isOwnMessage(msg)"
                :show-avatar="shouldShowAvatar(idx)"
                :all-messages="messages"
                :is-privileged="store.isPrivileged"
                @reply="emit('reply', $event)"
                @delete="(m) => emit('delete', m.id)"
                @pin="(m) => emit('pin', m.id, !m.isPinned)"
                @announce="(m) => emit('announce', m.id, !m.isAnnouncement)"
                @preview-image="(url) => emit('previewImage', url)"
                @jump-to-message="scrollToMessage"
              />
            </div>
          </template>
        </div>
      </div>

    </div>

    <!-- New message floating bubble -->
    <NewMessageBubble
      :count="newMessageCount"
      :visible="showNewBubble"
      @click="onNewBubbleClick"
    />
  </div>
</template>

<style scoped>
.message-list-wrapper {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.message-list {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding-bottom: var(--gj-space-sm);
  scroll-behavior: auto;
}

/* Load more area */
.load-more-area {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: var(--gj-space-md) 0;
  min-height: 40px;
}

.loading-spinner {
  display: flex;
  align-items: center;
  gap: 8px;
}

.spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid var(--gj-border);
  border-top-color: var(--gj-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-text,
.no-more-text {
  font-size: 12px;
  color: var(--gj-muted);
}

.load-more-btn {
  font-size: 12px;
  color: var(--gj-primary);
  background: none;
  border: 1px solid var(--gj-primary);
  border-radius: var(--gj-radius-sm);
  padding: 4px 12px;
  cursor: pointer;
  transition: background 0.15s;
}

.load-more-btn:hover {
  background: color-mix(in srgb, var(--gj-primary) 10%, transparent);
}

/* Virtual scroll */
.virtual-spacer {
  position: relative;
}

.virtual-items {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
}

/* Time divider */
.time-divider {
  display: flex;
  align-items: center;
  gap: var(--gj-space-sm);
  padding: var(--gj-space-xs) var(--gj-space-md);
  margin: var(--gj-space-xs) 0;
}

.time-divider-line {
  flex: 1;
  height: 1px;
  background: var(--gj-divider);
}

.time-divider-text {
  font-size: 11px;
  color: var(--gj-muted);
  white-space: nowrap;
  padding: 0 var(--gj-space-xs);
}

</style>
