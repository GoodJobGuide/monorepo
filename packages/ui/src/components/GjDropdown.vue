<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

withDefaults(defineProps<{
  disabled?: boolean
  placement?: 'bottom-end' | 'bottom-start' | 'top-end' | 'top-start'
  trigger?: 'click' | 'hover'
}>(), {
  disabled: false,
  placement: 'bottom-start',
  trigger: 'click',
})

const open = ref(false)
const rootRef = ref<HTMLElement | null>(null)
const menuRef = ref<HTMLElement | null>(null)

let hoverTimeout: ReturnType<typeof setTimeout> | undefined

function getMenuItems(): HTMLElement[] {
  if (!menuRef.value)
    return []
  return [...menuRef.value.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])')]
}

function focusItem(index: number) {
  const items = getMenuItems()
  if (items.length === 0)
    return
  const clamped = ((index % items.length) + items.length) % items.length
  items[clamped]!.focus()
}

async function openMenu() {
  if (open.value)
    return
  open.value = true
  await nextTick()
  focusItem(0)
}

function closeMenu() {
  open.value = false
}

function toggle() {
  if (open.value) {
    closeMenu()
  }
  else {
    openMenu()
  }
}

function handleClickOutside(event: MouseEvent) {
  const target = event.target as Node
  if (rootRef.value?.contains(target))
    return
  closeMenu()
}

function handleKeydown(event: KeyboardEvent) {
  if (!open.value)
    return

  const items = getMenuItems()
  if (items.length === 0)
    return

  const currentIndex = items.findIndex(el => el === document.activeElement)

  switch (event.key) {
    case 'ArrowDown': {
      event.preventDefault()
      focusItem(currentIndex + 1)
      break
    }
    case 'ArrowUp': {
      event.preventDefault()
      focusItem(currentIndex <= 0 ? items.length - 1 : currentIndex - 1)
      break
    }
    case 'Enter':
    case ' ': {
      if (currentIndex >= 0) {
        event.preventDefault()
        items[currentIndex]!.click()
      }
      break
    }
    case 'Escape': {
      event.preventDefault()
      closeMenu()
      break
    }
    case 'Tab': {
      closeMenu()
      break
    }
  }
}

function handleMouseEnter() {
  clearTimeout(hoverTimeout)
  openMenu()
}

function handleMouseLeave() {
  hoverTimeout = setTimeout(() => {
    closeMenu()
  }, 150)
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside, true)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside, true)
  clearTimeout(hoverTimeout)
})

defineExpose({ open, toggle, close: closeMenu })
</script>

<template>
  <div
    ref="rootRef"
    class="gj-dropdown"
    v-on="trigger === 'hover' ? { mouseenter: handleMouseEnter, mouseleave: handleMouseLeave } : {}"
    @keydown="handleKeydown"
  >
    <!-- Trigger -->
    <div
      class="gj-dropdown__trigger"
      :class="{ 'gj-dropdown__trigger--disabled': disabled }"
      @click="!disabled && trigger === 'click' && toggle()"
    >
      <slot :open="open" />
    </div>

    <!-- Menu panel -->
    <Transition name="gj-dropdown">
      <div
        v-if="open"
        ref="menuRef"
        role="menu"
        class="gj-dropdown__menu"
        :class="`gj-dropdown__menu--${placement}`"
        @click="closeMenu()"
      >
        <slot name="menu" :close="closeMenu" />
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.gj-dropdown {
  position: relative;
  display: inline-block;
}

.gj-dropdown__trigger {
  cursor: pointer;
}

.gj-dropdown__trigger--disabled {
  cursor: not-allowed;
  opacity: 0.4;
  pointer-events: none;
}

.gj-dropdown__menu {
  position: absolute;
  z-index: 50;
  min-width: 160px;
  padding: 4px 0;
  background: var(--gj-panel);
  border: 1px solid var(--gj-border);
  border-radius: var(--gj-radius-md);
  box-shadow: var(--gj-shadow-md);
}

/* Placement positions */
.gj-dropdown__menu--bottom-start {
  top: 100%;
  left: 0;
  margin-top: 4px;
}

.gj-dropdown__menu--bottom-end {
  top: 100%;
  right: 0;
  margin-top: 4px;
}

.gj-dropdown__menu--top-start {
  bottom: 100%;
  left: 0;
  margin-bottom: 4px;
}

.gj-dropdown__menu--top-end {
  bottom: 100%;
  right: 0;
  margin-bottom: 4px;
}

/* Transition: opacity + translateY(-4px -> 0), 150ms ease-out */
.gj-dropdown-enter-active {
  transition: opacity 150ms ease-out, transform 150ms ease-out;
}

.gj-dropdown-leave-active {
  transition: opacity 150ms ease-out, transform 150ms ease-out;
}

.gj-dropdown-enter-from {
  opacity: 0;
  transform: translateY(-4px);
}

.gj-dropdown-enter-to {
  opacity: 1;
  transform: translateY(0);
}

.gj-dropdown-leave-from {
  opacity: 1;
  transform: translateY(0);
}

.gj-dropdown-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
