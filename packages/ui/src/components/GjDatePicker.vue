<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = withDefaults(defineProps<{
  modelValue?: string
  placeholder?: string
  disabled?: boolean
  clearable?: boolean
}>(), {
  modelValue: undefined,
  placeholder: '选择日期',
  disabled: false,
  clearable: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string | undefined]
}>()

const open = ref(false)
const rootRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLElement | null>(null)
const panelPos = ref({ top: '0px', left: '0px' })

const viewYear = ref(new Date().getFullYear())
const viewMonth = ref(new Date().getMonth())

const today = new Date()
const todayStr = formatDate(today.getFullYear(), today.getMonth(), today.getDate())

watch(() => props.modelValue, (val) => {
  if (val) {
    const parts = val.split('-')
    const y = Number(parts[0])
    const m = Number(parts[1]) - 1
    if (!Number.isNaN(y) && !Number.isNaN(m)) {
      viewYear.value = y
      viewMonth.value = m
    }
  }
}, { immediate: true })

const weekdays = ['日', '月', '火', '水', '木', '金', '土']

interface DayCell {
  date: number
  month: number
  year: number
  isCurrentMonth: boolean
  dateStr: string
}

const days = computed<DayCell[]>(() => {
  const y = viewYear.value
  const m = viewMonth.value
  const firstDay = new Date(y, m, 1).getDay()
  const daysInMonth = new Date(y, m + 1, 0).getDate()
  const daysInPrevMonth = new Date(y, m, 0).getDate()

  const cells: DayCell[] = []

  for (let i = firstDay - 1; i >= 0; i--) {
    const d = daysInPrevMonth - i
    const prevMonth = m === 0 ? 11 : m - 1
    const prevYear = m === 0 ? y - 1 : y
    cells.push({
      date: d,
      month: prevMonth,
      year: prevYear,
      isCurrentMonth: false,
      dateStr: formatDate(prevYear, prevMonth, d),
    })
  }

  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({
      date: d,
      month: m,
      year: y,
      isCurrentMonth: true,
      dateStr: formatDate(y, m, d),
    })
  }

  const remaining = 42 - cells.length
  for (let d = 1; d <= remaining; d++) {
    const nextMonth = m === 11 ? 0 : m + 1
    const nextYear = m === 11 ? y + 1 : y
    cells.push({
      date: d,
      month: nextMonth,
      year: nextYear,
      isCurrentMonth: false,
      dateStr: formatDate(nextYear, nextMonth, d),
    })
  }

  return cells
})

const headerLabel = computed(() => {
  return `${viewYear.value}年${viewMonth.value + 1}月`
})

const displayValue = computed(() => {
  return props.modelValue ?? ''
})

function formatDate(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

function updatePanelPosition() {
  if (!triggerRef.value)
    return
  const rect = triggerRef.value.getBoundingClientRect()
  panelPos.value = {
    top: `${rect.bottom + 4}px`,
    left: `${rect.left}px`,
  }
}

function prevMonth() {
  if (viewMonth.value === 0) {
    viewMonth.value = 11
    viewYear.value--
  }
  else {
    viewMonth.value--
  }
}

function nextMonth() {
  if (viewMonth.value === 11) {
    viewMonth.value = 0
    viewYear.value++
  }
  else {
    viewMonth.value++
  }
}

function selectDay(cell: DayCell) {
  emit('update:modelValue', cell.dateStr)
  open.value = false
}

function goToday() {
  const now = new Date()
  viewYear.value = now.getFullYear()
  viewMonth.value = now.getMonth()
  emit('update:modelValue', todayStr)
  open.value = false
}

function clearValue(e: Event) {
  e.stopPropagation()
  emit('update:modelValue', undefined)
}

function toggle() {
  if (props.disabled)
    return
  open.value = !open.value
  if (open.value) {
    nextTick(() => updatePanelPosition())
  }
}

function handleClickOutside(event: MouseEvent) {
  const target = event.target as Node
  if (rootRef.value?.contains(target))
    return
  // Also check if click is inside the teleported panel
  const panel = document.querySelector('.gj-datepicker-panel')
  if (panel?.contains(target))
    return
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
  <div ref="rootRef" class="gj-datepicker relative inline-block" :class="open ? 'z-40' : ''">
    <!-- Trigger -->
    <button
      ref="triggerRef"
      type="button"
      class="gj-datepicker-trigger flex w-full items-center justify-between text-left text-sm transition-all"
      :class="[
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
      ]"
      :disabled="disabled"
      @click="toggle"
    >
      <span
        class="truncate"
        :class="displayValue ? 'text-[var(--gj-text)]' : 'text-[var(--gj-muted)]'"
      >
        {{ displayValue || placeholder }}
      </span>
      <span class="ml-2 flex shrink-0 items-center gap-1.5">
        <button
          v-if="clearable && modelValue"
          type="button"
          class="flex h-4 w-4 items-center justify-center rounded-full text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-hover)] hover:text-[var(--gj-text)]"
          @click="clearValue"
        >
          <i class="fa-solid fa-xmark text-[10px]" />
        </button>
        <i class="fa-regular fa-calendar text-xs text-[var(--gj-muted)]" />
      </span>
    </button>

    <!-- Calendar Panel -->
    <Teleport to="body">
      <Transition name="gj-datepicker">
        <div
          v-if="open"
          class="gj-datepicker-panel fixed z-50"
          :style="{ top: panelPos.top, left: panelPos.left }"
        >
          <!-- Header -->
          <div class="mb-2 flex items-center justify-between">
            <button
              type="button"
              class="flex h-7 w-7 items-center justify-center rounded-[var(--gj-radius-sm)] text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-hover)] hover:text-[var(--gj-text)]"
              @click="prevMonth"
            >
              <i class="fa-solid fa-chevron-left text-xs" />
            </button>
            <span class="text-sm font-medium text-[var(--gj-text)]">{{ headerLabel }}</span>
            <button
              type="button"
              class="flex h-7 w-7 items-center justify-center rounded-[var(--gj-radius-sm)] text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-hover)] hover:text-[var(--gj-text)]"
              @click="nextMonth"
            >
              <i class="fa-solid fa-chevron-right text-xs" />
            </button>
          </div>

          <!-- Weekday Headers -->
          <div class="mb-1 grid grid-cols-7 text-center">
            <span
              v-for="wd in weekdays"
              :key="wd"
              class="py-1 text-xs text-[var(--gj-muted)]"
            >
              {{ wd }}
            </span>
          </div>

          <!-- Day Grid -->
          <div class="grid grid-cols-7">
            <button
              v-for="(cell, idx) in days"
              :key="idx"
              type="button"
              class="gj-datepicker-day relative flex h-8 w-8 items-center justify-center text-sm transition-colors"
              :class="[
                cell.isCurrentMonth ? '' : 'opacity-30',
                cell.dateStr === modelValue
                  ? 'rounded-[var(--gj-radius-full)] bg-[var(--gj-primary)] font-semibold text-white'
                  : 'rounded-[var(--gj-radius-full)] hover:bg-[var(--gj-hover)]',
                cell.dateStr !== modelValue && cell.isCurrentMonth ? 'text-[var(--gj-text)]' : '',
              ]"
              @click="selectDay(cell)"
            >
              {{ cell.date }}
              <!-- Today dot -->
              <span
                v-if="cell.dateStr === todayStr && cell.dateStr !== modelValue"
                class="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[var(--gj-primary)]"
              />
            </button>
          </div>

          <!-- Today Button -->
          <div class="mt-2 flex justify-center border-t border-[var(--gj-border)] pt-2">
            <button
              type="button"
              class="rounded-[var(--gj-radius-sm)] px-3 py-1 text-xs text-[var(--gj-primary)] transition-colors hover:bg-[var(--gj-primary-lighter)]"
              @click="goToday"
            >
              Today
            </button>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.gj-datepicker-trigger {
  background: var(--gj-elevated);
  border: none;
  border-radius: var(--gj-radius-md);
  padding: 8px 12px;
}

.gj-datepicker-trigger:focus {
  outline: none;
  box-shadow: 0 0 0 3px var(--gj-primary-lighter);
}

.gj-datepicker-panel {
  background: var(--gj-panel);
  box-shadow: var(--gj-shadow-md);
  border-radius: var(--gj-radius-md);
  padding: 12px;
  width: 280px;
}

.gj-datepicker-enter-active {
  transition: opacity 150ms ease-out, transform 150ms ease-out;
}
.gj-datepicker-leave-active {
  transition: opacity 100ms ease-in, transform 100ms ease-in;
}
.gj-datepicker-enter-from {
  opacity: 0;
  transform: translateY(-4px);
}
.gj-datepicker-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
