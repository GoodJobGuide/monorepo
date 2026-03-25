<script setup lang="ts">
import type { ChatMessage, FileMetadata, ImageMetadata, VoiceMetadata } from '../types/index'
import { computed } from 'vue'
import FileBubble from './FileBubble.vue'
import ImageBubble from './ImageBubble.vue'
import MessageActions from './MessageActions.vue'
import ReplyPreview from './ReplyPreview.vue'
import VoiceBubble from './VoiceBubble.vue'

const props = defineProps<{
  message: ChatMessage
  isSelf: boolean
  showAvatar: boolean
  allMessages: ChatMessage[]
  isPrivileged?: boolean
}>()

const emit = defineEmits<{
  reply: [message: ChatMessage]
  delete: [message: ChatMessage]
  pin: [message: ChatMessage]
  announce: [message: ChatMessage]
  previewImage: [url: string]
  jumpToMessage: [id: string]
}>()

function formatTime(isoString: string): string {
  const date = new Date(isoString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMin = Math.floor(diffMs / 60000)

  if (diffMin < 1)
    return '刚刚'
  if (diffMin < 60)
    return `${diffMin}分钟前`

  const isToday = date.toDateString() === now.toDateString()
  if (isToday) {
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })
  }

  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (date.toDateString() === yesterday.toDateString()) {
    return `昨天 ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })}`
  }

  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const dd = String(date.getDate()).padStart(2, '0')
  const hh = date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })
  return `${mm}-${dd} ${hh}`
}

const displayName = computed(() => {
  const msg = props.message
  if (msg.identityMode === 'anonymous')
    return msg.anonymousName ?? '匿名用户'
  // Public mode: prefer nickname, fallback to username
  return msg.nickname ?? msg.username ?? ''
})

// 头像 URL：匿名用 dicebear，公开用真实头像（无头像时返回 null，模板显示文字头像）
const avatarSrc = computed<string | null>(() => {
  const msg = props.message
  if (msg.identityMode === 'anonymous') {
    const seed = msg.anonymousSeed ?? msg.identityId
    return `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${encodeURIComponent(seed)}`
  }
  // 公开模式：有真实头像则用，否则返回 null（由模板渲染文字头像）
  return msg.avatar ?? null
})

// 文字头像：取 displayName 的第一个字符
const avatarInitial = computed(() => {
  return displayName.value?.charAt(0) ?? '?'
})

const isAnonymous = computed(() => props.message.identityMode === 'anonymous')
const formattedTime = computed(() => formatTime(props.message.createdAt))

const imageMetadata = computed<ImageMetadata | null>(() => {
  if (props.message.type !== 'image' || !props.message.metadata)
    return null
  return props.message.metadata as unknown as ImageMetadata
})

const fileMetadata = computed<FileMetadata | null>(() => {
  if (props.message.type !== 'file' || !props.message.metadata)
    return null
  return props.message.metadata as unknown as FileMetadata
})

const voiceMetadata = computed<VoiceMetadata | null>(() => {
  if (props.message.type !== 'voice' || !props.message.metadata)
    return null
  return props.message.metadata as unknown as VoiceMetadata
})

function handleCopy() {
  if (props.message.content) {
    navigator.clipboard.writeText(props.message.content).catch(() => {})
  }
}
</script>

<template>
  <!-- System message -->
  <div v-if="message.type === 'system'" class="system-msg">
    <span class="system-text">{{ message.content }}</span>
  </div>

  <!-- Regular message -->
  <div v-else class="message-row" :class="{ self: isSelf, other: !isSelf }">
    <!-- Avatar -->
    <div v-if="!isSelf" class="avatar-slot">
      <div v-if="showAvatar" class="avatar">
        <!-- 有头像 URL 则显示图片 -->
        <img v-if="avatarSrc" :src="avatarSrc" :alt="displayName" class="avatar-img">
        <!-- 无头像 URL（公开用户无头像）则显示文字头像 -->
        <span v-else class="avatar-initial">{{ avatarInitial }}</span>
        <div v-if="isAnonymous" class="anon-badge" title="匿名">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" />
          </svg>
        </div>
      </div>
      <div v-else class="avatar-placeholder" />
    </div>

    <!-- Bubble area -->
    <div class="bubble-area">
      <!-- Meta: name + time -->
      <div v-if="showAvatar && !isSelf" class="meta">
        <span class="name">{{ displayName }}</span>
        <span class="time">{{ formattedTime }}</span>
      </div>

      <!-- Bubble + actions wrapper -->
      <div class="bubble-wrapper" :class="{ self: isSelf }">
        <div class="bubble" :class="{ self: isSelf, pinned: message.isPinned }">
          <!-- Reply preview -->
          <ReplyPreview
            v-if="message.replyToId"
            :reply-to-id="message.replyToId"
            :messages="allMessages"
            @jump-to-message="emit('jumpToMessage', $event)"
          />

          <!-- Content -->
          <ImageBubble
            v-if="message.type === 'image' && imageMetadata"
            :metadata="imageMetadata"
            :content="message.content"
            @preview="emit('previewImage', $event)"
          />
          <FileBubble
            v-else-if="message.type === 'file' && fileMetadata"
            :metadata="fileMetadata"
          />
          <VoiceBubble
            v-else-if="message.type === 'voice' && voiceMetadata"
            :metadata="voiceMetadata"
          />
          <p v-else-if="message.type === 'text'" class="text-content">
            {{ message.content }}
          </p>

          <!-- Badges -->
          <div class="badges">
            <span v-if="message.isPinned" class="badge" title="已置顶">📌</span>
            <span v-if="message.isAnnouncement" class="badge" title="公告">📢</span>
          </div>
        </div>

        <!-- Time for self messages -->
        <span v-if="isSelf" class="time self-time">{{ formattedTime }}</span>

        <!-- Actions -->
        <MessageActions
          :message="message"
          :is-self="isSelf"
          :is-privileged="isPrivileged ?? false"
          @reply="emit('reply', message)"
          @copy="handleCopy"
          @pin="emit('pin', message)"
          @announce="emit('announce', message)"
          @delete="emit('delete', message)"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
/* System message */
.system-msg {
  display: flex;
  justify-content: center;
  padding: var(--gj-space-xs) var(--gj-space-lg);
}

.system-text {
  font-size: 12px;
  color: var(--chat-system-text);
  background: var(--chat-system-bg, var(--gj-hover));
  padding: 3px 10px;
  border-radius: 999px;
}

/* Message row */
.message-row {
  display: flex;
  align-items: flex-start;
  gap: var(--gj-space-sm);
  padding: 3px var(--gj-space-md);
  position: relative;
}

.message-row.self {
  flex-direction: row-reverse;
}

/* Avatar */
.avatar-slot {
  flex-shrink: 0;
  width: 32px;
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  position: relative;
  overflow: hidden;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.avatar-initial {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--gj-primary);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  line-height: 1;
}

.anon-badge {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 14px;
  height: 14px;
  background: var(--gj-primary);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  border: 1px solid var(--gj-bg);
}

.avatar-placeholder {
  width: 32px;
  height: 32px;
}

/* Bubble area */
.bubble-area {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.meta {
  display: flex;
  align-items: baseline;
  gap: var(--gj-space-sm);
}

.name {
  font-size: 12px;
  font-weight: 600;
  color: var(--gj-text);
}

.time {
  font-size: 11px;
  color: var(--chat-time-text, var(--gj-muted));
}

.self-time {
  margin-right: var(--gj-space-xs);
  align-self: flex-end;
}

/* Bubble wrapper */
.bubble-wrapper {
  display: flex;
  align-items: flex-end;
  gap: var(--gj-space-xs);
  position: relative;
}

.bubble-wrapper.self {
  flex-direction: row-reverse;
  justify-content: flex-start;
}

.bubble-wrapper:hover .actions-wrapper {
  display: block;
}

/* Bubble */
.bubble {
  position: relative;
  max-width: min(75%, 480px);
  border-radius: var(--gj-radius-md);
  padding: var(--gj-space-sm) var(--gj-space-md);
  background: var(--chat-bubble-other);
  color: var(--chat-bubble-other-text);
  word-break: break-word;
}

.bubble.self {
  background: var(--chat-bubble-self);
  color: var(--chat-bubble-self-text, #fff);
}

.bubble.pinned {
  outline: 2px solid var(--gj-primary);
  outline-offset: 1px;
}

/* Text content */
.text-content {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
  white-space: pre-wrap;
}

/* Badges */
.badges {
  position: absolute;
  top: -6px;
  right: -4px;
  display: flex;
  gap: 2px;
}

.badge {
  font-size: 12px;
  line-height: 1;
}

/* Mobile adjustments */
@media (max-width: 480px) {
  .bubble {
    max-width: min(82%, 360px);
  }

  .message-row {
    padding: 3px var(--gj-space-sm);
  }
}
</style>
