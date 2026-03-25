<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'

const props = withDefaults(defineProps<{
  modelValue: boolean
  title?: string
  width?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  closable?: boolean
  maskClosable?: boolean
  fullscreen?: boolean
}>(), {
  closable: true,
  maskClosable: true,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const SIZE_MAP: Record<string, string> = {
  sm: '440px',
  md: '480px',
  lg: '640px',
  xl: '800px',
}

function close() {
  emit('update:modelValue', false)
}

function onMaskClick() {
  if (props.maskClosable) {
    close()
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.closable) {
    close()
  }
}

function panelMaxWidth() {
  if (props.fullscreen)
    return undefined
  if (props.size)
    return SIZE_MAP[props.size]
  return props.width ?? '28rem'
}

watch(() => props.modelValue, (open) => {
  if (open) {
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeydown)
  }
  else {
    document.body.style.overflow = ''
    document.removeEventListener('keydown', onKeydown)
  }
})

onBeforeUnmount(() => {
  document.body.style.overflow = ''
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="gj-dialog">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
        @click.self="onMaskClick"
      >
        <div
          class="relative mx-4 w-full bg-[var(--gj-panel)] p-6"
          :class="[
            fullscreen
              ? 'h-full max-h-full max-w-full rounded-none'
              : 'rounded-[var(--gj-radius-lg)] shadow-[var(--gj-shadow-float)]',
          ]"
          :style="fullscreen ? undefined : { maxWidth: panelMaxWidth() }"
          @click.stop
        >
          <!-- Header -->
          <div v-if="$slots.header || title || closable" class="mb-4 flex items-start justify-between">
            <div class="min-w-0 flex-1">
              <slot name="header">
                <h3 v-if="title" class="text-base font-bold text-[var(--gj-text)]">
                  {{ title }}
                </h3>
              </slot>
            </div>
            <button
              v-if="closable"
              type="button"
              class="ml-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--gj-radius-sm)] text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-hover)] hover:text-[var(--gj-text)]"
              @click="close"
            >
              <i class="fa-solid fa-xmark text-sm" />
            </button>
          </div>

          <!-- Body -->
          <slot />

          <!-- Footer -->
          <div v-if="$slots.footer" class="mt-4 flex justify-end gap-2">
            <slot name="footer" :close="close" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.gj-dialog-enter-active {
  transition: opacity 200ms ease-out;
}
.gj-dialog-enter-active > div {
  transition: opacity 200ms ease-out, transform 200ms ease-out;
}
.gj-dialog-leave-active {
  transition: opacity 150ms ease-in;
}
.gj-dialog-leave-active > div {
  transition: opacity 150ms ease-in, transform 150ms ease-in;
}
.gj-dialog-enter-from {
  opacity: 0;
}
.gj-dialog-enter-from > div {
  opacity: 0;
  transform: scale(0.95);
}
.gj-dialog-leave-to {
  opacity: 0;
}
.gj-dialog-leave-to > div {
  opacity: 0;
  transform: scale(0.95);
}
</style>
