import type { ChatUnreadChannel } from '../utils/community-api'
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { fetchChatUnreadChannels } from '../utils/community-api'

// 模块级共享状态：所有组件使用同一份数据
const channels = ref<ChatUnreadChannel[]>([])
const isLoaded = ref(false)
let refreshTimer: ReturnType<typeof setInterval> | null = null
let eventListenerAttached = false

export function useChatUnread() {
  const runtimeConfig = useRuntimeConfig()
  const auth = useCommunityAuth()

  const totalUnread = computed(() =>
    channels.value.reduce((sum, ch) => sum + ch.unreadCount, 0),
  )

  async function load() {
    if (!auth.isLoggedIn.value) {
      channels.value = []
      isLoaded.value = false
      return
    }
    try {
      channels.value = await fetchChatUnreadChannels(runtimeConfig.public.gatewayApiBase)
      isLoaded.value = true
    }
    catch {
      // silently fail
    }
  }

  function updateChannelUnread(channelId: string, unreadCount: number) {
    const ch = channels.value.find(c => c.channelId === channelId)
    if (ch) {
      ch.unreadCount = unreadCount
    }
  }

  function clearByCircleSlug(circleSlug: string) {
    const ch = channels.value.find(c => c.circleSlug === circleSlug)
    if (ch) {
      ch.unreadCount = 0
    }
  }

  // Reload when auth state changes
  watch(() => auth.isLoggedIn.value, (loggedIn) => {
    if (loggedIn) {
      load()
    }
    else {
      channels.value = []
      isLoaded.value = false
    }
  }, { immediate: true })

  // 客户端：定时刷新 + 监听聊天组件的已读事件
  if (import.meta.client) {
    if (!refreshTimer) {
      refreshTimer = setInterval(() => {
        if (auth.isLoggedIn.value) {
          load()
        }
      }, 60000)
    }

    // 监听 gj-chat Web Component 发出的已读事件
    if (!eventListenerAttached) {
      eventListenerAttached = true
      window.addEventListener('gj-chat-channel-read', ((e: CustomEvent<{ circleSlug: string }>) => {
        clearByCircleSlug(e.detail.circleSlug)
      }) as EventListener)
    }
  }

  onBeforeUnmount(() => {
    // 不清理定时器和事件监听，因为是模块级共享的
  })

  return { channels, totalUnread, isLoaded, load, updateChannelUnread, clearByCircleSlug }
}
