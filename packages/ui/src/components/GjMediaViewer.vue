<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'

export interface MediaItem {
  url: string
  type?: 'image' | 'video'
}

const props = withDefaults(defineProps<{
  modelValue: boolean
  items: MediaItem[]
  initialIndex?: number
}>(), {
  initialIndex: 0,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const VIDEO_EXTENSIONS_RE = /\.(?:mp4|webm|ogg|mov|avi|mkv)(?:\?.*)?$/i

const currentIndex = ref(props.initialIndex)
const zoom = ref(100)
const panX = ref(0)
const panY = ref(0)
const isDragging = ref(false)
const dragStartX = ref(0)
const dragStartY = ref(0)
const dragStartPanX = ref(0)
const dragStartPanY = ref(0)
const direction = ref<'left' | 'right' | null>(null)
const isTransitioning = ref(false)

const currentItem = computed(() => props.items[currentIndex.value])

const isVideo = computed(() => {
  const item = currentItem.value
  if (!item)
    return false
  if (item.type === 'video')
    return true
  if (item.type === 'image')
    return false
  return VIDEO_EXTENSIONS_RE.test(item.url)
})

const totalItems = computed(() => props.items.length)
const isFirst = computed(() => currentIndex.value === 0)
const isLast = computed(() => currentIndex.value >= totalItems.value - 1)
const zoomPercent = computed(() => `${zoom.value}%`)

const imageTransform = computed(() => {
  const scale = zoom.value / 100
  return `scale(${scale}) translate(${panX.value / scale}px, ${panY.value / scale}px)`
})

function close() {
  emit('update:modelValue', false)
}

function resetTransform() {
  zoom.value = 100
  panX.value = 0
  panY.value = 0
}

function goTo(index: number) {
  if (index < 0 || index >= totalItems.value || index === currentIndex.value || isTransitioning.value)
    return
  direction.value = index > currentIndex.value ? 'right' : 'left'
  isTransitioning.value = true
  setTimeout(() => {
    currentIndex.value = index
    resetTransform()
    direction.value = null
    setTimeout(() => {
      isTransitioning.value = false
    }, 200)
  }, 200)
}

function prev() {
  if (!isFirst.value)
    goTo(currentIndex.value - 1)
}

function next() {
  if (!isLast.value)
    goTo(currentIndex.value + 1)
}

function zoomIn() {
  zoom.value = Math.min(300, zoom.value + 10)
}

function zoomOut() {
  zoom.value = Math.max(50, zoom.value - 10)
}

function onWheel(e: WheelEvent) {
  e.preventDefault()
  if (isVideo.value)
    return
  if (e.deltaY < 0) {
    zoomIn()
  }
  else {
    zoomOut()
  }
}

function onImageMouseDown(e: MouseEvent) {
  if (zoom.value <= 100)
    return
  e.preventDefault()
  isDragging.value = true
  dragStartX.value = e.clientX
  dragStartY.value = e.clientY
  dragStartPanX.value = panX.value
  dragStartPanY.value = panY.value
}

function onMouseMove(e: MouseEvent) {
  if (!isDragging.value)
    return
  panX.value = dragStartPanX.value + (e.clientX - dragStartX.value)
  panY.value = dragStartPanY.value + (e.clientY - dragStartY.value)
}

function onMouseUp() {
  isDragging.value = false
}

function onKeydown(e: KeyboardEvent) {
  switch (e.key) {
    case 'Escape':
      close()
      break
    case 'ArrowLeft':
      prev()
      break
    case 'ArrowRight':
      next()
      break
    case '+':
    case '=':
      zoomIn()
      break
    case '-':
      zoomOut()
      break
  }
}

function download() {
  const item = currentItem.value
  if (!item)
    return
  const link = document.createElement('a')
  link.href = item.url
  link.download = ''
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function onOverlayClick(e: MouseEvent) {
  if (e.target === e.currentTarget) {
    close()
  }
}

watch(() => props.modelValue, (open) => {
  if (open) {
    currentIndex.value = props.initialIndex
    resetTransform()
    direction.value = null
    isTransitioning.value = false
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeydown)
    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
  }
  else {
    document.body.style.overflow = ''
    document.removeEventListener('keydown', onKeydown)
    document.removeEventListener('mousemove', onMouseMove)
    document.removeEventListener('mouseup', onMouseUp)
  }
})

onBeforeUnmount(() => {
  document.body.style.overflow = ''
  document.removeEventListener('keydown', onKeydown)
  document.removeEventListener('mousemove', onMouseMove)
  document.removeEventListener('mouseup', onMouseUp)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="gj-media-viewer">
      <div
        v-if="modelValue"
        class="gj-media-viewer-overlay"
        @wheel.prevent="onWheel"
      >
        <!-- Top bar -->
        <div class="gj-media-viewer-topbar">
          <button
            type="button"
            class="gj-media-viewer-btn"
            @click="close"
          >
            <i class="fa-solid fa-xmark" />
          </button>
          <div class="gj-media-viewer-topbar-right">
            <span class="gj-media-viewer-counter">{{ currentIndex + 1 }}/{{ totalItems }}</span>
            <button
              type="button"
              class="gj-media-viewer-btn"
              @click="download"
            >
              <i class="fa-solid fa-download" />
            </button>
          </div>
        </div>

        <!-- Main content area -->
        <div
          class="gj-media-viewer-content"
          @click="onOverlayClick"
        >
          <!-- Left arrow -->
          <button
            v-if="!isFirst"
            type="button"
            class="gj-media-viewer-arrow gj-media-viewer-arrow--left"
            @click.stop="prev"
          >
            <i class="fa-solid fa-chevron-left" />
          </button>

          <!-- Media display -->
          <div
            class="gj-media-viewer-media"
            :class="{
              'gj-media-viewer-media--exit-left': direction === 'right' && isTransitioning,
              'gj-media-viewer-media--exit-right': direction === 'left' && isTransitioning,
              'gj-media-viewer-media--enter': !direction && !isTransitioning,
            }"
            @click.stop
          >
            <video
              v-if="isVideo"
              :key="currentItem?.url"
              :src="currentItem?.url"
              controls
              class="gj-media-viewer-video"
            />
            <img
              v-else
              :key="currentItem?.url"
              :src="currentItem?.url"
              class="gj-media-viewer-image"
              :class="{ 'gj-media-viewer-image--draggable': zoom > 100 }"
              :style="{ transform: imageTransform }"
              draggable="false"
              @mousedown="onImageMouseDown"
            >
          </div>

          <!-- Right arrow -->
          <button
            v-if="!isLast"
            type="button"
            class="gj-media-viewer-arrow gj-media-viewer-arrow--right"
            @click.stop="next"
          >
            <i class="fa-solid fa-chevron-right" />
          </button>
        </div>

        <!-- Bottom bar: zoom controls (hidden for video) -->
        <div v-if="!isVideo" class="gj-media-viewer-bottombar">
          <button
            type="button"
            class="gj-media-viewer-btn"
            @click="zoomOut"
          >
            <i class="fa-solid fa-minus" />
          </button>
          <span class="gj-media-viewer-zoom-text">{{ zoomPercent }}</span>
          <button
            type="button"
            class="gj-media-viewer-btn"
            @click="zoomIn"
          >
            <i class="fa-solid fa-plus" />
          </button>
          <button
            type="button"
            class="gj-media-viewer-btn"
            @click="resetTransform"
          >
            <i class="fa-solid fa-rotate-right" />
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.gj-media-viewer-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  background: rgba(0, 0, 0, 0.92);
  user-select: none;
}

/* Top bar */
.gj-media-viewer-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: rgba(0, 0, 0, 0.4);
  flex-shrink: 0;
}

.gj-media-viewer-topbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.gj-media-viewer-counter {
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}

/* Shared button style */
.gj-media-viewer-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: rgba(255, 255, 255, 0.8);
  font-size: 16px;
  cursor: pointer;
  transition: color 150ms ease, background 150ms ease;
}

.gj-media-viewer-btn:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
}

/* Content area */
.gj-media-viewer-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  min-height: 0;
}

/* Navigation arrows */
.gj-media-viewer-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: rgba(255, 255, 255, 0.8);
  font-size: 20px;
  cursor: pointer;
  z-index: 2;
  transition: color 150ms ease, background 150ms ease;
}

.gj-media-viewer-arrow:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
}

.gj-media-viewer-arrow--left {
  left: 16px;
}

.gj-media-viewer-arrow--right {
  right: 16px;
}

/* Media container */
.gj-media-viewer-media {
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 200ms ease, transform 200ms ease;
}

.gj-media-viewer-media--exit-left {
  opacity: 0;
  transform: translateX(-100px);
}

.gj-media-viewer-media--exit-right {
  opacity: 0;
  transform: translateX(100px);
}

.gj-media-viewer-media--enter {
  opacity: 1;
  transform: translateX(0);
}

/* Image */
.gj-media-viewer-image {
  max-width: 90vw;
  max-height: 80vh;
  object-fit: contain;
  transition: transform 100ms ease;
}

.gj-media-viewer-image--draggable {
  cursor: grab;
}

.gj-media-viewer-image--draggable:active {
  cursor: grabbing;
}

/* Video */
.gj-media-viewer-video {
  max-width: 90vw;
  max-height: 80vh;
  object-fit: contain;
}

/* Bottom bar */
.gj-media-viewer-bottombar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 16px;
  background: rgba(0, 0, 0, 0.4);
  flex-shrink: 0;
}

.gj-media-viewer-zoom-text {
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  font-variant-numeric: tabular-nums;
  min-width: 48px;
  text-align: center;
}

/* Open/close transitions */
.gj-media-viewer-enter-active {
  transition: opacity 200ms ease;
}

.gj-media-viewer-enter-active .gj-media-viewer-media {
  transition: opacity 200ms ease, transform 200ms ease;
}

.gj-media-viewer-leave-active {
  transition: opacity 200ms ease;
}

.gj-media-viewer-leave-active .gj-media-viewer-media {
  transition: opacity 200ms ease, transform 200ms ease;
}

.gj-media-viewer-enter-from {
  opacity: 0;
}

.gj-media-viewer-enter-from .gj-media-viewer-media {
  opacity: 0;
  transform: scale(0.8);
}

.gj-media-viewer-leave-to {
  opacity: 0;
}

.gj-media-viewer-leave-to .gj-media-viewer-media {
  opacity: 0;
  transform: scale(0.8);
}
</style>
