<script setup lang="ts">
import { fetchUnreadNotificationCount } from '../utils/community-api'

const runtimeConfig = useRuntimeConfig()
const auth = useCommunityAuth()

const unreadCount = useState('community-notification-unread', () => 0)
let eventSource: EventSource | null = null
let pollTimer: ReturnType<typeof setInterval> | null = null

async function refresh() {
  if (!auth.isLoggedIn.value) {
    unreadCount.value = 0
    return
  }
  try {
    unreadCount.value = await fetchUnreadNotificationCount(runtimeConfig.public.gatewayApiBase)
  }
  catch {
    // silently fail
  }
}

function connectSSE() {
  if (!auth.isLoggedIn.value || !import.meta.client)
    return

  const sseUrl = `${runtimeConfig.public.gatewayApiBase}/community/api/v1/me/notifications/stream`

  eventSource = new EventSource(sseUrl, { withCredentials: true })

  eventSource.addEventListener('notification', () => {
    unreadCount.value++
  })

  eventSource.addEventListener('connected', () => {
    // SSE connected, stop polling
    if (pollTimer) {
      clearInterval(pollTimer)
      pollTimer = null
    }
  })

  eventSource.onerror = () => {
    // SSE failed, fall back to polling
    disconnectSSE()
    startPolling()
  }
}

function disconnectSSE() {
  if (eventSource) {
    eventSource.close()
    eventSource = null
  }
}

function startPolling() {
  if (pollTimer)
    return
  pollTimer = setInterval(() => void refresh(), 60_000)
}

function stopPolling() {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

onMounted(() => {
  void refresh()
  connectSSE()
  // Fallback polling in case SSE fails to connect
  if (!eventSource) {
    startPolling()
  }
})

onUnmounted(() => {
  disconnectSSE()
  stopPolling()
})

watch(() => auth.isLoggedIn, (loggedIn) => {
  if (loggedIn) {
    void refresh()
    connectSSE()
  }
  else {
    unreadCount.value = 0
    disconnectSSE()
    stopPolling()
  }
})
</script>

<template>
  <NuxtLink
    v-if="auth.isLoggedIn.value"
    to="/notifications"
    class="relative inline-flex items-center text-[var(--gj-muted)] transition-colors hover:text-[var(--gj-text)]"
  >
    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
      <path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
    <span
      v-if="unreadCount > 0"
      class="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--gj-danger)] px-1 text-[10px] font-bold text-white"
    >
      {{ unreadCount > 99 ? '99+' : unreadCount }}
    </span>
  </NuxtLink>
</template>
