import type { Ref } from 'vue'
import type { ChannelIdentity } from '@/types'
import { ref, watch } from 'vue'

interface IdentityApi {
  getIdentity: (channelId: string) => Promise<ChannelIdentity | null>
  createIdentity: (channelId: string, mode: 'public' | 'anonymous') => Promise<ChannelIdentity>
  switchIdentity: (channelId: string, mode: 'public' | 'anonymous') => Promise<ChannelIdentity>
}

interface UseIdentityOptions {
  channelId: Ref<string | null>
  api: IdentityApi
}

export function useIdentity({ channelId, api }: UseIdentityOptions) {
  const currentIdentity = ref<ChannelIdentity | null>(null)
  const isLoading = ref(false)
  const showSelector = ref(false)

  async function loadIdentity(): Promise<void> {
    const id = channelId.value
    if (!id)
      return

    isLoading.value = true
    try {
      const identity = await api.getIdentity(id)
      currentIdentity.value = identity
      if (identity === null) {
        showSelector.value = true
      }
    }
    finally {
      isLoading.value = false
    }
  }

  async function selectInitialMode(mode: 'public' | 'anonymous'): Promise<void> {
    const id = channelId.value
    if (!id)
      return

    isLoading.value = true
    try {
      const identity = await api.createIdentity(id, mode)
      currentIdentity.value = identity
      showSelector.value = false
    }
    finally {
      isLoading.value = false
    }
  }

  async function switchMode(): Promise<void> {
    const id = channelId.value
    if (!id || !currentIdentity.value)
      return

    const targetMode = currentIdentity.value.mode === 'public' ? 'anonymous' : 'public'
    isLoading.value = true
    try {
      const identity = await api.switchIdentity(id, targetMode)
      currentIdentity.value = identity
    }
    finally {
      isLoading.value = false
    }
  }

  watch(channelId, (newId) => {
    if (newId) {
      currentIdentity.value = null
      showSelector.value = false
    }
  })

  return { currentIdentity, isLoading, showSelector, loadIdentity, selectInitialMode, switchMode }
}
