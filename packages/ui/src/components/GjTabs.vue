<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'

const props = withDefaults(defineProps<{
  modelValue: string
  noBorder?: boolean
  size?: 'md' | 'sm'
  tabs: Array<{ label: string, value: string }>
}>(), {
  noBorder: false,
  size: 'md',
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const navRef = ref<HTMLElement | null>(null)
const indicatorStyle = ref<Record<string, string>>({})

function updateIndicator() {
  if (!navRef.value)
    return
  const activeBtn = navRef.value.querySelector<HTMLElement>('[data-active="true"]')
  if (activeBtn) {
    indicatorStyle.value = {
      left: `${activeBtn.offsetLeft}px`,
      width: `${activeBtn.offsetWidth}px`,
    }
  }
}

onMounted(() => {
  nextTick(updateIndicator)
})

watch(() => props.modelValue, () => {
  nextTick(updateIndicator)
})
</script>

<template>
  <nav
    ref="navRef"
    class="relative flex gap-0 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    :class="noBorder ? '' : 'border-b border-[var(--gj-divider)]'"
  >
    <button
      v-for="tab in tabs"
      :key="tab.value"
      type="button"
      :data-active="modelValue === tab.value"
      class="relative shrink-0 whitespace-nowrap transition-colors outline-none focus-visible:rounded-t focus-visible:ring-2 focus-visible:ring-[var(--gj-primary)] focus-visible:ring-offset-1"
      :class="[
        size === 'sm' ? 'px-3 py-2 text-[12px]' : 'px-4 py-2.5 text-[13px]',
        modelValue === tab.value
          ? 'font-semibold text-[var(--gj-primary)]'
          : 'font-medium text-[var(--gj-muted)] hover:text-[var(--gj-text)]',
      ]"
      @click="emit('update:modelValue', tab.value)"
    >
      {{ tab.label }}
    </button>
    <!-- Animated underline indicator -->
    <span
      class="absolute bottom-0 h-0.5 rounded-full bg-[var(--gj-primary)] transition-[left,width] duration-200 ease-out"
      :style="indicatorStyle"
    />
  </nav>
</template>
