<script setup lang="ts">
import type { ChatMessage } from '../types/index'

defineProps<{
  messages: ChatMessage[]
  visible: boolean
  isPrivileged?: boolean
}>()

const emit = defineEmits<{
  close: []
  jumpToMessage: [messageId: string]
  unpin: [messageId: string]
}>()

function formatTime(isoString: string): string {
  const date = new Date(isoString)
  const now = new Date()
  const isToday = date.toDateString() === now.toDateString()
  if (isToday) {
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })
  }
  return date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' })
}

function getSenderName(msg: ChatMessage): string {
  if (msg.identityMode === 'anonymous')
    return msg.anonymousName ?? '匿名用户'
  return msg.nickname ?? msg.username ?? ''
}

function handleJump(id: string) {
  emit('jumpToMessage', id)
  emit('close')
}
</script>

<template>
  <Transition name="pinned-slide">
    <div v-if="visible" class="pinned-overlay" @click.self="emit('close')">
      <div class="pinned-panel">
        <div class="pinned-header">
          <span class="pinned-title">📌 置顶消息</span>
          <span class="pinned-count">{{ messages.length }}</span>
          <button class="close-btn" @click="emit('close')">
            ✕
          </button>
        </div>
        <div class="pinned-body">
          <div v-if="messages.length === 0" class="empty-state">
            暂无置顶消息
          </div>
          <div v-for="msg in messages" :key="msg.id" class="pin-card">
            <div class="pin-card-header">
              <div class="pin-sender">
                <div class="pin-avatar">
                  <img
                    v-if="msg.identityMode === 'public' && msg.avatar"
                    :src="msg.avatar"
                    :alt="msg.username"
                    class="avatar-img"
                  >
                  <span v-else class="avatar-mask">🎭</span>
                </div>
                <span class="pin-name">{{ getSenderName(msg) }}</span>
              </div>
              <span class="pin-time">{{ formatTime(msg.createdAt) }}</span>
            </div>
            <p class="pin-content">
              {{ msg.content }}
            </p>
            <div class="pin-actions">
              <button class="action-btn jump-btn" @click="handleJump(msg.id)">
                跳转
              </button>
              <button
                v-if="isPrivileged"
                class="action-btn unpin-btn"
                @click="emit('unpin', msg.id)"
              >
                取消置顶
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.pinned-overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .pinned-overlay {
    align-items: flex-end;
    background: rgba(0, 0, 0, 0.4);
  }
}

.pinned-panel {
  width: 300px;
  height: 100%;
  background: var(--gj-panel);
  border-left: 1px solid var(--gj-border);
  display: flex;
  flex-direction: column;
  box-shadow: var(--gj-shadow-md);
}

@media (max-width: 768px) {
  .pinned-panel {
    width: 100%;
    height: 80vh;
    border-left: none;
    border-top: 1px solid var(--gj-border);
    border-radius: var(--gj-radius-lg) var(--gj-radius-lg) 0 0;
  }
}

.pinned-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--gj-divider);
  flex-shrink: 0;
}

.pinned-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--gj-text);
}

.pinned-count {
  font-size: 12px;
  color: var(--gj-muted);
  background: var(--gj-hover);
  border-radius: var(--gj-radius-sm);
  padding: 1px 6px;
}

.close-btn {
  margin-left: auto;
  background: none;
  border: none;
  font-size: 14px;
  color: var(--gj-muted);
  cursor: pointer;
  padding: 4px;
  line-height: 1;
}

.close-btn:hover {
  color: var(--gj-text);
}

.pinned-body {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.empty-state {
  text-align: center;
  color: var(--gj-muted);
  font-size: 14px;
  padding: 32px 0;
}

.pin-card {
  background: var(--gj-elevated);
  border-radius: var(--gj-radius-md);
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.pin-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.pin-sender {
  display: flex;
  align-items: center;
  gap: 6px;
}

.pin-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--gj-hover);
  flex-shrink: 0;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-mask {
  font-size: 14px;
  line-height: 1;
}

.pin-name {
  font-size: 13px;
  font-weight: 500;
  color: var(--gj-text);
}

.pin-time {
  font-size: 11px;
  color: var(--gj-muted);
}

.pin-content {
  font-size: 13px;
  color: var(--gj-text);
  line-height: 1.5;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.pin-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  font-size: 12px;
  padding: 3px 10px;
  border-radius: var(--gj-radius-sm);
  border: 1px solid var(--gj-border);
  background: none;
  cursor: pointer;
  transition: background 0.15s;
}

.jump-btn {
  color: var(--gj-primary);
  border-color: var(--gj-primary);
}

.jump-btn:hover {
  background: var(--gj-primary-light);
}

.unpin-btn {
  color: var(--gj-muted);
}

.unpin-btn:hover {
  background: var(--gj-hover);
}

/* Slide transition */
.pinned-slide-enter-active,
.pinned-slide-leave-active {
  transition: transform 0.25s ease;
}

.pinned-slide-enter-from,
.pinned-slide-leave-to {
  transform: translateX(100%);
}

@media (max-width: 768px) {
  .pinned-slide-enter-from,
  .pinned-slide-leave-to {
    transform: translateY(100%);
  }
}
</style>
