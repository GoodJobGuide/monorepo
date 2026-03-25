<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const open = ref(false)
const rootRef = ref<HTMLElement | null>(null)

function toggle() {
  open.value = !open.value
}

function close() {
  open.value = false
}

function handleClickOutside(event: MouseEvent) {
  const target = event.target as Node
  if (rootRef.value?.contains(target))
    return
  close()
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside, true)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside, true)
})

defineExpose({ open, toggle, close })
</script>

<template>
  <div ref="rootRef" class="relative shrink-0">
    <slot name="trigger" :toggle="toggle" :open="open" />
    <Transition name="fade">
      <div
        v-if="open"
        class="absolute right-0 top-full z-20 mt-1 min-w-[140px] rounded-lg border border-[var(--gj-border)] bg-[var(--gj-panel)] py-1 shadow-lg"
      >
        <slot :close="close" />
      </div>
    </Transition>
  </div>
</template>
