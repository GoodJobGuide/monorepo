<script setup lang="ts">
defineProps<{
  oauthEnabled: { github: boolean, google: boolean }
  oauthUrls: { github: string, google: string }
  showPassword: boolean
  submitting: boolean
}>()

const emit = defineEmits<{
  'setMode': [mode: 'forgot' | 'register']
  'submit': []
  'update:showPassword': [value: boolean]
}>()

const form = defineModel<{ account: string, password: string }>('form', { required: true })

const { t } = useLocale()
</script>

<template>
  <form class="mt-6 space-y-4" @submit.prevent="emit('submit')">
    <input
      v-model="form.account"
      class="login-input"
      type="text"
      :placeholder="t('login.accountPlaceholder')"
      autocomplete="username"
    >
    <div class="relative">
      <input
        v-model="form.password"
        class="login-input pr-10"
        :type="showPassword ? 'text' : 'password'"
        :placeholder="t('login.passwordPlaceholder')"
        autocomplete="current-password"
      >
      <button
        type="button"
        class="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-[var(--gj-muted)] hover:text-[var(--gj-text)]"
        tabindex="-1"
        @click="emit('update:showPassword', !showPassword)"
      >
        <svg v-if="showPassword" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" /></svg>
        <svg v-else class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>
      </button>
    </div>

    <div class="flex justify-end">
      <button type="button" class="text-xs text-[var(--gj-primary)] hover:underline" @click="emit('setMode', 'forgot')">
        {{ t('login.forgotPassword') }}
      </button>
    </div>

    <button type="submit" class="login-submit-btn" :disabled="submitting || !form.account || !form.password">
      {{ submitting ? t('login.submittingBtn') : t('login.submitBtn') }}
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
    {{ t('login.firstTime') }}
    <button type="button" class="font-medium text-[var(--gj-primary)] hover:underline" @click="emit('setMode', 'register')">
      {{ t('login.registerLink') }}
    </button>
  </div>
</template>
