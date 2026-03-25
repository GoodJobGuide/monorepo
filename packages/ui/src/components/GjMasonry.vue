<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  columns?: number
  gap?: number
}>(), {
  gap: 16,
})

const masonryStyle = computed(() => ({
  columnGap: `${props.gap}px`,
  ...(props.columns ? { columnCount: props.columns } : {}),
}))
</script>

<template>
  <div class="gj-masonry" :style="masonryStyle">
    <slot />
  </div>
</template>

<style scoped>
.gj-masonry :deep(> *) {
  break-inside: avoid;
  margin-bottom: v-bind('`${gap}px`');
}

@media (max-width: 640px) {
  .gj-masonry:not([style*="column-count"]) { column-count: 1; }
}
@media (min-width: 641px) and (max-width: 1024px) {
  .gj-masonry:not([style*="column-count"]) { column-count: 2; }
}
@media (min-width: 1025px) {
  .gj-masonry:not([style*="column-count"]) { column-count: 3; }
}
</style>
