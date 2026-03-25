<script setup lang="ts">
import type { ChatMessage } from '../types/index'
import { computed } from 'vue'

const props = defineProps<{
  replyToId: string
  messages: ChatMessage[]
}>()

const emit = defineEmits<{
  jumpToMessage: [id: string]
}>()

const repliedMessage = computed(() => {
  return props.messages.find(m => m.id === props.replyToId) ?? null
})

const senderName = computed(() => {
  if (!repliedMessage.value)
    return ''
  const msg = repliedMessage.value
  return msg.identityMode === 'anonymous' ? (msg.anonymousName ?? '匿名用户') : (msg.nickname ?? msg.username ?? '')
})

const typeIcon = computed(() => {
  if (!repliedMessage.value)
    return ''
  switch (repliedMessage.value.type) {
    case 'image': return '🖼️ '
    case 'file': return '📄 '
    case 'voice': return '🎵 '
    case 'system': return '📢 '
    default: return ''
  }
})

const previewContent = computed(() => {
  if (!repliedMessage.value)
    return '消息已不可见'
  const msg = repliedMessage.value
  if (msg.type === 'image')
    return '[图片]'
  if (msg.type === 'file')
    return '[文件]'
  if (msg.type === 'voice')
    return '[语音]'
  const text = msg.content ?? ''
  return text.length > 200 ? `${text.slice(0, 200)}…` : text
})

function handleClick() {
  emit('jumpToMessage', props.replyToId)
}
</script>

<template>
  <div class="reply-preview" @click="handleClick">
    <div class="reply-bar" />
    <div class="reply-body">
      <span class="reply-sender">{{ senderName }}</span>
      <span class="reply-content">
        <span v-if="typeIcon" class="type-icon">{{ typeIcon }}</span>
        {{ previewContent }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.reply-preview {
  display: flex;
  align-items: stretch;
  gap: var(--gj-space-xs);
  cursor: pointer;
  margin-bottom: var(--gj-space-xs);
  border-radius: var(--gj-radius-sm);
  overflow: hidden;
  background: rgba(0, 0, 0, 0.06);
  padding: 4px 8px 4px 0;
  max-width: 100%;
}

.reply-preview:hover {
  background: rgba(0, 0, 0, 0.1);
}

[data-theme="dark"] .reply-preview {
  background: rgba(255, 255, 255, 0.08);
}

[data-theme="dark"] .reply-preview:hover {
  background: rgba(255, 255, 255, 0.12);
}

.reply-bar {
  width: 3px;
  min-height: 100%;
  background: var(--gj-primary);
  flex-shrink: 0;
}

.reply-body {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: 2px 0;
}

.reply-sender {
  font-size: 11px;
  font-weight: 600;
  color: var(--gj-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.reply-content {
  font-size: 12px;
  color: var(--gj-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.type-icon {
  margin-right: 2px;
}
</style>
