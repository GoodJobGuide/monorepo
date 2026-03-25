<script setup lang="ts">
import type { ChatUnreadChannel } from '../../utils/community-api'

defineProps<{
  channels: ChatUnreadChannel[]
}>()

const emit = defineEmits<{
  'close': []
  'open-channel': [circleSlug: string]
}>()
</script>

<template>
  <div class="chat-panel">
    <div class="chat-panel-header">
      <span class="chat-panel-title">我的频道</span>
      <button type="button" class="chat-panel-close" @click="emit('close')">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <div class="chat-panel-body">
      <template v-if="channels.length > 0">
        <ChatChannelItem
          v-for="ch in channels"
          :key="ch.channelId"
          :channel="ch"
          @click="emit('open-channel', ch.circleSlug)"
        />
      </template>
      <div v-else class="chat-panel-empty">
        <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.5" class="chat-panel-empty-icon">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        <p>暂无频道</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.chat-panel {
  position: absolute;
  bottom: 68px;
  right: 0;
  width: 360px;
  max-height: 480px;
  background: var(--gj-panel);
  border-radius: var(--gj-radius-lg, 16px);
  box-shadow: var(--gj-shadow-lg);
  border: 1px solid var(--gj-border);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  z-index: 1000;
}

.chat-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px 12px;
  border-bottom: 1px solid var(--gj-divider);
  flex-shrink: 0;
}

.chat-panel-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--gj-text);
}

.chat-panel-close {
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  cursor: pointer;
  color: var(--gj-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--gj-radius-sm, 6px);
  transition: background 0.15s, color 0.15s;
}

.chat-panel-close:hover {
  background: var(--gj-hover);
  color: var(--gj-text);
}

.chat-panel-body {
  overflow-y: auto;
  flex: 1;
  padding: 6px 0;
}

.chat-panel-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 40px 16px;
  color: var(--gj-muted);
  font-size: 13px;
}

.chat-panel-empty-icon {
  opacity: 0.4;
  color: var(--gj-muted);
}
</style>
