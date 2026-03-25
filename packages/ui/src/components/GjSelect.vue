<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

export interface GjSelectOption {
  disabled?: boolean
  label: string
  value: string
}

const props = withDefaults(defineProps<{
  dropUp?: boolean
  label?: string
  modelValue: string
  options: GjSelectOption[]
  placeholder?: string
  size?: 'md' | 'sm'
  variant?: 'form' | 'pill'
}>(), {
  dropUp: false,
  label: undefined,
  placeholder: '请选择',
  size: 'md',
  variant: 'form',
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const open = ref(false)
const rootRef = ref<HTMLElement | null>(null)
const shouldDropUp = ref(false)

const selectedLabel = computed(() => {
  const found = props.options.find(o => o.value === props.modelValue)
  return found?.label ?? props.placeholder
})

function checkDropDirection() {
  if (props.dropUp) {
    shouldDropUp.value = true
    return
  }
  if (!rootRef.value)
    return
  const rect = rootRef.value.getBoundingClientRect()
  const spaceBelow = window.innerHeight - rect.bottom
  shouldDropUp.value = spaceBelow < 260
}

function toggle() {
  if (!open.value) {
    checkDropDirection()
  }
  open.value = !open.value
}

function select(value: string) {
  emit('update:modelValue', value)
  open.value = false
}

function handleClickOutside(event: MouseEvent) {
  const target = event.target as Node
  if (rootRef.value?.contains(target)) {
    return
  }
  open.value = false
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside, true)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside, true)
})
</script>

<template>
  <div
    ref="rootRef"
    class="relative"
    :class="[variant === 'form' ? 'block' : 'inline-block', open ? 'z-40' : '']"
  >
    <!-- Pill trigger -->
    <button
      v-if="variant === 'pill'"
      type="button"
      class="flex items-center gap-1.5 rounded-full transition-colors"
      :class="[
        size === 'sm'
          ? 'px-2.5 py-1 text-xs'
          : 'px-3 py-1.5 text-sm',
        open
          ? 'bg-[var(--gj-chip)] text-[var(--gj-text)]'
          : 'text-[var(--gj-muted)] hover:bg-[var(--gj-hover)] hover:text-[var(--gj-text)]',
      ]"
      @click="toggle"
    >
      <span class="font-medium">{{ selectedLabel }}</span>
      <i
        class="fa-solid fa-chevron-down text-[9px] transition-transform duration-150"
        :class="open ? 'rotate-180' : ''"
      />
    </button>

    <!-- Form trigger -->
    <button
      v-else
      type="button"
      class="flex w-full items-center justify-between rounded-[var(--gj-radius-md)] border bg-[var(--gj-elevated)] text-left transition-all"
      :class="[
        size === 'sm'
          ? 'px-3 py-1.5 text-xs'
          : 'px-3 py-2 text-sm',
        open
          ? 'border-transparent shadow-[0_0_0_2px_var(--gj-primary)]'
          : 'border-transparent',
      ]"
      @click="toggle"
    >
      <span class="flex min-w-0 items-center gap-2">
        <span v-if="label" class="shrink-0 text-[var(--gj-muted)]">{{ label }}</span>
        <span class="truncate text-[var(--gj-text)]">{{ selectedLabel }}</span>
      </span>
      <i
        class="fa-solid fa-chevron-down ml-2 shrink-0 text-[9px] text-[var(--gj-muted)] transition-transform duration-150"
        :class="open ? 'rotate-180' : ''"
      />
    </button>

    <!-- Dropdown -->
    <Transition name="fade">
      <div
        v-if="open"
        class="absolute left-0 z-30 max-h-[240px] overflow-y-auto rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-panel)] py-1 shadow-[var(--gj-shadow-md)]"
        :class="[
          variant === 'form' ? 'right-0' : 'min-w-[140px]',
          shouldDropUp ? 'bottom-full mb-1' : 'top-full mt-1',
        ]"
      >
        <button
          v-for="opt in options"
          :key="opt.value"
          type="button"
          class="flex w-full items-center gap-2 whitespace-nowrap px-3 py-1.5 text-left transition-colors hover:bg-[var(--gj-hover)]"
          :class="[
            size === 'sm' ? 'text-xs' : 'text-sm',
            opt.value === modelValue
              ? 'bg-[var(--gj-primary-lighter)] font-semibold text-[var(--gj-primary)]'
              : 'text-[var(--gj-text)]',
            opt.disabled ? 'pointer-events-none opacity-40' : '',
          ]"
          :disabled="opt.disabled"
          @click="select(opt.value)"
        >
          <i
            class="fa-solid fa-check text-[10px]"
            :class="opt.value === modelValue ? 'visible' : 'invisible'"
          />
          {{ opt.label }}
        </button>
      </div>
    </Transition>
  </div>
</template>
