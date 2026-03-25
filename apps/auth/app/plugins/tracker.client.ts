import { createTracker } from '@goodjob/tracker'
import { TRACKER_KEY } from '@goodjob/tracker/composable'
import { watch } from 'vue'
import { useAuthCenterStore } from '../stores/auth-center'

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig()

  const tracker = createTracker({
    endpoint: `${config.public.gatewayApiBase}/analyze/api/v1/events`,
    app: 'auth',
    batchSize: 20,
    flushInterval: 10_000,
    immediate: ['register', 'login'],
  })

  // Auth center 自己的 auth store
  const authStore = useAuthCenterStore()
  watch(() => authStore.user, (user) => {
    if (user)
      tracker.identify(String(user.id))
  }, { immediate: true })

  nuxtApp.vueApp.provide(TRACKER_KEY, tracker)

  nuxtApp.hook('app:beforeMount', () => {
    window.addEventListener('beforeunload', () => tracker.destroy())
  })

  return { provide: { tracker } }
})
