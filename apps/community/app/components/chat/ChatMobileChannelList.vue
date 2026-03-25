<script setup lang="ts">
import type { ChatUnreadChannel } from '../../utils/community-api'

defineProps<{
  channels: ChatUnreadChannel[]
}>()

const emit = defineEmits<{
  'open-channel': [circleSlug: string, circleName: string]
}>()

function formatTime(isoStr: string | null): string {
  if (!isoStr)
    return ''
  const d = new Date(isoStr)
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffMin = Math.floor(diffMs / 60000)
  if (diffMin < 1)
    return '刚刚'
  if (diffMin < 60)
    return `${diffMin}分钟前`
  const diffH = Math.floor(diffMin / 60)
  if (diffH < 24)
    return `${diffH}小时前`
  const diffD = Math.floor(diffH / 24)
  if (diffD < 7)
    return `${diffD}天前`
  return `${d.getMonth() + 1}/${d.getDate()}`
}

function getLastMessageText(channel: ChatUnreadChannel): string {
  const msg = channel.lastMessage
  if (!msg)
    return ''
  if (msg.type === 'image')
    return '[图片]'
  if (msg.type === 'file')
    return '[文件]'
  return msg.content ?? ''
}
</script>

<template>
  <div class="mobile-channel-list">
    <template v-if="channels.length > 0">
      <button
        v-for="ch in channels"
        :key="ch.channelId"
        type="button"
        class="mobile-channel-item"
        @click="emit('open-channel', ch.circleSlug, ch.circleName)"
      >
        <div
          class="mobile-channel-icon"
          :style="{ background: ch.circleColor ?? 'var(--gj-primary)' }"
        >
          <template v-if="ch.circleIcon && ch.circleIcon.startsWith('http')">
            <img :src="ch.circleIcon" :alt="ch.circleName" class="mobile-channel-icon-img">
          </template>
          <span v-else class="mobile-channel-icon-text">
            {{ ch.circleIcon && ch.circleIcon.charCodeAt(0) > 127 ? ch.circleIcon : ch.circleName.charAt(0) }}
          </span>
        </div>

        <div class="mobile-channel-body">
          <div class="mobile-channel-header">
            <span class="mobile-channel-name">{{ ch.circleName }}</span>
            <span class="mobile-channel-time">{{ formatTime(ch.lastMessageAt) }}</span>
          </div>
          <div class="mobile-channel-preview">
            <span class="mobile-channel-last-msg">{{ getLastMessageText(ch) }}</span>
            <span v-if="ch.unreadCount > 0" class="mobile-channel-badge">
              {{ ch.unreadCount > 99 ? '99+' : ch.unreadCount }}
            </span>
          </div>
        </div>
      </button>
    </template>

    <div v-else class="mobile-channel-empty">
      <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.5" class="mobile-channel-empty-icon">
        <path stroke-linecap="round" stroke-linejoin="round" d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
      <p>暂无频道</p>
      <p class="mobile-channel-empty-hint">
        加入圈子后即可与成员聊天
      </p>
    </div>
  </div>
</template>

<style scoped>
.mobile-channel-list {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

.mobile-channel-item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 64px;
  padding: 12px 16px;
  background: transparent;
  border: none;
  cursor: pointer;
  text-align: left;
  border-bottom: 1px solid var(--gj-divider);
  transition: background 0.15s;
  -webkit-tap-highlight-color: transparent;
}

.mobile-channel-item:last-child {
  border-bottom: none;
}

.mobile-channel-item:active {
  background: var(--gj-hover);
}

.mobile-channel-icon {
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  border-radius: var(--gj-radius-md, 10px);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.mobile-channel-icon-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.mobile-channel-icon-text {
  color: #fff;
  font-size: 18px;
  font-weight: 600;
  line-height: 1;
  user-select: none;
}

.mobile-channel-body {
  flex: 1;
  min-width: 0;
}

.mobile-channel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 3px;
}

.mobile-channel-name {
  font-size: 15px;
  font-weight: 500;
  color: var(--gj-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mobile-channel-time {
  flex-shrink: 0;
  font-size: 12px;
  color: var(--gj-muted);
}

.mobile-channel-preview {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.mobile-channel-last-msg {
  font-size: 13px;
  color: var(--gj-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
  min-width: 0;
}

.mobile-channel-badge {
  flex-shrink: 0;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  background: #ef4444;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  border-radius: 9999px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mobile-channel-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 60px 24px;
  color: var(--gj-muted);
  font-size: 14px;
}

.mobile-channel-empty-icon {
  opacity: 0.35;
  color: var(--gj-muted);
  margin-bottom: 4px;
}

.mobile-channel-empty-hint {
  font-size: 12px;
  text-align: center;
}
</style>
