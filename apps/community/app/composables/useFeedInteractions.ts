import type { MaybeRef } from 'vue'
import { onMounted, ref, toValue, watch } from 'vue'
import { fetchBatchInteractionStatus } from '../utils/community-api'

export interface FeedInteractionState {
  disliked: boolean
  favorited: boolean
  followed: boolean
  hidden: boolean
  liked: boolean
}

export function useFeedInteractions(posts: MaybeRef<Array<{ id: string }>>) {
  const runtimeConfig = useRuntimeConfig()
  const auth = useCommunityAuth()
  const interactionMap = ref<Record<string, FeedInteractionState>>({})

  async function loadInteractions(postIds: string[]) {
    if (!auth.isLoggedIn.value || postIds.length === 0)
      return
    try {
      const data = await fetchBatchInteractionStatus(
        runtimeConfig.public.gatewayApiBase,
        postIds,
      )
      interactionMap.value = { ...interactionMap.value, ...data }
    }
    catch {
      // silent fail — interactions are non-critical
    }
  }

  watch(
    () => toValue(posts).map(p => p.id).join(','),
    (newVal, oldVal) => {
      if (!newVal || newVal === oldVal)
        return
      const currentIds = toValue(posts).map(p => p.id)
      const newIds = currentIds.filter(id => !(id in interactionMap.value))
      if (newIds.length > 0) {
        void loadInteractions(newIds)
      }
    },
    { immediate: true },
  )

  // Fallback: Pinia persist restores auth synchronously, so isLoggedIn
  // is already true when the immediate watch fires. But if the watch
  // missed the load for any reason, onMounted ensures we retry.
  onMounted(() => {
    if (auth.isLoggedIn.value && Object.keys(interactionMap.value).length === 0) {
      const currentIds = toValue(posts).map(p => p.id)
      if (currentIds.length > 0) {
        void loadInteractions(currentIds)
      }
    }
  })

  return { interactionMap, loadInteractions }
}
