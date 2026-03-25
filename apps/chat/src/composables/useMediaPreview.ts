import type { ComputedRef, Ref } from 'vue'
import type { ChatMessage, ImageMetadata } from '@/types'
import { computed, ref } from 'vue'

export interface PreviewImage {
  id: string
  url: string
  width: number
  height: number
}

export function useMediaPreview(messages: Ref<ChatMessage[]>) {
  const isOpen = ref(false)
  const currentIndex = ref(0)

  const images: ComputedRef<PreviewImage[]> = computed(() => {
    const result: PreviewImage[] = []
    for (const msg of messages.value) {
      if (msg.type !== 'image' || !msg.metadata)
        continue
      const meta = msg.metadata as unknown as ImageMetadata
      if (!meta.url)
        continue
      result.push({
        id: msg.id,
        url: meta.url,
        width: meta.width ?? 0,
        height: meta.height ?? 0,
      })
    }
    return result
  })

  function open(messageId: string): void {
    const index = images.value.findIndex(img => img.id === messageId)
    if (index === -1)
      return
    currentIndex.value = index
    isOpen.value = true
  }

  function close(): void {
    isOpen.value = false
  }

  function next(): void {
    const total = images.value.length
    if (total === 0)
      return
    currentIndex.value = (currentIndex.value + 1) % total
  }

  function prev(): void {
    const total = images.value.length
    if (total === 0)
      return
    currentIndex.value = (currentIndex.value - 1 + total) % total
  }

  return { isOpen, currentIndex, images, open, close, next, prev }
}
