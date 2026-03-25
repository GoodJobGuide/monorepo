<script setup lang="ts">
import type { ChatUnreadChannel } from '../../utils/community-api'

const props = defineProps<{
  channel: ChatUnreadChannel
}>()

const emit = defineEmits<{
  click: []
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

const timeLabel = computed(() => formatTime(props.channel.lastMessageAt))

const iconBg = computed(() => props.channel.circleColor ?? 'var(--gj-primary)')

const iconText = computed(() => {
  const icon = props.channel.circleIcon
  if (icon && icon.charCodeAt(0) > 127)
    return icon
  return props.channel.circleName.charAt(0)
})

const lastMessageText = computed(() => {
  const msg = props.channel.lastMessage
  if (!msg)
    return ''
  if (msg.type === 'image')
    return '[图片]'
  if (msg.type === 'file')
    return '[文件]'
  return msg.content ?? ''
})
</script>

<template>
  <button
    type="button"
    class="channel-item"
    @click="emit('click')"
  >
    <div class="channel-icon" :style="{ background: iconBg }">
      <span class="channel-icon-text">{{ iconText }}</span>
    </div>
    <div class="channel-body">
      <div class="channel-header">
        <span class="channel-name">{{ channel.circleName }}</span>
        <span class="channel-time">{{ timeLabel }}</span>
      </div>
      <div class="channel-preview">
        <span class="channel-last-msg">{{ lastMessageText }}</span>
        <span v-if="channel.unreadCount > 0" class="channel-badge">
          {{ channel.unreadCount > 99 ? '99+' : channel.unreadCount }}
        </span>
      </div>
    </div>
  </button>
</template>

<style scoped>
.channel-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 16px;
  background: transparent;
  border: none;
  cursor: pointer;
  text-align: left;
  transition: background 0.15s;
}

.channel-item:hover {
  background: var(--gj-hover);
}

.channel-icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: var(--gj-radius-md, 10px);
  display: flex;
  align-items: center;
  justify-content: center;
}

.channel-icon-text {
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  line-height: 1;
  user-select: none;
}

.channel-body {
  flex: 1;
  min-width: 0;
}

.channel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 2px;
}

.channel-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--gj-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.channel-time {
  flex-shrink: 0;
  font-size: 11px;
  color: var(--gj-muted);
}

.channel-preview {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.channel-last-msg {
  font-size: 12px;
  color: var(--gj-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
  min-width: 0;
}

.channel-badge {
  flex-shrink: 0;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  background: #ef4444;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  border-radius: 9999px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
