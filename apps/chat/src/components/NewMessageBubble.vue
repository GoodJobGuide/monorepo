<script setup lang="ts">
import { onUnmounted, watch } from 'vue'

const props = defineProps<{
  count: number
  visible: boolean
}>()

const emit = defineEmits<{
  click: []
}>()

let autoHideTimer: ReturnType<typeof setTimeout> | null = null

function clearTimer() {
  if (autoHideTimer !== null) {
    clearTimeout(autoHideTimer)
    autoHideTimer = null
  }
}

// Auto-hide after 5s of no new messages
watch(() => props.count, () => {
  if (!props.visible)
    return
  clearTimer()
  autoHideTimer = setTimeout(() => {
    emit('click') // trigger scroll to bottom which will hide the bubble
  }, 5000)
})

watch(() => props.visible, (val) => {
  if (!val)
    clearTimer()
})

onUnmounted(clearTimer)
</script>

<template>
  <Transition name="new-msg-bubble">
    <button
      v-if="visible && count > 0"
      class="new-msg-bubble"
      type="button"
      @click="emit('click')"
    >
      <svg class="arrow-icon" width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
        <path d="M7 10L12 15L17 10H7Z" />
      </svg>
      <span>{{ count > 99 ? '99+' : count }} 条新消息</span>
    </button>
  </Transition>
</template>

<style scoped>
.new-msg-bubble {
  position: absolute;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 14px;
  background: var(--gj-primary);
  color: #fff;
  border: none;
  border-radius: var(--gj-radius-full);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  box-shadow: var(--gj-shadow-md);
  white-space: nowrap;
  transition: opacity 0.15s, transform 0.15s;
}

.new-msg-bubble:hover {
  opacity: 0.88;
  transform: translateX(-50%) translateY(-2px);
}

.new-msg-bubble:active {
  transform: translateX(-50%) scale(0.95);
}

.arrow-icon {
  flex-shrink: 0;
}

/* Fade + slide-up entrance */
.new-msg-bubble-enter-active,
.new-msg-bubble-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.new-msg-bubble-enter-from,
.new-msg-bubble-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(10px);
}
</style>
