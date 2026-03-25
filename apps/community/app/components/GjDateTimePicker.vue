<script setup lang="ts">
const props = withDefaults(defineProps<{
  clearable?: boolean
  modelValue: string
  placeholder?: string
}>(), {
  clearable: true,
  placeholder: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const { t } = useCommunityI18n()

const open = ref(false)

const selectedYear = ref(0)
const selectedMonth = ref(0) // 0-indexed
const selectedDay = ref(0)

const now = new Date()

const MONTHS = computed(() => t('datePicker.months').split(','))
const WEEKDAYS = computed(() => t('datePicker.weekdays').split(','))

function initFromValue() {
  if (props.modelValue) {
    const d = new Date(props.modelValue)
    if (!Number.isNaN(d.getTime())) {
      selectedYear.value = d.getFullYear()
      selectedMonth.value = d.getMonth()
      selectedDay.value = d.getDate()
      return
    }
  }
  const n = new Date()
  selectedYear.value = n.getFullYear()
  selectedMonth.value = n.getMonth()
  selectedDay.value = n.getDate()
}

const displayText = computed(() => {
  if (!props.modelValue) {
    return ''
  }
  const d = new Date(props.modelValue)
  if (Number.isNaN(d.getTime())) {
    return ''
  }
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
})

// Calendar grid
const daysInMonth = computed(() => new Date(selectedYear.value, selectedMonth.value + 1, 0).getDate())
const firstDayOfWeek = computed(() => new Date(selectedYear.value, selectedMonth.value, 1).getDay())

const calendarDays = computed(() => {
  const days: Array<{ day: number, inMonth: boolean }> = []
  const prevMonthDays = new Date(selectedYear.value, selectedMonth.value, 0).getDate()
  for (let i = firstDayOfWeek.value - 1; i >= 0; i--) {
    days.push({ day: prevMonthDays - i, inMonth: false })
  }
  for (let d = 1; d <= daysInMonth.value; d++) {
    days.push({ day: d, inMonth: true })
  }
  const remaining = 42 - days.length
  for (let d = 1; d <= remaining; d++) {
    days.push({ day: d, inMonth: false })
  }
  return days
})

function isToday(day: number) {
  return selectedYear.value === now.getFullYear()
    && selectedMonth.value === now.getMonth()
    && day === now.getDate()
}

const isSelected = (day: number) => day === selectedDay.value

function prevMonth() {
  if (selectedMonth.value === 0) {
    selectedMonth.value = 11
    selectedYear.value--
  }
  else {
    selectedMonth.value--
  }
}

function nextMonth() {
  if (selectedMonth.value === 11) {
    selectedMonth.value = 0
    selectedYear.value++
  }
  else {
    selectedMonth.value++
  }
}

function selectDay(day: number) {
  selectedDay.value = day
}

function confirmSelection() {
  const pad = (n: number) => String(n).padStart(2, '0')
  const val = `${selectedYear.value}-${pad(selectedMonth.value + 1)}-${pad(selectedDay.value)}`
  emit('update:modelValue', val)
  open.value = false
}

function clearValue() {
  emit('update:modelValue', '')
  open.value = false
}

function openPicker() {
  initFromValue()
  open.value = true
}
</script>

<template>
  <div class="relative">
    <!-- Trigger -->
    <button
      type="button"
      class="flex w-full items-center gap-2 rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] bg-[var(--gj-panel)] px-3 py-1.5 text-left text-sm outline-none transition-colors hover:border-[var(--gj-primary)] focus:border-[var(--gj-primary)]"
      @click="openPicker"
    >
      <i class="fa-regular fa-calendar text-[var(--gj-muted)]" />
      <span class="flex-1 truncate" :class="displayText ? 'text-[var(--gj-text)]' : 'text-[var(--gj-muted)]'">
        {{ displayText || placeholder || t('datePicker.placeholder') }}
      </span>
      <span
        v-if="clearable && displayText"
        role="button"
        tabindex="-1"
        class="ml-auto shrink-0 text-[var(--gj-muted)] hover:text-[var(--gj-text)]"
        @click.stop="clearValue"
      >
        <i class="fa-solid fa-xmark text-xs" />
      </span>
    </button>

    <!-- Popup -->
    <Teleport to="body">
      <Transition name="gj-picker-fade">
        <div v-if="open" class="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
          <!-- Backdrop -->
          <div class="fixed inset-0 bg-[var(--gj-mask)]" @click="open = false" />
          <!-- Panel -->
          <div class="relative w-full max-w-[340px] overflow-hidden rounded-t-[var(--gj-radius-lg)] bg-[var(--gj-panel)] shadow-[var(--gj-shadow-lg)] sm:rounded-[var(--gj-radius-lg)]">
            <!-- Calendar Header -->
            <div class="flex items-center justify-between border-b border-[var(--gj-divider)] px-4 py-3">
              <button type="button" class="rounded p-1.5 text-[var(--gj-muted)] hover:bg-[var(--gj-hover)] hover:text-[var(--gj-text)]" @click="prevMonth">
                <i class="fa-solid fa-chevron-left text-xs" />
              </button>
              <span class="text-sm font-semibold text-[var(--gj-text)]">{{ t('datePicker.yearMonth', { year: selectedYear, month: MONTHS[selectedMonth]! }) }}</span>
              <button type="button" class="rounded p-1.5 text-[var(--gj-muted)] hover:bg-[var(--gj-hover)] hover:text-[var(--gj-text)]" @click="nextMonth">
                <i class="fa-solid fa-chevron-right text-xs" />
              </button>
            </div>

            <!-- Weekday Header -->
            <div class="grid grid-cols-7 border-b border-[var(--gj-divider)] px-2 py-1.5">
              <span v-for="wd in WEEKDAYS" :key="wd" class="text-center text-xs text-[var(--gj-muted)]">{{ wd }}</span>
            </div>

            <!-- Calendar Grid -->
            <div class="grid grid-cols-7 gap-0.5 px-2 py-2">
              <button
                v-for="(cell, idx) in calendarDays"
                :key="idx"
                type="button"
                class="flex h-9 w-full items-center justify-center rounded-[var(--gj-radius-sm)] text-sm transition-colors"
                :class="[
                  !cell.inMonth ? 'text-[var(--gj-muted)]/30 pointer-events-none' : '',
                  cell.inMonth && isSelected(cell.day) ? 'bg-[var(--gj-primary)] text-white font-semibold' : '',
                  cell.inMonth && !isSelected(cell.day) && isToday(cell.day) ? 'text-[var(--gj-primary)] font-semibold' : '',
                  cell.inMonth && !isSelected(cell.day) && !isToday(cell.day) ? 'text-[var(--gj-text)] hover:bg-[var(--gj-hover)]' : '',
                ]"
                :disabled="!cell.inMonth"
                @click="cell.inMonth && selectDay(cell.day)"
              >
                {{ cell.day }}
              </button>
            </div>

            <!-- Footer -->
            <div class="flex items-center justify-between border-t border-[var(--gj-divider)] px-4 py-3">
              <button
                v-if="clearable"
                type="button"
                class="text-sm text-[var(--gj-muted)] hover:text-[var(--gj-text)]"
                @click="clearValue"
              >
                {{ t('datePicker.clear') }}
              </button>
              <span v-else />
              <div class="flex gap-2">
                <button
                  type="button"
                  class="rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-4 py-1.5 text-sm text-[var(--gj-text)] hover:bg-[var(--gj-hover)]"
                  @click="open = false"
                >
                  {{ t('common.cancel') }}
                </button>
                <button
                  type="button"
                  class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-4 py-1.5 text-sm font-medium text-white"
                  @click="confirmSelection"
                >
                  {{ t('datePicker.ok') }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.gj-picker-fade-enter-active,
.gj-picker-fade-leave-active {
  transition: opacity 0.15s ease;
}

.gj-picker-fade-enter-from,
.gj-picker-fade-leave-to {
  opacity: 0;
}
</style>
