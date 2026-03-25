<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = withDefaults(defineProps<{
  disabled?: boolean
  maxWidth?: string
  offset?: number
  placement?: 'bottom' | 'bottom-end' | 'bottom-start' | 'left' | 'right' | 'top' | 'top-end' | 'top-start'
  showArrow?: boolean
  trigger?: 'click' | 'hover'
}>(), {
  disabled: false,
  maxWidth: '320px',
  offset: 8,
  placement: 'bottom',
  showArrow: true,
  trigger: 'hover',
})

const visible = ref(false)
const triggerRef = ref<HTMLElement | null>(null)
const popoverRef = ref<HTMLElement | null>(null)
const arrowRef = ref<HTMLElement | null>(null)

let hoverOpenTimer: ReturnType<typeof setTimeout> | null = null
let hoverCloseTimer: ReturnType<typeof setTimeout> | null = null

const popoverStyle = ref<Record<string, string>>({})
const arrowStyle = ref<Record<string, string>>({})
const actualPlacement = ref(props.placement)

const arrowPlacementClass = computed(() => {
  const base = actualPlacement.value.split('-')[0]!
  return `gj-popover__arrow--${base}`
})

function clearTimers() {
  if (hoverOpenTimer !== null) {
    clearTimeout(hoverOpenTimer)
    hoverOpenTimer = null
  }
  if (hoverCloseTimer !== null) {
    clearTimeout(hoverCloseTimer)
    hoverCloseTimer = null
  }
}

function show() {
  if (props.disabled)
    return
  clearTimers()
  if (props.trigger === 'hover') {
    hoverOpenTimer = setTimeout(() => {
      visible.value = true
    }, 200)
  }
  else {
    visible.value = true
  }
}

function hide() {
  clearTimers()
  if (props.trigger === 'hover') {
    hoverCloseTimer = setTimeout(() => {
      visible.value = false
    }, 150)
  }
  else {
    visible.value = false
  }
}

function toggle() {
  if (props.disabled)
    return
  if (visible.value) {
    hide()
  }
  else {
    show()
  }
}

function onTriggerClick() {
  if (props.trigger === 'click') {
    toggle()
  }
}

function onTriggerMouseEnter() {
  if (props.trigger === 'hover') {
    show()
  }
}

function onTriggerMouseLeave() {
  if (props.trigger === 'hover') {
    hide()
  }
}

function onPopoverMouseEnter() {
  if (props.trigger === 'hover') {
    clearTimers()
  }
}

function onPopoverMouseLeave() {
  if (props.trigger === 'hover') {
    hide()
  }
}

function handleClickOutside(event: MouseEvent) {
  if (props.trigger !== 'click' || !visible.value)
    return
  const target = event.target as Node
  if (triggerRef.value?.contains(target) || popoverRef.value?.contains(target))
    return
  visible.value = false
}

function updatePosition() {
  if (!triggerRef.value || !popoverRef.value)
    return

  const triggerRect = triggerRef.value.getBoundingClientRect()
  const popoverEl = popoverRef.value
  const popoverRect = popoverEl.getBoundingClientRect()
  const offsetVal = props.offset

  let placement = props.placement
  const basePlacement = placement.split('-')[0]!
  const alignment = placement.split('-')[1] || 'center'

  // Auto-flip if overflows viewport
  const viewportW = window.innerWidth
  const viewportH = window.innerHeight

  if (basePlacement === 'bottom' && triggerRect.bottom + offsetVal + popoverRect.height > viewportH && triggerRect.top - offsetVal - popoverRect.height > 0) {
    placement = alignment === 'center' ? 'top' : `top-${alignment}` as typeof placement
  }
  else if (basePlacement === 'top' && triggerRect.top - offsetVal - popoverRect.height < 0 && triggerRect.bottom + offsetVal + popoverRect.height < viewportH) {
    placement = alignment === 'center' ? 'bottom' : `bottom-${alignment}` as typeof placement
  }
  else if (basePlacement === 'left' && triggerRect.left - offsetVal - popoverRect.width < 0) {
    placement = 'right'
  }
  else if (basePlacement === 'right' && triggerRect.right + offsetVal + popoverRect.width > viewportW) {
    placement = 'left'
  }

  actualPlacement.value = placement
  const base = placement.split('-')[0]!
  const align = placement.split('-')[1] || 'center'

  let top = 0
  let left = 0
  let arrowTop = ''
  let arrowLeft = ''

  // Calculate position based on placement
  if (base === 'bottom') {
    top = triggerRect.bottom + offsetVal + window.scrollY
    if (align === 'start') {
      left = triggerRect.left + window.scrollX
    }
    else if (align === 'end') {
      left = triggerRect.right - popoverRect.width + window.scrollX
    }
    else {
      left = triggerRect.left + (triggerRect.width - popoverRect.width) / 2 + window.scrollX
    }
    arrowTop = '-4px'
    arrowLeft = `${Math.min(Math.max(16, triggerRect.left + triggerRect.width / 2 - left), popoverRect.width - 16)}px`
  }
  else if (base === 'top') {
    top = triggerRect.top - popoverRect.height - offsetVal + window.scrollY
    if (align === 'start') {
      left = triggerRect.left + window.scrollX
    }
    else if (align === 'end') {
      left = triggerRect.right - popoverRect.width + window.scrollX
    }
    else {
      left = triggerRect.left + (triggerRect.width - popoverRect.width) / 2 + window.scrollX
    }
    arrowTop = `${popoverRect.height - 4}px`
    arrowLeft = `${Math.min(Math.max(16, triggerRect.left + triggerRect.width / 2 - left), popoverRect.width - 16)}px`
  }
  else if (base === 'left') {
    left = triggerRect.left - popoverRect.width - offsetVal + window.scrollX
    top = triggerRect.top + (triggerRect.height - popoverRect.height) / 2 + window.scrollY
    arrowLeft = `${popoverRect.width - 4}px`
    arrowTop = `${popoverRect.height / 2 - 4}px`
  }
  else if (base === 'right') {
    left = triggerRect.right + offsetVal + window.scrollX
    top = triggerRect.top + (triggerRect.height - popoverRect.height) / 2 + window.scrollY
    arrowLeft = '-4px'
    arrowTop = `${popoverRect.height / 2 - 4}px`
  }

  popoverStyle.value = {
    top: `${top}px`,
    left: `${left}px`,
  }

  arrowStyle.value = {
    top: arrowTop,
    left: arrowLeft,
  }
}

watch(visible, async (val) => {
  if (val) {
    await nextTick()
    updatePosition()
  }
})

onMounted(() => {
  document.addEventListener('click', handleClickOutside, true)
})

onBeforeUnmount(() => {
  clearTimers()
  document.removeEventListener('click', handleClickOutside, true)
})
</script>

<template>
  <div class="gj-popover-wrapper" style="display: inline-block;">
    <div
      ref="triggerRef"
      class="gj-popover-trigger"
      @click="onTriggerClick"
      @mouseenter="onTriggerMouseEnter"
      @mouseleave="onTriggerMouseLeave"
    >
      <slot />
    </div>

    <Teleport to="body">
      <Transition name="gj-popover">
        <div
          v-if="visible"
          ref="popoverRef"
          class="gj-popover"
          :style="{ ...popoverStyle, maxWidth }"
          @mouseenter="onPopoverMouseEnter"
          @mouseleave="onPopoverMouseLeave"
        >
          <div class="gj-popover__content">
            <slot name="content" />
          </div>
          <div
            v-if="showArrow"
            ref="arrowRef"
            class="gj-popover__arrow"
            :class="arrowPlacementClass"
            :style="arrowStyle"
          />
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.gj-popover-trigger {
  display: inline-block;
}

.gj-popover {
  position: absolute;
  z-index: 1000;
  background: var(--gj-panel);
  border: 1px solid var(--gj-border);
  border-radius: var(--gj-radius-md);
  box-shadow: var(--gj-shadow-md);
  padding: 12px;
}

.gj-popover__content {
  position: relative;
  z-index: 1;
}

.gj-popover__arrow {
  position: absolute;
  width: 8px;
  height: 8px;
  background: var(--gj-panel);
  border: 1px solid var(--gj-border);
  transform: rotate(45deg);
  z-index: 0;
}

.gj-popover__arrow--bottom {
  border-bottom: none;
  border-right: none;
}

.gj-popover__arrow--top {
  border-top: none;
  border-left: none;
}

.gj-popover__arrow--left {
  border-left: none;
  border-bottom: none;
}

.gj-popover__arrow--right {
  border-right: none;
  border-top: none;
}

/* Transition */
.gj-popover-enter-active {
  transition: opacity 150ms ease-out, transform 150ms ease-out;
}

.gj-popover-leave-active {
  transition: opacity 100ms ease-in, transform 100ms ease-in;
}

.gj-popover-enter-from,
.gj-popover-leave-to {
  opacity: 0;
  transform: scale(0.95);
}

.gj-popover-enter-to,
.gj-popover-leave-from {
  opacity: 1;
  transform: scale(1);
}
</style>
