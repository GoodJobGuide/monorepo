<script setup lang="ts">
type ForgotStepName = 'account' | 'password' | 'verify'

defineProps<{
  formatCooldown: (seconds: number) => string
  resendCooldown: number
  sendingCode: string
  step: ForgotStepName
  submitting: boolean
}>()

const emit = defineEmits<{
  resendCode: []
  setMode: [mode: 'login']
  submitAccount: []
  submitPassword: []
  submitVerify: []
}>()

const form = defineModel<{
  account: string
  emailMasked: string
  password: string
  verificationCode: string
}>('form', { required: true })

const { t } = useLocale()
</script>

<template>
  <!-- Step 1: Account -->
  <template v-if="step === 'account'">
    <p class="mt-2.5 text-center text-xs leading-5 text-[var(--gj-muted)]">
      {{ t('forgot.desc') }}
    </p>

    <form class="mt-6 space-y-4" @submit.prevent="emit('submitAccount')">
      <input
        v-model="form.account"
        class="login-input"
        type="text"
        :placeholder="t('forgot.accountPlaceholder')"
        autocomplete="username"
      >

      <div class="text-sm text-[var(--gj-muted)]">
        {{ t('forgot.remember') }}
        <button type="button" class="text-[var(--gj-primary)] hover:underline" @click="emit('setMode', 'login')">
          {{ t('forgot.backToLogin') }}
        </button>
      </div>

      <button
        type="submit"
        class="login-submit-btn"
        :disabled="sendingCode === 'forgot' || !form.account"
      >
        {{ sendingCode === 'forgot' ? t('forgot.sendingBtn') : t('forgot.submitBtn') }}
      </button>
    </form>
  </template>

  <!-- Step 2: Verify code -->
  <template v-else-if="step === 'verify'">
    <p class="mt-2.5 text-center text-sm text-[var(--gj-muted)]">
      {{ t('forgot.codeDesc', { email: form.emailMasked }) }}
    </p>

    <form class="mt-6 space-y-4" @submit.prevent="emit('submitVerify')">
      <input
        v-model="form.verificationCode"
        class="login-input login-input-code"
        type="text"
        :placeholder="t('forgot.codePlaceholder')"
        autocomplete="one-time-code"
        inputmode="numeric"
      >

      <div class="mt-8 text-center text-sm text-[var(--gj-muted)]">
        <p>{{ t('forgot.noEmail') }}</p>
        <p class="mt-1">
          {{ t('forgot.checkSpam') }}
          <button
            v-if="resendCooldown <= 0"
            type="button"
            class="text-[var(--gj-primary)] hover:underline"
            @click="emit('resendCode')"
          >
            {{ t('forgot.resend') }}
          </button>
          <span v-else class="text-[var(--gj-primary)]">
            {{ t('forgot.resendIn', { time: formatCooldown(resendCooldown) }) }}
          </span>
        </p>
      </div>

      <button
        type="submit"
        class="login-submit-btn"
        :disabled="!form.verificationCode"
      >
        {{ t('register.continueBtn') }}
      </button>
    </form>
  </template>

  <!-- Step 3: New password -->
  <template v-else-if="step === 'password'">
    <p class="mt-2.5 text-center text-sm text-[var(--gj-muted)]">
      {{ t('forgot.newPasswordDesc') }}
    </p>

    <form class="mt-6 space-y-4" @submit.prevent="emit('submitPassword')">
      <input
        v-model="form.password"
        class="login-input"
        type="password"
        :placeholder="t('forgot.newPasswordPlaceholder')"
        autocomplete="new-password"
      >

      <button
        type="submit"
        class="login-submit-btn"
        :disabled="submitting || !form.password"
      >
        {{ submitting ? t('forgot.resettingBtn') : t('forgot.resetBtn') }}
      </button>
    </form>
  </template>
</template>
