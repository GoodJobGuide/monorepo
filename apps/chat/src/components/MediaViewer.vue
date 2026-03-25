<script setup lang="ts">
import type { PreviewImage } from '@/composables/useMediaPreview'
import { computed, onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps<{
  images: PreviewImage[]
  currentIndex: number
  visible: boolean
}>()

const emit = defineEmits<{
  'close': []
  'update:currentIndex': [index: number]
}>()

// ── State ──────────────────────────────────────────────────────────────────

const zoom = ref(1)
const panX = ref(0)
const panY = ref(0)
const isDragging = ref(false)
const dragStartX = ref(0)
const dragStartY = ref(0)
const dragStartPanX = ref(0)
const dragStartPanY = ref(0)
const direction = ref<'left' | 'right' | null>(null)
const isTransitioning = ref(false)
const imageErrors = ref<Set<string>>(new Set())

// Touch state
const touchStartX = ref(0)
const touchStartY = ref(0)
const touchPoints = ref<Touch[]>([])
const initialPinchDistance = ref(0)
const initialPinchZoom = ref(1)

// ── Computed ───────────────────────────────────────────────────────────────

const total = computed(() => props.images.length)
const showDots = computed(() => total.value > 1 && total.value < 20)

const visibleIndices = computed(() => {
  const idx = props.currentIndex
  const result = new Set<number>()
  result.add(idx)
  if (idx > 0)
    result.add(idx - 1)
  if (idx < total.value - 1)
    result.add(idx + 1)
  return result
})

const imageTransform = computed(() => {
  return `scale(${zoom.value}) translate(${panX.value / zoom.value}px, ${panY.value / zoom.value}px)`
})

const imageStyle = computed(() => ({
  transform: imageTransform.value,
  cursor: zoom.value > 1 ? (isDragging.value ? 'grabbing' : 'grab') : 'default',
  transition: isDragging.value ? 'none' : 'transform 150ms ease',
}))

const mediaStyle = computed(() => {
  const base: Record<string, string> = {
    transition: 'opacity 200ms ease, transform 200ms ease',
    opacity: '1',
    transform: 'translateX(0)',
  }
  if (isTransitioning.value && direction.value === 'right') {
    base.opacity = '0'
    base.transform = 'translateX(-80px)'
  }
  else if (isTransitioning.value && direction.value === 'left') {
    base.opacity = '0'
    base.transform = 'translateX(80px)'
  }
  return base
})

// ── Navigation ─────────────────────────────────────────────────────────────

function goTo(index: number) {
  if (isTransitioning.value || index === props.currentIndex)
    return
  const wrappedIndex = ((index % total.value) + total.value) % total.value
  direction.value = wrappedIndex > props.currentIndex || (props.currentIndex === total.value - 1 && wrappedIndex === 0)
    ? 'right'
    : 'left'
  isTransitioning.value = true
  setTimeout(() => {
    emit('update:currentIndex', wrappedIndex)
    resetTransform()
    direction.value = null
    setTimeout(() => {
      isTransitioning.value = false
    }, 200)
  }, 200)
}

function next() {
  if (total.value <= 1)
    return
  goTo((props.currentIndex + 1) % total.value)
}

function prev() {
  if (total.value <= 1)
    return
  goTo((props.currentIndex - 1 + total.value) % total.value)
}

function close() {
  emit('close')
}

// ── Zoom & Pan ─────────────────────────────────────────────────────────────

function resetTransform() {
  zoom.value = 1
  panX.value = 0
  panY.value = 0
}

function clampZoom(value: number) {
  return Math.min(5, Math.max(0.5, value))
}

function onWheel(e: WheelEvent) {
  e.preventDefault()
  const delta = e.deltaY < 0 ? 0.15 : -0.15
  const newZoom = clampZoom(zoom.value + delta)

  // Zoom centered on cursor position
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const offsetX = e.clientX - rect.left - rect.width / 2
  const offsetY = e.clientY - rect.top - rect.height / 2

  if (newZoom !== zoom.value) {
    const ratio = newZoom / zoom.value
    panX.value = panX.value * ratio + offsetX * (1 - ratio)
    panY.value = panY.value * ratio + offsetY * (1 - ratio)
    zoom.value = newZoom
  }
}

function onDblClick() {
  if (zoom.value > 1) {
    resetTransform()
  }
  else {
    zoom.value = 2
  }
}

function onMouseDown(e: MouseEvent) {
  if (zoom.value <= 1)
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

// ── Touch Gestures ─────────────────────────────────────────────────────────

function getTouchDistance(touches: Touch[]): number {
  const [a, b] = touches
  if (!a || !b)
    return 0
  const dx = a.clientX - b.clientX
  const dy = a.clientY - b.clientY
  return Math.sqrt(dx * dx + dy * dy)
}

function onTouchStart(e: TouchEvent) {
  touchPoints.value = [...e.touches]

  if (e.touches.length === 1) {
    const touch = e.touches[0]
    if (!touch)
      return
    touchStartX.value = touch.clientX
    touchStartY.value = touch.clientY
    if (zoom.value > 1) {
      isDragging.value = true
      dragStartX.value = touch.clientX
      dragStartY.value = touch.clientY
      dragStartPanX.value = panX.value
      dragStartPanY.value = panY.value
    }
  }
  else if (e.touches.length === 2) {
    isDragging.value = false
    initialPinchDistance.value = getTouchDistance([...e.touches])
    initialPinchZoom.value = zoom.value
  }
}

function onTouchMove(e: TouchEvent) {
  e.preventDefault()
  touchPoints.value = [...e.touches]

  if (e.touches.length === 2) {
    const dist = getTouchDistance([...e.touches])
    if (initialPinchDistance.value > 0) {
      const scale = dist / initialPinchDistance.value
      zoom.value = clampZoom(initialPinchZoom.value * scale)
    }
  }
  else if (e.touches.length === 1 && isDragging.value && zoom.value > 1) {
    const touch = e.touches[0]
    if (!touch)
      return
    panX.value = dragStartPanX.value + (touch.clientX - dragStartX.value)
    panY.value = dragStartPanY.value + (touch.clientY - dragStartY.value)
  }
}

function onTouchEnd(e: TouchEvent) {
  isDragging.value = false
  touchPoints.value = [...e.touches]

  // Only handle swipe navigation when not zoomed and single touch ended
  if (zoom.value <= 1 && e.changedTouches.length === 1 && e.touches.length === 0) {
    const touch = e.changedTouches[0]
    if (!touch)
      return
    const dx = touch.clientX - touchStartX.value
    const dy = touch.clientY - touchStartY.value

    // Horizontal swipe with at least 50px and more horizontal than vertical
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        next()
      }
      else {
        prev()
      }
    }
  }
}

// ── Keyboard ───────────────────────────────────────────────────────────────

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
  }
}

// ── Overlay click ──────────────────────────────────────────────────────────

function onOverlayClick(e: MouseEvent) {
  if (e.target === e.currentTarget)
    close()
}

// ── Lifecycle ──────────────────────────────────────────────────────────────

watch(() => props.visible, (open) => {
  if (open) {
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

watch(() => props.currentIndex, () => {
  if (!isTransitioning.value)
    resetTransform()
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
    <Transition name="mv-fade">
      <div
        v-if="visible"
        class="mv-overlay"
        @wheel.prevent="onWheel"
        @click="onOverlayClick"
      >
        <!-- Top bar -->
        <div class="mv-topbar" @click.stop>
          <span class="mv-counter">{{ currentIndex + 1 }} / {{ total }}</span>
          <button type="button" class="mv-icon-btn" aria-label="关闭" @click="close">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <!-- Image area -->
        <div class="mv-content" @click="onOverlayClick">
          <!-- Left arrow -->
          <button
            v-if="total > 1"
            type="button"
            class="mv-arrow mv-arrow--left"
            aria-label="上一张"
            @click.stop="prev"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <!-- Images (current ± 1 preloaded) -->
          <div
            class="mv-media"
            :style="mediaStyle"
            @click.stop
            @mousedown="onMouseDown"
            @dblclick="onDblClick"
            @touchstart.prevent="onTouchStart"
            @touchmove.prevent="onTouchMove"
            @touchend="onTouchEnd"
          >
            <template v-for="(img, idx) in images" :key="img.id">
              <template v-if="visibleIndices.has(idx)">
                <!-- Error placeholder -->
                <div v-if="imageErrors.has(img.id) && idx === currentIndex" class="mv-error">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <line x1="9" y1="15" x2="15" y2="9" />
                    <line x1="9" y1="9" x2="15" y2="15" />
                  </svg>
                  <span>图片加载失败</span>
                </div>
                <img
                  v-show="idx === currentIndex && !imageErrors.has(img.id)"
                  :src="img.url"
                  class="mv-image"
                  :style="idx === currentIndex ? imageStyle : {}"
                  :loading="idx === currentIndex ? 'eager' : 'lazy'"
                  draggable="false"
                  alt=""
                  @error="imageErrors.add(img.id)"
                >
              </template>
            </template>
          </div>

          <!-- Right arrow -->
          <button
            v-if="total > 1"
            type="button"
            class="mv-arrow mv-arrow--right"
            aria-label="下一张"
            @click.stop="next"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>

        <!-- Bottom: dot indicators -->
        <div class="mv-bottombar" @click.stop>
          <div v-if="showDots" class="mv-dots">
            <button
              v-for="(_, idx) in images"
              :key="idx"
              type="button"
              class="mv-dot"
              :class="{ 'mv-dot--active': idx === currentIndex }"
              :aria-label="`第 ${idx + 1} 张`"
              @click="goTo(idx)"
            />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.mv-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  background: rgba(0, 0, 0, 0.9);
  user-select: none;
}

/* Top bar */
.mv-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  flex-shrink: 0;
}

.mv-counter {
  color: rgba(255, 255, 255, 0.75);
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}

/* Icon button */
.mv-icon-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: rgba(255, 255, 255, 0.75);
  cursor: pointer;
  transition: color 150ms ease, background 150ms ease;
  flex-shrink: 0;
}

.mv-icon-btn:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.12);
}

/* Content area */
.mv-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  min-height: 0;
  overflow: hidden;
}

/* Navigation arrows */
.mv-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: none;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.35);
  color: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  z-index: 2;
  transition: color 150ms ease, background 150ms ease;
}

.mv-arrow:hover {
  color: #fff;
  background: rgba(0, 0, 0, 0.6);
}

.mv-arrow--left {
  left: 16px;
}

.mv-arrow--right {
  right: 16px;
}

/* Media container */
.mv-media {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  will-change: opacity, transform;
}

/* Image */
.mv-image {
  max-width: 90vw;
  max-height: 85vh;
  object-fit: contain;
  border-radius: 4px;
  will-change: transform;
}

/* Error placeholder */
.mv-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: rgba(255, 255, 255, 0.4);
  font-size: 14px;
}

/* Bottom bar */
.mv-bottombar {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px 16px;
  flex-shrink: 0;
  min-height: 48px;
}

/* Dot indicators */
.mv-dots {
  display: flex;
  align-items: center;
  gap: 6px;
}

.mv-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.3);
  cursor: pointer;
  padding: 0;
  transition: background 200ms ease, transform 200ms ease;
}

.mv-dot--active {
  background: #fff;
  transform: scale(1.4);
}

/* Open/close fade transition */
.mv-fade-enter-active {
  transition: opacity 200ms ease;
}

.mv-fade-leave-active {
  transition: opacity 180ms ease;
}

.mv-fade-enter-from,
.mv-fade-leave-to {
  opacity: 0;
}

.mv-fade-enter-active .mv-media {
  transition: opacity 200ms ease, transform 200ms ease;
}

.mv-fade-leave-active .mv-media {
  transition: opacity 180ms ease, transform 180ms ease;
}

.mv-fade-enter-from .mv-media {
  opacity: 0;
  transform: scale(0.9);
}

.mv-fade-leave-to .mv-media {
  opacity: 0;
  transform: scale(0.9);
}
</style>
