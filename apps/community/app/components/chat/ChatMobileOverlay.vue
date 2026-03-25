<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useCommunityUiStore } from '../../stores/ui'

const props = defineProps<{
  visible: boolean
  initialCircleSlug?: string
  initialCircleName?: string
}>()

const emit = defineEmits<{
  close: []
}>()

const { channels, load } = useChatUnread()
const ui = useCommunityUiStore()
const { themeMode } = storeToRefs(ui)
const language = useCommunityLanguage()

// Navigation state: 'list' | 'chat'
type OverlayState = 'list' | 'chat'
const state = ref<OverlayState>('list')
const activeCircleSlug = ref('')
const activeCircleName = ref('')

// gj-chat web component config
const runtimeConfig = useRuntimeConfig()
const gatewayUrl = computed(() => runtimeConfig.public.gatewayApiBase as string)
const locale = computed(() => language.languageCode.value)

function openChannel(circleSlug: string, circleName: string) {
  activeCircleSlug.value = circleSlug
  activeCircleName.value = circleName
  state.value = 'chat'
}

function backToList() {
  state.value = 'list'
  activeCircleSlug.value = ''
  activeCircleName.value = ''
}

function handleClose() {
  emit('close')
  // 关闭聊天后刷新所有频道的未读数据
  load()
}

// Prevent body scroll when overlay is open
let savedBodyStyles: { overflow: string, position: string, width: string, top: string } | null = null

function lockBody() {
  if (!import.meta.client)
    return
  // Save original styles and scroll position
  savedBodyStyles = {
    overflow: document.body.style.overflow,
    position: document.body.style.position,
    width: document.body.style.width,
    top: document.body.style.top,
  }
  const scrollY = window.scrollY
  document.body.style.overflow = 'hidden'
  document.body.style.position = 'fixed'
  document.body.style.width = '100%'
  document.body.style.top = `-${scrollY}px`
}

function unlockBody() {
  if (!import.meta.client)
    return
  if (!savedBodyStyles)
    return
  const scrollY = Math.abs(Number.parseInt(document.body.style.top || '0', 10))
  document.body.style.overflow = savedBodyStyles.overflow
  document.body.style.position = savedBodyStyles.position
  document.body.style.width = savedBodyStyles.width
  document.body.style.top = savedBodyStyles.top
  savedBodyStyles = null
  window.scrollTo(0, scrollY)
}

watch(() => props.visible, (val) => {
  if (val) {
    lockBody()
    // If an initial channel is provided, jump directly to it
    if (props.initialCircleSlug && props.initialCircleName) {
      activeCircleSlug.value = props.initialCircleSlug
      activeCircleName.value = props.initialCircleName
      state.value = 'chat'
    }
    else {
      // Reset to list state when opening
      state.value = 'list'
      activeCircleSlug.value = ''
      activeCircleName.value = ''
    }
    // Reload unread channels
    load()
  }
  else {
    unlockBody()
  }
}, { immediate: true })

onMounted(() => {
  if (import.meta.client) {
    loadChatElement().catch(() => {})
  }

  if (props.visible) {
    lockBody()
    load()
  }
})

onBeforeUnmount(() => {
  unlockBody()
})
</script>

<template>
  <Teleport to="body">
    <Transition name="mobile-chat-overlay">
      <div
        v-if="visible"
        class="mobile-overlay-root"
        :data-theme="themeMode"
      >
        <!-- Header -->
        <div class="mobile-overlay-header">
          <button
            v-if="state === 'chat'"
            type="button"
            class="mobile-overlay-back"
            @click="backToList"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div v-else class="mobile-overlay-back-placeholder" />

          <span class="mobile-overlay-title">
            {{ state === 'chat' ? activeCircleName : '我的频道' }}
          </span>

          <button
            type="button"
            class="mobile-overlay-close"
            @click="handleClose"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Body -->
        <div class="mobile-overlay-body">
          <!-- Channel list -->
          <Transition :name="state === 'chat' ? 'slide-left' : 'slide-right'" mode="out-in">
            <ChatMobileChannelList
              v-if="state === 'list'"
              :channels="channels"
              @open-channel="openChannel"
            />

            <!-- Chat room -->
            <div v-else-if="state === 'chat'" class="mobile-overlay-chat">
              <ClientOnly>
                <gj-chat
                  :circle-slug="activeCircleSlug"
                  :gateway-url="gatewayUrl"
                  :chat-url="gatewayUrl"
                  :theme="themeMode"
                  :locale="locale"
                />
              </ClientOnly>
            </div>
          </Transition>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.mobile-overlay-root {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  background: var(--gj-bg);
  color: var(--gj-text);
}

.mobile-overlay-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 52px;
  padding: 0 12px;
  border-bottom: 1px solid var(--gj-divider);
  background: var(--gj-panel);
  flex-shrink: 0;
}

.mobile-overlay-back,
.mobile-overlay-close {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--gj-text);
  border-radius: var(--gj-radius-sm, 6px);
  -webkit-tap-highlight-color: transparent;
  transition: background 0.15s;
}

.mobile-overlay-back:active,
.mobile-overlay-close:active {
  background: var(--gj-hover);
}

.mobile-overlay-back-placeholder {
  width: 36px;
  height: 36px;
}

.mobile-overlay-title {
  flex: 1;
  text-align: center;
  font-size: 16px;
  font-weight: 600;
  color: var(--gj-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  padding: 0 8px;
}

.mobile-overlay-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
}

.mobile-overlay-chat {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.mobile-overlay-chat gj-chat {
  flex: 1;
  display: block;
  width: 100%;
  height: 100%;
}

/* Overlay slide-up transition */
.mobile-chat-overlay-enter-active,
.mobile-chat-overlay-leave-active {
  transition: transform 0.3s cubic-bezier(0.32, 0.72, 0, 1);
}

.mobile-chat-overlay-enter-from,
.mobile-chat-overlay-leave-to {
  transform: translateY(100%);
}

.mobile-chat-overlay-enter-to,
.mobile-chat-overlay-leave-from {
  transform: translateY(0);
}

/* List ↔ Chat slide transitions */
.slide-left-enter-active,
.slide-left-leave-active,
.slide-right-enter-active,
.slide-right-leave-active {
  transition: transform 0.25s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.25s;
  position: absolute;
  inset: 0;
}

.slide-left-enter-from {
  transform: translateX(100%);
  opacity: 0;
}

.slide-left-leave-to {
  transform: translateX(-100%);
  opacity: 0;
}

.slide-right-enter-from {
  transform: translateX(-100%);
  opacity: 0;
}

.slide-right-leave-to {
  transform: translateX(100%);
  opacity: 0;
}

.slide-left-enter-to,
.slide-left-leave-from,
.slide-right-enter-to,
.slide-right-leave-from {
  transform: translateX(0);
  opacity: 1;
}
</style>
