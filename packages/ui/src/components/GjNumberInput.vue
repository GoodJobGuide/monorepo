<script setup lang="ts">
import { computed, ref } from 'vue'

const props = withDefaults(defineProps<{
  disabled?: boolean
  max?: number
  min?: number
  modelValue: number
  placeholder?: string
  size?: 'md' | 'sm'
  step?: number
}>(), {
  disabled: false,
  max: undefined,
  min: undefined,
  placeholder: '',
  size: 'md',
  step: 1,
})

const emit = defineEmits<{
  'update:modelValue': [value: number]
}>()

const focused = ref(false)
let longPressTimer: ReturnType<typeof setInterval> | null = null

const isAtMin = computed(() => props.min !== undefined && props.modelValue <= props.min)
const isAtMax = computed(() => props.max !== undefined && props.modelValue >= props.max)

function clamp(value: number): number {
  let v = value
  if (props.min !== undefined && v < props.min)
    v = props.min
  if (props.max !== undefined && v > props.max)
    v = props.max
  return v
}

function increment() {
  if (props.disabled || isAtMax.value)
    return
  emit('update:modelValue', clamp(props.modelValue + props.step))
}

function decrement() {
  if (props.disabled || isAtMin.value)
    return
  emit('update:modelValue', clamp(props.modelValue - props.step))
}

function onInput(event: Event) {
  const target = event.target as HTMLInputElement
  const raw = target.value.replace(/[^\d.-]/g, '')
  const num = Number(raw)
  if (raw === '' || raw === '-')
    return
  if (!Number.isNaN(num)) {
    emit('update:modelValue', clamp(num))
  }
}

function onBlur() {
  focused.value = false
  emit('update:modelValue', clamp(props.modelValue))
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowUp') {
    event.preventDefault()
    increment()
  }
  else if (event.key === 'ArrowDown') {
    event.preventDefault()
    decrement()
  }
}

function startLongPress(action: () => void) {
  stopLongPress()
  longPressTimer = setInterval(action, 300)
}

function stopLongPress() {
  if (longPressTimer !== null) {
    clearInterval(longPressTimer)
    longPressTimer = null
  }
}
</script>

<template>
  <div
    class="gj-number-input"
    :class="[
      `gj-number-input--${size}`,
      { 'gj-number-input--focused': focused, 'gj-number-input--disabled': disabled },
    ]"
  >
    <button
      type="button"
      class="gj-number-input__btn"
      :disabled="disabled || isAtMin"
      aria-label="Decrease"
      @click="decrement"
      @pointerdown.prevent="startLongPress(decrement)"
      @pointerup="stopLongPress"
      @pointerleave="stopLongPress"
    >
      <i class="fa-solid fa-minus" />
    </button>

    <input
      type="text"
      inputmode="numeric"
      class="gj-number-input__field"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      @input="onInput"
      @focus="focused = true"
      @blur="onBlur"
      @keydown="onKeydown"
    >

    <button
      type="button"
      class="gj-number-input__btn"
      :disabled="disabled || isAtMax"
      aria-label="Increase"
      @click="increment"
      @pointerdown.prevent="startLongPress(increment)"
      @pointerup="stopLongPress"
      @pointerleave="stopLongPress"
    >
      <i class="fa-solid fa-plus" />
    </button>
  </div>
</template>

<style scoped>
.gj-number-input {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--gj-border);
  border-radius: var(--gj-radius-md);
  transition: border-color 150ms ease;
}

.gj-number-input--focused {
  border-color: var(--gj-primary);
}

.gj-number-input--disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.gj-number-input__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: var(--gj-radius-sm);
  background: var(--gj-elevated);
  color: var(--gj-text);
  font-size: 12px;
  cursor: pointer;
  transition: background-color 150ms ease;
  flex-shrink: 0;
  user-select: none;
}

.gj-number-input__btn:hover:not(:disabled) {
  background: var(--gj-hover);
}

.gj-number-input__btn:active:not(:disabled) {
  background: var(--gj-chip);
}

.gj-number-input__btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  color: var(--gj-muted);
}

.gj-number-input__field {
  width: 60px;
  text-align: center;
  border: none;
  background: transparent;
  color: var(--gj-text);
  font-size: 14px;
  outline: none;
  padding: 0 4px;
}

.gj-number-input__field::placeholder {
  color: var(--gj-muted);
}

.gj-number-input__field:disabled {
  cursor: not-allowed;
}

/* Size: sm */
.gj-number-input--sm .gj-number-input__btn {
  width: 28px;
  height: 28px;
  font-size: 10px;
}

.gj-number-input--sm .gj-number-input__field {
  width: 48px;
  font-size: 13px;
}
</style>
