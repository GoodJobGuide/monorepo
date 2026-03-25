<script setup lang="ts">
import type { ChatMessage } from '../types/index'
import { computed, ref, watch } from 'vue'
import { useSearch } from '../composables/useSearch'

const props = defineProps<{
  channelId: string
  visible: boolean
  api: {
    searchMessages: (channelId: string, q: string, before?: string, limit?: number) => Promise<{ data: ChatMessage[] }>
  }
}>()

const emit = defineEmits<{
  close: []
  jumpToMessage: [messageId: string]
}>()

const channelIdRef = computed(() => props.channelId || null)

const { query, results, isSearching, hasMore, loadMore, reset, highlightText } = useSearch({
  channelId: channelIdRef,
  api: props.api,
})

const inputRef = ref<HTMLInputElement | null>(null)

watch(() => props.visible, (val) => {
  if (val) {
    setTimeout(() => inputRef.value?.focus(), 100)
  }
  else {
    reset()
  }
})

function handleJump(id: string) {
  emit('jumpToMessage', id)
  emit('close')
}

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
</script>

<template>
  <Transition name="search-slide">
    <div v-if="visible" class="search-overlay" @click.self="emit('close')">
      <div class="search-panel">
        <div class="search-header">
          <span class="search-title">搜索消息</span>
          <button class="close-btn" @click="emit('close')">
            ✕
          </button>
        </div>

        <div class="search-input-wrap">
          <span class="search-icon">🔍</span>
          <input
            ref="inputRef"
            v-model="query"
            class="search-input"
            type="text"
            placeholder="输入关键词搜索聊天记录"
          >
          <button v-if="query" class="clear-btn" @click="query = ''">
            ✕
          </button>
        </div>

        <div class="search-body">
          <!-- Empty query hint -->
          <div v-if="!query.trim()" class="hint-state">
            输入关键词搜索聊天记录
          </div>

          <!-- Loading skeletons -->
          <template v-else-if="isSearching && results.length === 0">
            <div v-for="i in 4" :key="i" class="skeleton-card">
              <div class="skeleton-avatar" />
              <div class="skeleton-content">
                <div class="skeleton-line short" />
                <div class="skeleton-line" />
              </div>
            </div>
          </template>

          <!-- No results -->
          <div v-else-if="!isSearching && query.trim() && results.length === 0" class="hint-state">
            未找到相关消息
          </div>

          <!-- Results -->
          <template v-else>
            <div
              v-for="msg in results"
              :key="msg.id"
              class="result-card"
              @click="handleJump(msg.id)"
            >
              <div class="result-sender">
                <div class="result-avatar">
                  <img
                    v-if="msg.identityMode === 'public' && msg.avatar"
                    :src="msg.avatar"
                    :alt="msg.username"
                    class="avatar-img"
                  >
                  <span v-else class="avatar-mask">🎭</span>
                </div>
                <span class="result-name">{{ getSenderName(msg) }}</span>
                <span class="result-time">{{ formatTime(msg.createdAt) }}</span>
              </div>
              <!-- eslint-disable-next-line vue/no-v-html -->
              <p class="result-content" v-html="highlightText(msg.content ?? '', query)" />
            </div>

            <button
              v-if="hasMore"
              class="load-more-btn"
              :disabled="isSearching"
              @click="loadMore()"
            >
              {{ isSearching ? '加载中...' : '加载更多' }}
            </button>
          </template>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.search-overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .search-overlay {
    background: var(--gj-bg);
  }
}

.search-panel {
  width: 300px;
  height: 100%;
  background: var(--gj-panel);
  border-left: 1px solid var(--gj-border);
  display: flex;
  flex-direction: column;
  box-shadow: var(--gj-shadow-md);
}

@media (max-width: 768px) {
  .search-panel {
    width: 100%;
    border-left: none;
  }
}

.search-header {
  display: flex;
  align-items: center;
  padding: 14px 16px;
  border-bottom: 1px solid var(--gj-divider);
  flex-shrink: 0;
}

.search-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--gj-text);
  flex: 1;
}

.close-btn {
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

.search-input-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 12px;
  padding: 8px 10px;
  background: var(--gj-elevated);
  border: 1px solid var(--gj-border);
  border-radius: var(--gj-radius-md);
  flex-shrink: 0;
}

.search-icon {
  font-size: 14px;
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  background: none;
  border: none;
  outline: none;
  font-size: 13px;
  color: var(--gj-text);
  min-width: 0;
}

.search-input::placeholder {
  color: var(--gj-muted);
}

.clear-btn {
  background: none;
  border: none;
  font-size: 11px;
  color: var(--gj-muted);
  cursor: pointer;
  padding: 2px;
  line-height: 1;
}

.search-body {
  flex: 1;
  overflow-y: auto;
  padding: 0 12px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.hint-state {
  text-align: center;
  color: var(--gj-muted);
  font-size: 13px;
  padding: 40px 0;
}

/* Skeleton */
.skeleton-card {
  display: flex;
  gap: 8px;
  padding: 10px 0;
  border-bottom: 1px solid var(--gj-divider);
}

.skeleton-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--gj-hover);
  flex-shrink: 0;
  animation: skeleton-pulse 1.2s ease-in-out infinite;
}

.skeleton-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  justify-content: center;
}

.skeleton-line {
  height: 12px;
  border-radius: var(--gj-radius-sm);
  background: var(--gj-hover);
  animation: skeleton-pulse 1.2s ease-in-out infinite;
}

.skeleton-line.short {
  width: 40%;
}

@keyframes skeleton-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

/* Result card */
.result-card {
  padding: 10px 0;
  border-bottom: 1px solid var(--gj-divider);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 4px;
  transition: background 0.15s;
  border-radius: var(--gj-radius-sm);
  padding-left: 4px;
  padding-right: 4px;
}

.result-card:hover {
  background: var(--gj-hover);
}

.result-sender {
  display: flex;
  align-items: center;
  gap: 6px;
}

.result-avatar {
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
  font-size: 13px;
}

.result-name {
  font-size: 12px;
  font-weight: 500;
  color: var(--gj-text);
}

.result-time {
  font-size: 11px;
  color: var(--gj-muted);
  margin-left: auto;
}

.result-content {
  font-size: 13px;
  color: var(--gj-muted);
  line-height: 1.5;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.result-content :deep(mark) {
  background: var(--gj-primary-light);
  color: var(--gj-primary);
  border-radius: 2px;
  padding: 0 1px;
  font-weight: 600;
}

.load-more-btn {
  margin-top: 4px;
  width: 100%;
  padding: 8px;
  background: none;
  border: 1px solid var(--gj-border);
  border-radius: var(--gj-radius-md);
  font-size: 13px;
  color: var(--gj-muted);
  cursor: pointer;
  transition: background 0.15s;
}

.load-more-btn:hover:not(:disabled) {
  background: var(--gj-hover);
  color: var(--gj-text);
}

.load-more-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Slide transition */
.search-slide-enter-active,
.search-slide-leave-active {
  transition: transform 0.25s ease;
}

.search-slide-enter-from,
.search-slide-leave-to {
  transform: translateX(100%);
}

@media (max-width: 768px) {
  .search-slide-enter-from,
  .search-slide-leave-to {
    transform: translateX(0);
    opacity: 0;
  }

  .search-slide-enter-active,
  .search-slide-leave-active {
    transition: opacity 0.2s ease;
  }
}
</style>
