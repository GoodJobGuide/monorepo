<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  alt?: string
  color?: string
  fallbackSeed?: string
  size?: 'lg' | 'md' | 'sm' | 'xl'
  src?: string | null
}>(), {
  alt: '',
  color: undefined,
  fallbackSeed: 'user',
  size: 'md',
  src: null,
})

const sizeClass = computed(() => ({
  sm: 'h-5 w-5',
  md: 'h-7 w-7',
  lg: 'h-10 w-10',
  xl: 'h-14 w-14',
}[props.size]))

const fallbackUrl = computed(() =>
  `https://api.dicebear.com/7.x/thumbs/svg?seed=${encodeURIComponent(props.fallbackSeed)}`,
)

const resolvedSrc = computed(() => props.src || fallbackUrl.value)
</script>

<template>
  <span
    v-if="color && !src"
    class="inline-flex shrink-0 items-center justify-center rounded-full"
    :class="sizeClass"
    :style="{ backgroundColor: color }"
  >
    <slot name="fallback" />
  </span>
  <img
    v-else
    :src="resolvedSrc"
    :alt="alt"
    class="shrink-0 rounded-full bg-[var(--gj-chip)] object-cover"
    :class="sizeClass"
  >
</template>
