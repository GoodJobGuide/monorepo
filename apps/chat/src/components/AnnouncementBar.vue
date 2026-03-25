<script setup lang="ts">
import type { ChatMessage } from '../types/index'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps<{
  announcements: ChatMessage[]
}>()

const emit = defineEmits<{
  jumpToMessage: [messageId: string]
}>()

const collapsed = ref(false)
const expanded = ref(false)
const currentIndex = ref(0)
let rotateTimer: ReturnType<typeof setInterval> | null = null

const current = computed(() => props.announcements[currentIndex.value] ?? null)
const total = computed(() => props.announcements.length)

function startRotation() {
  if (rotateTimer)
    clearInterval(rotateTimer)
  if (total.value > 1) {
    rotateTimer = setInterval(() => {
      currentIndex.value = (currentIndex.value + 1) % total.value
      expanded.value = false
    }, 5000)
  }
}

function stopRotation() {
  if (rotateTimer) {
    clearInterval(rotateTimer)
    rotateTimer = null
  }
}

watch(() => props.announcements, () => {
  currentIndex.value = 0
  expanded.value = false
  startRotation()
}, { immediate: true })

onMounted(startRotation)
onBeforeUnmount(stopRotation)

function handleBarClick() {
  expanded.value = !expanded.value
  if (expanded.value)
    stopRotation()
  else
    startRotation()
}

function handleJump() {
  if (current.value) {
    emit('jumpToMessage', current.value.id)
    expanded.value = false
  }
}
</script>

<template>
  <div v-if="total > 0" class="announcement-bar">
    <div v-if="!collapsed" class="announcement-content">
      <Transition name="ann-fade" mode="out-in">
        <div :key="currentIndex" class="announcement-inner" @click="handleBarClick">
          <span class="ann-icon">📢</span>
          <span v-if="!expanded" class="ann-preview">{{ current?.content }}</span>
          <div v-else class="ann-expanded">
            <p class="ann-full-text">
              {{ current?.content }}
            </p>
            <button class="ann-jump-btn" @click.stop="handleJump">
              查看原文
            </button>
          </div>
          <span v-if="total > 1" class="ann-indicator">{{ currentIndex + 1 }}/{{ total }}</span>
        </div>
      </Transition>
    </div>
    <button
      class="collapse-toggle"
      :title="collapsed ? '展开公告' : '收起公告'"
      @click="collapsed = !collapsed"
    >
      {{ collapsed ? '▼' : '▲' }}
    </button>
  </div>
</template>

<style scoped>
.announcement-bar {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 6px 12px;
  background: var(--gj-primary-light);
  border-bottom: 1px solid var(--gj-divider);
  min-height: 36px;
}

.announcement-content {
  flex: 1;
  min-width: 0;
  overflow: hidden;
}

.announcement-inner {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  cursor: pointer;
}

.ann-icon {
  font-size: 14px;
  flex-shrink: 0;
  line-height: 20px;
}

.ann-preview {
  flex: 1;
  font-size: 13px;
  color: var(--gj-text);
  line-height: 20px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ann-expanded {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ann-full-text {
  font-size: 13px;
  color: var(--gj-text);
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-all;
  margin: 0;
}

.ann-jump-btn {
  align-self: flex-start;
  font-size: 12px;
  color: var(--gj-primary);
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  text-decoration: underline;
}

.ann-jump-btn:hover {
  opacity: 0.8;
}

.ann-indicator {
  font-size: 11px;
  color: var(--gj-muted);
  flex-shrink: 0;
  line-height: 20px;
}

.collapse-toggle {
  font-size: 10px;
  color: var(--gj-muted);
  background: none;
  border: none;
  padding: 2px 4px;
  cursor: pointer;
  flex-shrink: 0;
  line-height: 20px;
}

.collapse-toggle:hover {
  color: var(--gj-text);
}

.ann-fade-enter-active,
.ann-fade-leave-active {
  transition: opacity 0.3s ease;
}

.ann-fade-enter-from,
.ann-fade-leave-to {
  opacity: 0;
}
</style>
