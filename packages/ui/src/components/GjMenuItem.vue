<script setup lang="ts">
withDefaults(defineProps<{
  danger?: boolean
  icon?: string
}>(), {
  danger: false,
  icon: undefined,
})

const emit = defineEmits<{
  click: []
}>()
</script>

<template>
  <button
    type="button"
    class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[12px] transition-colors hover:bg-[var(--gj-hover)]"
    :class="danger ? 'text-red-400' : 'text-[var(--gj-text)]'"
    @click="emit('click')"
  >
    <i
      v-if="icon"
      :class="icon"
      class="w-3.5 text-center text-[11px]"
      :style="{ color: danger ? undefined : 'var(--gj-muted)' }"
    />
    <slot />
  </button>
</template>
