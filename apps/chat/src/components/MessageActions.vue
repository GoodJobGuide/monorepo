<script setup lang="ts">
import type { ChatMessage } from '../types/index'
import { computed, onMounted, ref } from 'vue'

const props = defineProps<{
  message: ChatMessage
  isSelf: boolean
  isPrivileged: boolean
}>()

const emit = defineEmits<{
  reply: []
  copy: []
  pin: []
  announce: []
  delete: []
}>()

const isMobile = ref(false)
const showSheet = ref(false)

onMounted(() => {
  isMobile.value = window.matchMedia('(pointer: coarse)').matches
})

const canCopy = computed(() => props.message.type === 'text')
const canPin = computed(() => props.isPrivileged)
const canAnnounce = computed(() => props.isPrivileged)
const canDelete = computed(() => props.isSelf || props.isPrivileged)

function handleAction(action: 'reply' | 'copy' | 'pin' | 'announce' | 'delete') {
  showSheet.value = false
  emit(action)
}

// Long press support for mobile
let longPressTimer: ReturnType<typeof setTimeout> | null = null

function onTouchStart() {
  longPressTimer = setTimeout(() => {
    showSheet.value = true
  }, 500)
}

function onTouchEnd() {
  if (longPressTimer !== null) {
    clearTimeout(longPressTimer)
    longPressTimer = null
  }
}

function closeSheet() {
  showSheet.value = false
}

const actions = computed(() => {
  const list: { key: 'reply' | 'copy' | 'pin' | 'announce' | 'delete', label: string, icon: string, danger?: boolean }[] = []
  list.push({ key: 'reply', label: '回复', icon: '↩️' })
  if (canCopy.value)
    list.push({ key: 'copy', label: '复制', icon: '📋' })
  if (canPin.value)
    list.push({ key: 'pin', label: props.message.isPinned ? '取消置顶' : '置顶', icon: '📌' })
  if (canAnnounce.value)
    list.push({ key: 'announce', label: props.message.isAnnouncement ? '取消公告' : '设为公告', icon: '📢' })
  if (canDelete.value)
    list.push({ key: 'delete', label: '删除', icon: '🗑️', danger: true })
  return list
})
</script>

<template>
  <div
    class="actions-wrapper"
    @touchstart.passive="onTouchStart"
    @touchend.passive="onTouchEnd"
    @touchcancel.passive="onTouchEnd"
  >
    <!-- PC: hover toolbar -->
    <div v-if="!isMobile" class="pc-toolbar">
      <button
        v-for="action in actions"
        :key="action.key"
        class="toolbar-btn"
        :class="{ danger: action.danger }"
        :title="action.label"
        @click.stop="handleAction(action.key)"
      >
        {{ action.icon }}
      </button>
    </div>

    <!-- Mobile: bottom sheet -->
    <Teleport to="body">
      <Transition name="sheet">
        <div v-if="showSheet && isMobile" class="sheet-overlay" @click.self="closeSheet">
          <div class="sheet">
            <div class="sheet-handle" />
            <div class="sheet-actions">
              <button
                v-for="action in actions"
                :key="action.key"
                class="sheet-action"
                :class="{ danger: action.danger }"
                @click="handleAction(action.key)"
              >
                <span class="sheet-icon">{{ action.icon }}</span>
                <span class="sheet-label">{{ action.label }}</span>
              </button>
            </div>
            <button class="sheet-cancel" @click="closeSheet">
              取消
            </button>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.actions-wrapper {
  position: absolute;
  top: -4px;
  right: 0;
  z-index: 10;
}

.pc-toolbar {
  display: none;
  align-items: center;
  gap: 2px;
  background: var(--gj-elevated);
  border: 1px solid var(--gj-border);
  border-radius: var(--gj-radius-md);
  padding: 3px 6px;
  box-shadow: var(--gj-shadow-sm);
}

.actions-wrapper:hover .pc-toolbar,
.actions-wrapper:focus-within .pc-toolbar {
  display: flex;
}

.toolbar-btn {
  width: 28px;
  height: 28px;
  border: none;
  background: none;
  cursor: pointer;
  border-radius: var(--gj-radius-sm);
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.1s;
  padding: 0;
}

.toolbar-btn:hover {
  background: var(--gj-hover);
}

.toolbar-btn.danger:hover {
  background: rgba(220, 38, 38, 0.1);
}

/* Sheet overlay */
.sheet-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
}

.sheet {
  width: 100%;
  background: var(--gj-panel);
  border-radius: var(--gj-radius-lg) var(--gj-radius-lg) 0 0;
  padding: var(--gj-space-sm) var(--gj-space-md) calc(var(--gj-space-lg) + env(safe-area-inset-bottom));
}

.sheet-handle {
  width: 36px;
  height: 4px;
  background: var(--gj-border);
  border-radius: 2px;
  margin: 0 auto var(--gj-space-md);
}

.sheet-actions {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--gj-space-sm);
  margin-bottom: var(--gj-space-md);
}

.sheet-action {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: var(--gj-space-sm);
  border: none;
  background: var(--gj-hover);
  border-radius: var(--gj-radius-md);
  cursor: pointer;
  transition: background 0.1s;
}

.sheet-action:hover,
.sheet-action:active {
  background: var(--gj-border);
}

.sheet-action.danger .sheet-label {
  color: var(--gj-danger);
}

.sheet-icon {
  font-size: 22px;
}

.sheet-label {
  font-size: 12px;
  color: var(--gj-text);
}

.sheet-cancel {
  display: block;
  width: 100%;
  padding: var(--gj-space-sm);
  border: none;
  background: var(--gj-hover);
  border-radius: var(--gj-radius-md);
  font-size: 15px;
  color: var(--gj-muted);
  cursor: pointer;
}

/* Sheet animation */
.sheet-enter-active,
.sheet-leave-active {
  transition: opacity 0.2s;
}

.sheet-enter-active .sheet,
.sheet-leave-active .sheet {
  transition: transform 0.25s cubic-bezier(0.32, 0.72, 0, 1);
}

.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
}

.sheet-enter-from .sheet,
.sheet-leave-to .sheet {
  transform: translateY(100%);
}
</style>
