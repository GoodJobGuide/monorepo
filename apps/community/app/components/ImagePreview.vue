<script setup lang="ts">
import { GjMediaViewer } from '@goodjob/ui'

const { previewSrc, closePreview, previewItems, previewIndex, previewOpen, closeMediaViewer } = useImagePreview()

function onBackdropClick(e: MouseEvent) {
  if (e.target === e.currentTarget) {
    closePreview()
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    closePreview()
  }
}

watch(previewSrc, (src) => {
  if (src) {
    document.addEventListener('keydown', onKeydown)
  }
  else {
    document.removeEventListener('keydown', onKeydown)
  }
})

onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <!-- Legacy single image preview -->
    <Transition name="image-preview">
      <div
        v-if="previewSrc"
        class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm"
        @click="onBackdropClick"
      >
        <button
          type="button"
          class="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          @click="closePreview"
        >
          <i class="fa-solid fa-xmark text-xl" />
        </button>
        <img
          :src="previewSrc"
          alt="preview"
          class="max-h-[90vh] max-w-[90vw] rounded-[var(--gj-radius-md)] object-contain"
        >
      </div>
    </Transition>

    <!-- GjMediaViewer for multi-image navigation -->
    <GjMediaViewer
      v-model="previewOpen"
      :items="previewItems"
      :initial-index="previewIndex"
      @update:model-value="!$event && closeMediaViewer()"
    />
  </Teleport>
</template>

<style scoped>
.image-preview-enter-active,
.image-preview-leave-active {
  transition: opacity 0.2s ease;
}

.image-preview-enter-from,
.image-preview-leave-to {
  opacity: 0;
}
</style>
