import type { UserPreferenceSettings } from '../utils/community'
import { fetchMyPreferences, updateMyPreferences } from '../utils/community-api'

export function useCommunityPreferences() {
  const runtimeConfig = useRuntimeConfig()
  const auth = useCommunityAuth()

  const state = useState<UserPreferenceSettings | null>('community-preferences-state', () => null)
  const loading = useState<boolean>('community-preferences-loading', () => false)
  const loaded = useState<boolean>('community-preferences-loaded', () => false)
  const loadingPromise = useState<Promise<void> | null>('community-preferences-loading-promise', () => null)

  async function refresh() {
    if (!auth.isLoggedIn.value) {
      state.value = null
      loaded.value = true
      return
    }

    loading.value = true
    try {
      state.value = await fetchMyPreferences(runtimeConfig.public.gatewayApiBase)
      loaded.value = true
    }
    finally {
      loading.value = false
    }
  }

  async function ensureLoaded() {
    if (loaded.value) {
      return
    }
    if (loadingPromise.value) {
      await loadingPromise.value
      return
    }

    const pending = refresh()
    loadingPromise.value = pending
    try {
      await pending
    }
    finally {
      loadingPromise.value = null
    }
  }

  async function save(payload: UserPreferenceSettings) {
    if (!auth.isLoggedIn.value) {
      throw new Error('需要登录后保存偏好')
    }

    loading.value = true
    try {
      const next = await updateMyPreferences(runtimeConfig.public.gatewayApiBase, payload)
      state.value = next
      loaded.value = true
      return next
    }
    finally {
      loading.value = false
    }
  }

  watch(() => auth.isLoggedIn.value, (loggedIn) => {
    if (!loggedIn) {
      state.value = null
      loaded.value = false
    }
  })

  return {
    ensureLoaded,
    loaded: readonly(loaded),
    loading: readonly(loading),
    preferences: computed(() => state.value),
    refresh,
    save,
  }
}
