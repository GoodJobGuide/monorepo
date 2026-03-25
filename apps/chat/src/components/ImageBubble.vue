<script setup lang="ts">
import type { ImageMetadata } from '../types/index'
import { computed, ref } from 'vue'

const props = defineProps<{
  metadata: ImageMetadata
  content: string | null
}>()

const emit = defineEmits<{
  preview: [url: string]
}>()

const loaded = ref(false)
const error = ref(false)

const MAX_WIDTH = 300
const MAX_HEIGHT = 400

const displaySize = computed(() => {
  const { width, height } = props.metadata
  if (!width || !height)
    return { width: MAX_WIDTH, height: 200 }

  let w = width
  let h = height

  if (w > MAX_WIDTH) {
    h = Math.round((h * MAX_WIDTH) / w)
    w = MAX_WIDTH
  }
  if (h > MAX_HEIGHT) {
    w = Math.round((w * MAX_HEIGHT) / h)
    h = MAX_HEIGHT
  }

  return { width: w, height: h }
})

const src = computed(() => props.metadata.thumbnailUrl ?? props.metadata.url)

function onLoad() {
  loaded.value = true
}

function onError() {
  error.value = true
  loaded.value = true
}

function handleClick() {
  emit('preview', props.metadata.url)
}
</script>

<template>
  <div
    class="image-bubble"
    :style="{ width: `${displaySize.width}px`, height: loaded ? 'auto' : `${displaySize.height}px` }"
  >
    <div v-if="!loaded" class="skeleton" :style="{ height: `${displaySize.height}px` }" />
    <div v-if="error && loaded" class="error-placeholder">
      <span>🖼️</span>
      <span class="error-text">图片加载失败</span>
    </div>
    <img
      v-show="loaded && !error"
      :src="src"
      :alt="content ?? '图片'"
      :width="displaySize.width"
      class="image"
      @load="onLoad"
      @error="onError"
      @click="handleClick"
    >
    <p v-if="content && loaded && !error" class="caption">
      {{ content }}
    </p>
  </div>
</template>

<style scoped>
.image-bubble {
  position: relative;
  overflow: hidden;
  border-radius: var(--gj-radius-sm);
  max-width: 300px;
  cursor: pointer;
}

.skeleton {
  width: 100%;
  background: linear-gradient(90deg, var(--gj-hover) 25%, var(--gj-elevated) 50%, var(--gj-hover) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
  border-radius: var(--gj-radius-sm);
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.error-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--gj-space-xs);
  padding: var(--gj-space-lg);
  background: var(--gj-hover);
  border-radius: var(--gj-radius-sm);
  color: var(--gj-muted);
  font-size: 24px;
}

.error-text {
  font-size: 12px;
}

.image {
  display: block;
  width: 100%;
  height: auto;
  border-radius: var(--gj-radius-sm);
  transition: opacity 0.2s;
}

.image:hover {
  opacity: 0.9;
}

.caption {
  font-size: 12px;
  color: inherit;
  margin: 4px 0 0;
  opacity: 0.85;
  word-break: break-word;
}
</style>
