export function useCommunityNotifications() {
  const runtimeConfig = useRuntimeConfig()
  const auth = useCommunityAuth()

  const unreadCount = ref(0)
  let eventSource: EventSource | null = null
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null

  function connect() {
    if (!auth.isLoggedIn || import.meta.server)
      return

    const url = `${runtimeConfig.public.gatewayApiBase}/community/api/v1/me/notifications/stream`

    eventSource = new EventSource(url, { withCredentials: true })

    eventSource.addEventListener('notification', (event) => {
      try {
        const _notification = JSON.parse(event.data)
        unreadCount.value++
      }
      catch {
        // silently fail on invalid JSON
      }
    })

    eventSource.onerror = () => {
      disconnect()
      // Auto-reconnect after 5 seconds
      reconnectTimer = setTimeout(connect, 5000)
    }
  }

  function disconnect() {
    if (eventSource) {
      eventSource.close()
      eventSource = null
    }
    if (reconnectTimer) {
      clearTimeout(reconnectTimer)
      reconnectTimer = null
    }
  }

  function resetCount() {
    unreadCount.value = 0
  }

  onMounted(() => {
    if (auth.isLoggedIn) {
      connect()
    }
  })

  onUnmounted(() => {
    disconnect()
  })

  watch(() => auth.isLoggedIn, (loggedIn) => {
    if (loggedIn) {
      connect()
    }
    else {
      disconnect()
      unreadCount.value = 0
    }
  })

  return {
    unreadCount: readonly(unreadCount),
    resetCount,
    connect,
    disconnect,
  }
}
