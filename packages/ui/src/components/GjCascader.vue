<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

export interface CascaderOption {
  children?: CascaderOption[]
  isLeaf?: boolean
  label: string
  value: string
}

const props = withDefaults(defineProps<{
  disabled?: boolean
  modelValue: string[]
  options: CascaderOption[]
  placeholder?: string
}>(), {
  disabled: false,
  placeholder: '请选择',
})

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
}>()

const open = ref(false)
const triggerRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const panelStyle = ref<Record<string, string>>({})

// Track the selected path while navigating (before final selection)
const activePath = ref<string[]>([...props.modelValue])

// Compute columns: the root options + one column per active path level
const columns = computed(() => {
  const result: { level: number, options: CascaderOption[] }[] = [
    { level: 0, options: props.options },
  ]

  let currentOptions = props.options
  for (let i = 0; i < activePath.value.length; i++) {
    const activeValue = activePath.value[i]!
    const found = currentOptions.find(o => o.value === activeValue)
    if (found?.children && found.children.length > 0) {
      result.push({ level: i + 1, options: found.children })
      currentOptions = found.children
    }
    else {
      break
    }
  }

  return result
})

// Display label: join selected labels with " / "
const displayLabel = computed(() => {
  if (props.modelValue.length === 0)
    return ''

  const labels: string[] = []
  let currentOptions = props.options
  for (const val of props.modelValue) {
    const found = currentOptions.find(o => o.value === val)
    if (!found)
      break
    labels.push(found.label)
    currentOptions = found.children ?? []
  }

  return labels.join(' / ')
})

function togglePanel() {
  if (props.disabled)
    return
  if (open.value) {
    open.value = false
  }
  else {
    activePath.value = [...props.modelValue]
    open.value = true
  }
}

function updatePanelPosition() {
  if (!triggerRef.value)
    return

  const rect = triggerRef.value.getBoundingClientRect()
  panelStyle.value = {
    top: `${rect.bottom + 4 + window.scrollY}px`,
    left: `${rect.left + window.scrollX}px`,
  }
}

function selectOption(level: number, option: CascaderOption) {
  // Update active path up to this level
  const newPath = activePath.value.slice(0, level)
  newPath.push(option.value)
  activePath.value = newPath

  // If leaf (no children or isLeaf), emit and close
  const hasChildren = option.children && option.children.length > 0
  if (!hasChildren || option.isLeaf) {
    emit('update:modelValue', [...newPath])
    open.value = false
  }
}

function handleClickOutside(event: MouseEvent) {
  if (!open.value)
    return
  const target = event.target as Node
  if (triggerRef.value?.contains(target) || panelRef.value?.contains(target))
    return
  open.value = false
}

watch(open, async (val) => {
  if (val) {
    await nextTick()
    updatePanelPosition()
  }
})

onMounted(() => {
  document.addEventListener('click', handleClickOutside, true)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside, true)
})
</script>

<template>
  <div class="relative inline-block">
    <!-- Trigger -->
    <button
      ref="triggerRef"
      type="button"
      class="flex w-full items-center justify-between rounded-[var(--gj-radius-md)] border bg-[var(--gj-elevated)] px-3 py-2 text-left text-sm transition-all"
      :class="[
        open
          ? 'border-[var(--gj-primary)] shadow-[0_0_0_3px_var(--gj-primary-lighter)]'
          : 'border-transparent',
        disabled ? 'cursor-not-allowed opacity-50' : '',
      ]"
      :disabled="disabled"
      @click="togglePanel"
    >
      <span
        class="truncate"
        :class="displayLabel ? 'text-[var(--gj-text)]' : 'text-[var(--gj-muted)]'"
      >
        {{ displayLabel || placeholder }}
      </span>
      <i
        class="fa-solid fa-chevron-down ml-2 shrink-0 text-[9px] text-[var(--gj-muted)] transition-transform duration-150"
        :class="open ? 'rotate-180' : ''"
      />
    </button>

    <!-- Panel -->
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="open"
          ref="panelRef"
          class="absolute z-50 flex rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-panel)] shadow-[var(--gj-shadow-md)]"
          :style="panelStyle"
        >
          <div
            v-for="col in columns"
            :key="col.level"
            class="max-h-[280px] w-[180px] overflow-y-auto py-1"
            :class="col.level > 0 ? 'border-l border-[var(--gj-border)]' : ''"
          >
            <button
              v-for="opt in col.options"
              :key="opt.value"
              type="button"
              class="flex w-full items-center justify-between px-3 py-1.5 text-left text-sm transition-colors"
              :class="[
                activePath[col.level] === opt.value
                  ? 'bg-[var(--gj-primary-lighter)] font-medium text-[var(--gj-primary)]'
                  : 'text-[var(--gj-text)] hover:bg-[var(--gj-hover)]',
              ]"
              @click="selectOption(col.level, opt)"
            >
              <span class="truncate">{{ opt.label }}</span>
              <i
                v-if="opt.children && opt.children.length > 0 && !opt.isLeaf"
                class="fa-solid fa-chevron-right ml-2 shrink-0 text-[9px] text-[var(--gj-muted)]"
              />
            </button>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
