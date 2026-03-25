<script setup lang="ts">
defineProps<{
  cancelText?: string
  confirmText?: string
  description?: string
  loading?: boolean
  modelValue: boolean
  title: string
  variant?: 'danger' | 'default'
}>()

const emit = defineEmits<{
  'cancel': []
  'confirm': []
  'update:modelValue': [value: boolean]
}>()

const { t } = useCommunityI18n()

function close() {
  emit('update:modelValue', false)
  emit('cancel')
}

function handleConfirm() {
  emit('confirm')
}
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 flex items-center justify-center bg-[var(--gj-mask)]"
        @click.self="close"
      >
        <div class="mx-4 w-full max-w-sm rounded-[var(--gj-radius-lg)] bg-[var(--gj-panel)] p-6 shadow-[var(--gj-shadow-lg)]">
          <h3 class="text-base font-semibold text-[var(--gj-text)]">
            {{ title }}
          </h3>
          <p v-if="description" class="mt-2 text-sm leading-relaxed text-[var(--gj-muted)]">
            {{ description }}
          </p>
          <div class="mt-5 flex justify-end gap-2">
            <button
              type="button"
              class="rounded-[var(--gj-radius-sm)] px-4 py-2 text-sm font-medium text-[var(--gj-text)] transition-colors hover:bg-[var(--gj-hover)]"
              :disabled="loading"
              @click="close"
            >
              {{ cancelText || t('confirmDialog.cancel') }}
            </button>
            <button
              type="button"
              class="rounded-[var(--gj-radius-sm)] px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              :class="variant === 'danger' ? 'bg-[var(--gj-danger)]' : 'bg-[var(--gj-primary)]'"
              :disabled="loading"
              @click="handleConfirm"
            >
              {{ loading ? t('confirmDialog.processing') : (confirmText || t('confirmDialog.confirm')) }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
