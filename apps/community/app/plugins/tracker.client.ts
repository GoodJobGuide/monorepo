import { createTracker } from '@goodjob/tracker'
import { TRACKER_KEY } from '@goodjob/tracker/composable'
import { watch } from 'vue'
import { useCommunityAuthStore } from '../stores/auth'

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig()

  const tracker = createTracker({
    endpoint: `${config.public.gatewayApiBase}/analyze/api/v1/events`,
    app: 'community',
    batchSize: 20,
    flushInterval: 10_000,
    immediate: ['post_create', 'register', 'login', 'search_query', 'search_empty'],
  })

  // 登录状态变化时绑定身份
  const authStore = useCommunityAuthStore()
  watch(() => authStore.user, (user) => {
    if (user)
      tracker.identify(String(user.id))
  }, { immediate: true })

  // 提供给 useTracker composable
  nuxtApp.vueApp.provide(TRACKER_KEY, tracker)

  // 页面卸载时清理
  nuxtApp.hook('app:beforeMount', () => {
    window.addEventListener('beforeunload', () => tracker.destroy())
  })

  return { provide: { tracker } }
})
