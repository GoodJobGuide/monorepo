<script setup lang="ts">
const props = defineProps<{
  message?: string
  icon?: string
  actionText?: string
}>()

const emit = defineEmits<{
  action: []
}>()
</script>

<template>
  <div class="flex flex-col items-center py-12">
    <i v-if="props.icon" :class="props.icon" class="mb-3 text-5xl text-[var(--gj-muted)] opacity-40" />
    <p class="text-sm text-[var(--gj-muted)]">
      <slot>{{ props.message ?? '暂无数据' }}</slot>
    </p>
    <button
      v-if="props.actionText"
      type="button"
      class="mt-3 rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-4 py-2 text-sm text-[var(--gj-text)] transition-colors hover:bg-[var(--gj-hover)]"
      @click="emit('action')"
    >
      {{ props.actionText }}
    </button>
    <div v-if="$slots.action" class="mt-3">
      <slot name="action" />
    </div>
  </div>
</template>
