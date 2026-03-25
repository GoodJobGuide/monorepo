<script setup lang="ts">
const auth = useCommunityAuth()
const { totalUnread, channels, load } = useChatUnread()

const showPanel = ref(false)
const activeCircleSlug = ref<string | null>(null)
const showPopup = ref(false)

function togglePanel() {
  showPanel.value = !showPanel.value
}

function onOpenChannel(circleSlug: string) {
  activeCircleSlug.value = circleSlug
  showPanel.value = false
  showPopup.value = true
}

function closePopup() {
  showPopup.value = false
  activeCircleSlug.value = null
  // 关闭聊天窗口后刷新所有频道的未读数据
  load()
}

// Close panel on outside click
function onOutsideClick(e: MouseEvent) {
  if (!import.meta.client)
    return
  const target = e.target as HTMLElement
  const el = document.querySelector('.chat-float')
  if (el && !el.contains(target)) {
    showPanel.value = false
  }
}

onMounted(() => {
  if (import.meta.client) {
    document.addEventListener('click', onOutsideClick)
  }
})

onBeforeUnmount(() => {
  if (import.meta.client) {
    document.removeEventListener('click', onOutsideClick)
  }
})
</script>

<template>
  <div v-if="auth.isLoggedIn.value" class="chat-float">
    <!-- Channel Panel (above the button) -->
    <ChatChannelPanel
      v-if="showPanel"
      :channels="channels"
      @close="showPanel = false"
      @open-channel="onOpenChannel"
    />

    <!-- Floating button -->
    <button
      type="button"
      class="chat-float-btn"
      :class="{ 'chat-float-btn--active': showPanel || showPopup }"
      :title="showPanel ? '关闭' : '消息'"
      @click="togglePanel"
    >
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
      <span v-if="totalUnread > 0" class="chat-float-badge">
        {{ totalUnread > 99 ? '99+' : totalUnread }}
      </span>
    </button>

    <!-- Chat Popup window -->
    <ChatPopup
      v-if="activeCircleSlug"
      :circle-slug="activeCircleSlug"
      :visible="showPopup"
      @close="closePopup"
    />
  </div>
</template>

<style scoped>
.chat-float {
  position: fixed;
  bottom: 88px;
  right: 24px;
  z-index: 1000;
  display: none;
}

/* Only show on PC (≥768px) */
@media (min-width: 768px) {
  .chat-float {
    display: block;
  }
}

.chat-float-btn {
  position: relative;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--gj-primary, #089a4b);
  color: #fff;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--gj-shadow-lg);
  transition: transform 0.2s, opacity 0.2s, box-shadow 0.2s;
}

.chat-float-btn:hover {
  transform: scale(1.06);
  box-shadow: var(--gj-shadow-lg);
  opacity: 0.92;
}

.chat-float-btn--active {
  opacity: 0.88;
}

.chat-float-badge {
  position: absolute;
  top: -2px;
  right: -2px;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  background: #ef4444;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  border-radius: 9999px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--gj-panel, #fff);
  line-height: 1;
}
</style>
