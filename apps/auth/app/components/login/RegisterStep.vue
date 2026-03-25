<script setup lang="ts">
type RegisterStepName = 'email' | 'profile' | 'verify'

const props = defineProps<{
  formatCooldown: (seconds: number) => string
  oauthEnabled: { github: boolean, google: boolean }
  oauthUrls: { github: string, google: string }
  resendCooldown: number
  sendingCode: string
  step: RegisterStepName
  submitting: boolean
}>()

const emit = defineEmits<{
  resendCode: []
  setMode: [mode: 'login']
  submitEmail: []
  submitProfile: []
  submitVerify: []
}>()

const form = defineModel<{
  email: string
  emailMasked: string
  nickname: string
  password: string
  username: string
  verificationCode: string
}>('form', { required: true })

const { t } = useLocale()

const currentStepIndex = computed(() => {
  if (props.step === 'email')
    return 1
  if (props.step === 'verify')
    return 2
  if (props.step === 'profile')
    return 3
  return 1
})

const stepLabel = computed(() => {
  return `Step ${currentStepIndex.value} of 4`
})
</script>

<template>
  <!-- Step 1: Email -->
  <template v-if="step === 'email'">
    <form class="mt-6 space-y-4" @submit.prevent="emit('submitEmail')">
      <input
        v-model="form.email"
        class="login-input"
        type="email"
        :placeholder="t('register.emailPlaceholder')"
        autocomplete="email"
      >

      <button
        type="submit"
        class="login-submit-btn"
        :disabled="sendingCode === 'register' || !form.email"
      >
        {{ sendingCode === 'register' ? t('register.sendingBtn') : t('register.continueBtn') }}
      </button>
    </form>

    <template v-if="oauthEnabled.google || oauthEnabled.github">
      <div class="login-divider">
        <span>{{ t('login.dividerOr') }}</span>
      </div>

      <div class="flex gap-2.5">
        <a v-if="oauthEnabled.google" :href="oauthUrls.google" class="login-oauth-btn" style="flex:1">
          <svg class="h-4 w-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
          <span>Google</span>
        </a>
        <a v-if="oauthEnabled.github" :href="oauthUrls.github" class="login-oauth-btn" style="flex:1">
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" /></svg>
          <span>GitHub</span>
        </a>
      </div>
    </template>

    <div class="mt-5 text-center text-[13px] text-[var(--gj-muted)]">
      {{ t('register.hasAccount') }}
      <button type="button" class="font-medium text-[var(--gj-primary)] hover:underline" @click="emit('setMode', 'login')">
        {{ t('register.loginLink') }}
      </button>
    </div>
  </template>

  <!-- Registration progress bar -->
  <div v-if="step !== 'email'" class="mb-4">
    <div class="flex gap-1">
      <div
        v-for="i in 4" :key="i"
        class="h-[3px] flex-1 rounded-full"
        :class="i <= currentStepIndex ? 'bg-[var(--gj-primary)]' : 'bg-[var(--gj-chip)]'"
        :style="i === currentStepIndex ? 'opacity: 0.7' : ''"
      />
    </div>
    <p class="mt-1.5 text-[12px] text-[var(--gj-muted)]">
      {{ stepLabel }}
    </p>
  </div>

  <!-- Step 2: Verify code -->
  <template v-if="step === 'verify'">
    <form class="mt-6 space-y-4" @submit.prevent="emit('submitVerify')">
      <input
        v-model="form.verificationCode"
        class="login-input login-input-code"
        type="text"
        :placeholder="t('register.codePlaceholder')"
        autocomplete="one-time-code"
        inputmode="numeric"
      >

      <div class="flex-1" />

      <div class="mt-8 text-center text-sm text-[var(--gj-muted)]">
        <p>{{ t('register.noEmail') }}</p>
        <p class="mt-1">
          {{ t('register.checkSpam') }}
          <button
            v-if="resendCooldown <= 0"
            type="button"
            class="text-[var(--gj-primary)] hover:underline"
            @click="emit('resendCode')"
          >
            {{ t('register.resend') }}
          </button>
          <span v-else class="text-[var(--gj-primary)]">
            {{ t('register.resendIn', { time: formatCooldown(resendCooldown) }) }}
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

  <!-- Step 3: Profile (username + nickname + password) -->
  <template v-else-if="step === 'profile'">
    <p class="mt-2.5 text-center text-sm text-[var(--gj-muted)]">
      {{ t('title.createAccount') }}
    </p>

    <form class="mt-6 space-y-4" @submit.prevent="emit('submitProfile')">
      <input
        v-model="form.username"
        class="login-input"
        type="text"
        :placeholder="t('register.usernamePlaceholder')"
        autocomplete="username"
        minlength="8"
        maxlength="20"
      >
      <input
        v-model="form.nickname"
        class="login-input"
        type="text"
        :placeholder="t('register.nicknamePlaceholder')"
        autocomplete="nickname"
        minlength="2"
        maxlength="20"
      >
      <input
        v-model="form.password"
        class="login-input"
        type="password"
        :placeholder="t('register.passwordPlaceholder')"
        autocomplete="new-password"
      >

      <button
        type="submit"
        class="login-submit-btn"
        :disabled="submitting || !form.username || !form.password"
      >
        {{ submitting ? t('common.loading') : t('title.register') }}
      </button>
    </form>
  </template>
</template>
