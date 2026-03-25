<script setup lang="ts">
import type { GjCheckboxGroupContext } from './GjCheckboxGroup.vue'

import { computed, inject } from 'vue'

const props = withDefaults(defineProps<{
  disabled?: boolean
  indeterminate?: boolean
  label?: string
  modelValue?: boolean
  value?: string
}>(), {
  disabled: false,
  indeterminate: false,
  label: undefined,
  modelValue: undefined,
  value: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const group = inject<GjCheckboxGroupContext | null>('GjCheckboxGroup', null)

const isChecked = computed(() => {
  if (group && props.value !== undefined) {
    return group.modelValue.value.includes(props.value)
  }
  return props.modelValue ?? false
})

function toggle() {
  if (props.disabled) {
    return
  }

  if (group && props.value !== undefined) {
    group.toggle(props.value)
    return
  }

  emit('update:modelValue', !isChecked.value)
}
</script>

<template>
  <label
    class="gj-checkbox-wrapper"
    :class="{ 'gj-checkbox-disabled': disabled }"
  >
    <span class="gj-checkbox-input-wrap">
      <input
        type="checkbox"
        class="gj-checkbox-native"
        :checked="isChecked"
        :disabled="disabled"
        @change="toggle"
      >
      <span
        class="gj-checkbox-box"
        :class="{
          'gj-checkbox-checked': isChecked && !indeterminate,
          'gj-checkbox-indeterminate': indeterminate,
        }"
      >
        <span v-if="isChecked && !indeterminate" class="gj-checkbox-check" />
        <span v-else-if="indeterminate" class="gj-checkbox-dash" />
      </span>
    </span>
    <span v-if="label || $slots.default" class="gj-checkbox-label">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>

<style scoped>
.gj-checkbox-wrapper {
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  user-select: none;
}

.gj-checkbox-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.gj-checkbox-input-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.gj-checkbox-native {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  opacity: 0;
  cursor: inherit;
  z-index: 1;
}

.gj-checkbox-box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border: 2px solid var(--gj-border);
  border-radius: 4px;
  background: transparent;
  transition: all 150ms ease;
  position: relative;
}

@media (hover: hover) {
  .gj-checkbox-wrapper:not(.gj-checkbox-disabled):hover .gj-checkbox-box {
    border-color: var(--gj-primary-light);
  }

  .gj-checkbox-wrapper:not(.gj-checkbox-disabled):hover .gj-checkbox-checked {
    background: var(--gj-primary-dark);
    border-color: var(--gj-primary-dark);
  }

  .gj-checkbox-wrapper:not(.gj-checkbox-disabled):hover .gj-checkbox-indeterminate {
    background: var(--gj-primary-dark);
    border-color: var(--gj-primary-dark);
  }
}

.gj-checkbox-native:focus-visible + .gj-checkbox-box {
  box-shadow: 0 0 0 3px var(--gj-primary-lighter);
}

.gj-checkbox-checked {
  background: var(--gj-primary);
  border-color: var(--gj-primary);
}

.gj-checkbox-indeterminate {
  background: var(--gj-primary);
  border-color: var(--gj-primary);
}

.gj-checkbox-check {
  display: block;
  width: 8px;
  height: 5px;
  border-left: 2px solid #fff;
  border-bottom: 2px solid #fff;
  transform: rotate(-45deg) scale(1);
  transform-origin: center;
  animation: gj-checkbox-pop 100ms ease-out;
  margin-top: -1px;
}

.gj-checkbox-dash {
  display: block;
  width: 8px;
  height: 0;
  border-top: 2px solid #fff;
  animation: gj-checkbox-pop 100ms ease-out;
}

@keyframes gj-checkbox-pop {
  from {
    transform: scale(0);
  }
  to {
    transform: scale(1);
  }
}

.gj-checkbox-label {
  font-size: 14px;
  margin-left: 8px;
  color: var(--gj-text);
  line-height: 1.4;
}
</style>
