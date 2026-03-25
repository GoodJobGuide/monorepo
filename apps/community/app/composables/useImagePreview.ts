const previewSrc = ref('')
const previewItems = ref<Array<{ url: string, type?: 'image' | 'video' }>>([])
const previewIndex = ref(0)
const previewOpen = ref(false)

export function useImagePreview() {
  function openPreview(src: string) {
    previewSrc.value = src
  }

  function closePreview() {
    previewSrc.value = ''
  }

  function openMediaViewer(items: Array<{ url: string, type?: 'image' | 'video' }>, index = 0) {
    previewItems.value = items
    previewIndex.value = index
    previewOpen.value = true
  }

  function closeMediaViewer() {
    previewOpen.value = false
  }

  return {
    previewSrc,
    openPreview,
    closePreview,
    previewItems,
    previewIndex,
    previewOpen,
    openMediaViewer,
    closeMediaViewer,
  }
}
