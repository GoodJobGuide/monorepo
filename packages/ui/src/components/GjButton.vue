<script setup lang="ts">
withDefaults(defineProps<{
  disabled?: boolean
  loading?: boolean
  size?: 'lg' | 'md' | 'sm'
  variant?: 'danger' | 'ghost' | 'outline' | 'primary'
}>(), {
  disabled: false,
  loading: false,
  size: 'md',
  variant: 'primary',
})
</script>

<template>
  <button
    type="button"
    :disabled="disabled || loading"
    class="inline-flex items-center justify-center gap-2 rounded-[var(--gj-radius-sm)] font-medium transition-all duration-150 ease-linear disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gj-primary)]"
    :class="[
      {
        'bg-[var(--gj-primary)] text-white hover:bg-[var(--gj-primary-dark)] hover:shadow-[var(--gj-shadow-sm)] active:scale-[0.98] active:shadow-none': variant === 'primary' && !loading,
        'bg-[var(--gj-primary)] text-white opacity-70 cursor-wait': variant === 'primary' && loading,
        'border border-[var(--gj-border)] bg-transparent text-[var(--gj-text)] hover:bg-[var(--gj-hover)]': variant === 'outline',
        'bg-[var(--gj-danger)] text-white hover:bg-[#B91C1C] hover:shadow-[var(--gj-shadow-sm)] active:scale-[0.98]': variant === 'danger' && !loading,
        'bg-[var(--gj-danger)] text-white opacity-70 cursor-wait': variant === 'danger' && loading,
        'bg-transparent text-[var(--gj-muted)] hover:bg-[var(--gj-hover)] hover:text-[var(--gj-text)] active:bg-[var(--gj-chip)] active:scale-[0.98]': variant === 'ghost' && !loading,
        'bg-transparent text-[var(--gj-muted)] opacity-70 cursor-wait': variant === 'ghost' && loading,
      },
      {
        'px-3 py-[5px] text-xs': size === 'sm',
        'px-5 py-2 text-[13px]': size === 'md',
        'px-7 py-2.5 text-sm': size === 'lg',
      },
    ]"
  >
    <i v-if="loading" class="fa-solid fa-spinner fa-spin text-sm" />
    <slot />
  </button>
</template>
