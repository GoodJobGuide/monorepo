<script setup lang="ts">
import type { Ref } from 'vue'
import { computed, provide, toRef } from 'vue'

export interface GjCheckboxGroupContext {
  modelValue: Ref<string[]>
  toggle: (value: string) => void
}

const props = withDefaults(defineProps<{
  direction?: 'horizontal' | 'vertical'
  modelValue: string[]
}>(), {
  direction: 'vertical',
})

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
}>()

function toggle(value: string) {
  const current = props.modelValue
  const index = current.indexOf(value)
  if (index === -1) {
    emit('update:modelValue', [...current, value])
  }
  else {
    emit('update:modelValue', current.filter(v => v !== value))
  }
}

provide<GjCheckboxGroupContext>('GjCheckboxGroup', {
  modelValue: toRef(props, 'modelValue') as Ref<string[]>,
  toggle,
})

const directionClass = computed(() => {
  return props.direction === 'horizontal'
    ? 'gj-checkbox-group-horizontal'
    : 'gj-checkbox-group-vertical'
})
</script>

<template>
  <div class="gj-checkbox-group" :class="directionClass">
    <slot />
  </div>
</template>

<style scoped>
.gj-checkbox-group {
  display: flex;
}

.gj-checkbox-group-horizontal {
  flex-direction: row;
  gap: 16px;
}

.gj-checkbox-group-vertical {
  flex-direction: column;
  gap: 8px;
}
</style>
