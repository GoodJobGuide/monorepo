<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useCommunityUiStore } from '../../stores/ui'

const props = defineProps<{
  circleSlug: string
  visible: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const runtimeConfig = useRuntimeConfig()
const language = useCommunityLanguage()
const ui = useCommunityUiStore()
const { themeMode } = storeToRefs(ui)

const gatewayUrl = computed(() => runtimeConfig.public.gatewayApiBase)
const chatUrl = computed(() => runtimeConfig.public.gatewayApiBase)
const locale = computed(() => language.languageCode.value)

// Draggable state
const popupRef = ref<HTMLElement | null>(null)
const isDragging = ref(false)
const dragOffset = ref({ x: 0, y: 0 })
const position = ref({ x: 0, y: 0 })
const hasMoved = ref(false)

function onHeaderMousedown(e: MouseEvent) {
  if (e.button !== 0)
    return
  const el = popupRef.value
  if (!el)
    return
  isDragging.value = true
  const rect = el.getBoundingClientRect()
  dragOffset.value = {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top,
  }
  e.preventDefault()
}

function onMousemove(e: MouseEvent) {
  if (!isDragging.value)
    return
  const x = e.clientX - dragOffset.value.x
  const y = e.clientY - dragOffset.value.y
  position.value = { x, y }
  hasMoved.value = true
}

function onMouseup() {
  isDragging.value = false
}

const popupStyle = computed(() => {
  if (hasMoved.value) {
    return {
      left: `${position.value.x}px`,
      top: `${position.value.y}px`,
      transform: 'none',
    }
  }
  return {}
})

// Load gj-chat web component script
const loadError = ref(false)
onMounted(() => {
  if (!import.meta.client)
    return
  loadChatElement().catch(() => {
    loadError.value = true
  })
  window.addEventListener('mousemove', onMousemove)
  window.addEventListener('mouseup', onMouseup)
})

onBeforeUnmount(() => {
  if (!import.meta.client)
    return
  window.removeEventListener('mousemove', onMousemove)
  window.removeEventListener('mouseup', onMouseup)
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="visible"
      ref="popupRef"
      class="chat-popup"
      :class="{ 'chat-popup--dragging': isDragging }"
      :style="popupStyle"
    >
      <!-- Header -->
      <div
        class="chat-popup-header"
        @mousedown="onHeaderMousedown"
      >
        <span class="chat-popup-title">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" class="chat-popup-title-icon">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          圈子聊天
        </span>
        <div class="chat-popup-actions">
          <button type="button" class="chat-popup-action-btn" title="关闭" @click="emit('close')">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Body: gj-chat web component -->
      <div class="chat-popup-body">
        <gj-chat
          :circle-slug="circleSlug"
          :gateway-url="gatewayUrl"
          :chat-url="chatUrl"
          :theme="themeMode"
          :locale="locale"
        />
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.chat-popup {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 50vw;
  min-width: 520px;
  height: 75vh;
  min-height: 500px;
  max-height: 900px;
  background: var(--gj-panel);
  border-radius: var(--gj-radius-lg, 16px);
  box-shadow: var(--gj-shadow-lg);
  border: 1px solid var(--gj-border);
  display: none;
  flex-direction: column;
  overflow: hidden;
  z-index: 1001;
}

@media (min-width: 768px) {
  .chat-popup {
    display: flex;
  }
}

.chat-popup--dragging {
  cursor: grabbing;
  user-select: none;
}

.chat-popup-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
  height: 44px;
  border-bottom: 1px solid var(--gj-divider);
  cursor: grab;
  flex-shrink: 0;
  background: var(--gj-panel);
}

.chat-popup--dragging .chat-popup-header {
  cursor: grabbing;
}

.chat-popup-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  color: var(--gj-text);
}

.chat-popup-title-icon {
  color: var(--gj-primary);
}

.chat-popup-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.chat-popup-action-btn {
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

.chat-popup-action-btn:hover {
  background: var(--gj-hover);
  color: var(--gj-text);
}

.chat-popup-body {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

gj-chat {
  flex: 1;
  width: 100%;
  height: 100%;
  display: block;
}
</style>
