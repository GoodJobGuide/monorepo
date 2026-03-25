<script setup lang="ts">
defineProps<{
  info: { emailMasked: string }
  submitting: boolean
}>()

const emit = defineEmits<{
  setMode: [mode: 'login']
  submit: []
}>()

const form = defineModel<{ code: string }>('form', { required: true })

const { t } = useLocale()
</script>

<template>
  <p class="mt-2.5 text-center text-xs leading-5 text-[var(--gj-muted)]">
    {{ t('twoFactor.desc', { email: info.emailMasked || '' }) }}
  </p>

  <form class="mt-6 space-y-4" @submit.prevent="emit('submit')">
    <input v-model="form.code" class="login-input login-input-code" type="text" :placeholder="t('twoFactor.codePlaceholder')" autocomplete="one-time-code">

    <div class="text-sm text-[var(--gj-muted)]">
      <button type="button" class="text-[var(--gj-primary)] hover:underline" @click="emit('setMode', 'login')">
        {{ t('twoFactor.backToLogin') }}
      </button>
    </div>

    <button type="submit" class="login-submit-btn" :disabled="submitting || !form.code">
      {{ submitting ? t('twoFactor.submittingBtn') : t('twoFactor.submitBtn') }}
    </button>
  </form>
</template>
