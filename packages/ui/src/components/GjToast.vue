<script setup lang="ts">
import type { ToastVariant } from '../composables/useGjToast'

withDefaults(defineProps<{
  message: string
  variant?: ToastVariant
}>(), {
  variant: 'success',
})

const ICON_MAP: Record<ToastVariant, string> = {
  success: 'fa-solid fa-check',
  error: 'fa-solid fa-xmark',
  warning: 'fa-solid fa-circle-exclamation',
}
</script>

<template>
  <Transition name="gj-toast-slide">
    <div
      v-if="message"
      class="fixed left-1/2 top-6 z-[9999] flex -translate-x-1/2 items-center gap-2 rounded-[var(--gj-radius-md)] px-4 py-2 text-[13px] shadow-[var(--gj-shadow-md)]"
      :class="{
        'bg-[var(--gj-text)] text-[var(--gj-bg)]': variant === 'success' || variant === 'warning',
        'bg-[var(--gj-danger)] text-white': variant === 'error',
      }"
    >
      <i
        :class="ICON_MAP[variant]"
        class="text-sm"
        :style="variant === 'success' ? 'color:var(--gj-primary)' : variant === 'warning' ? 'color:var(--gj-warning)' : ''"
      />
      <span>{{ message }}</span>
    </div>
  </Transition>
</template>

<style scoped>
.gj-toast-slide-enter-active {
  transition: opacity 200ms ease-out, transform 200ms ease-out;
}
.gj-toast-slide-leave-active {
  transition: opacity 150ms ease-in, transform 150ms ease-in;
}
.gj-toast-slide-enter-from {
  opacity: 0;
  transform: translateX(-50%) translateY(-20px);
}
.gj-toast-slide-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-20px);
}
</style>
