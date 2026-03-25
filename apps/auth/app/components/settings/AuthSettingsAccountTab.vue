<script setup lang="ts">
import type { AuthCenterDetailPayload, AuthCenterOAuthProvider } from '../../utils/auth-api'
import { useLocale } from '../../composables/useLocale'
import { useAuthCenterStore } from '../../stores/auth-center'
import {
  buildOAuthStartUrl,
  deleteAccount,
  resetPasswordFromSettings,
  sendEmailCode,
  unlinkOAuthProvider,
  updateAccountSettings,
  updateEmailAddress,
} from '../../utils/auth-api'

const props = defineProps<{
  detail: AuthCenterDetailPayload
  oauthEnabled?: { github: boolean, google: boolean }
}>()

const emit = defineEmits<{
  updated: [detail: AuthCenterDetailPayload]
}>()

const auth = useAuthCenterStore()
const route = useRoute()
const runtimeConfig = useRuntimeConfig()
const { t } = useLocale()

const saving = ref('')
const message = ref('')
const expanded = ref('')

const accountForm = reactive({
  gender: props.detail.settings.account.gender,
  username: props.detail.settings.account.username,
})

const emailForm = reactive({
  email: props.detail.settings.account.email,
  password: '',
  verificationCode: '',
  verificationTicketId: '',
})

const resetPasswordForm = reactive({
  password: '',
  verificationCode: '',
  verificationTicketId: '',
})

const deleteForm = reactive({
  password: '',
  verificationCode: '',
  verificationTicketId: '',
})

watch(() => props.detail, (detail) => {
  accountForm.gender = detail.settings.account.gender
  accountForm.username = detail.settings.account.username
  emailForm.email = detail.settings.account.email
}, { deep: true })

const genderLabel = computed(() => {
  switch (accountForm.gender) {
    case 'male': return t('settingsAccount.genderMale')
    case 'female': return t('settingsAccount.genderFemale')
    default: return t('settingsAccount.genderNotSet')
  }
})

function toggleExpand(key: string) {
  expanded.value = expanded.value === key ? '' : key
}

function setMessage(nextMessage: string) {
  message.value = nextMessage
}

async function requestCode(purpose: 'change_email' | 'delete_account' | 'password_reset') {
  saving.value = purpose
  setMessage('')
  try {
    const response = await sendEmailCode(runtimeConfig.public.gatewayApiBase, {
      ...(purpose === 'change_email' ? { email: emailForm.email } : {}),
      purpose,
    })
    setMessage(t('settingsAccount.codeSent', { email: response.emailMasked }))

    if (purpose === 'change_email') {
      emailForm.verificationTicketId = response.ticketId
    }
    else if (purpose === 'password_reset') {
      resetPasswordForm.verificationTicketId = response.ticketId
    }
    else if (purpose === 'delete_account') {
      deleteForm.verificationTicketId = response.ticketId
    }
  }
  catch (error) {
    setMessage(auth.normalizeAuthError(error))
  }
  finally {
    saving.value = ''
  }
}

async function saveAccount() {
  saving.value = 'account'
  setMessage('')
  try {
    emit('updated', await updateAccountSettings(runtimeConfig.public.gatewayApiBase, {
      gender: accountForm.gender,
      username: accountForm.username,
    }))
    setMessage(t('settingsAccount.saved'))
    expanded.value = ''
  }
  catch (error) {
    setMessage(auth.normalizeAuthError(error))
  }
  finally {
    saving.value = ''
  }
}

async function saveEmail() {
  saving.value = 'email'
  setMessage('')
  try {
    const emailPayload: Parameters<typeof updateEmailAddress>[1] = {
      email: emailForm.email,
      verificationCode: emailForm.verificationCode,
      verificationTicketId: emailForm.verificationTicketId,
    }
    if (emailForm.password) {
      emailPayload.passwordAnonymousHash = await auth.hashPassword(emailForm.password)
    }
    emit('updated', await updateEmailAddress(runtimeConfig.public.gatewayApiBase, emailPayload))
    emailForm.password = ''
    emailForm.verificationCode = ''
    setMessage(t('settingsAccount.emailUpdated'))
    expanded.value = ''
  }
  catch (error) {
    setMessage(auth.normalizeAuthError(error))
  }
  finally {
    saving.value = ''
  }
}

async function saveResetPassword() {
  saving.value = 'password-reset'
  setMessage('')
  try {
    const passwordAnonymousHash = await auth.hashPassword(resetPasswordForm.password)
    emit('updated', await resetPasswordFromSettings(runtimeConfig.public.gatewayApiBase, {
      passwordAnonymousHash,
      verificationCode: resetPasswordForm.verificationCode,
      verificationTicketId: resetPasswordForm.verificationTicketId,
    }))
    resetPasswordForm.password = ''
    resetPasswordForm.verificationCode = ''
    setMessage(t('settingsAccount.passwordResetDone'))
    expanded.value = ''
  }
  catch (error) {
    setMessage(auth.normalizeAuthError(error))
  }
  finally {
    saving.value = ''
  }
}

function connectOAuth(provider: AuthCenterOAuthProvider) {
  if (!import.meta.client) {
    return
  }
  window.location.href = buildOAuthStartUrl(runtimeConfig.public.gatewayApiBase, {
    action: 'link',
    provider,
    returnTo: route.fullPath,
  })
}

async function disconnectOAuth(provider: AuthCenterOAuthProvider) {
  saving.value = `oauth-${provider}`
  setMessage('')
  try {
    emit('updated', await unlinkOAuthProvider(runtimeConfig.public.gatewayApiBase, provider))
    setMessage(t('settingsAccount.oauthUnlinked', { provider: provider === 'google' ? 'Google' : 'GitHub' }))
  }
  catch (error) {
    setMessage(auth.normalizeAuthError(error))
  }
  finally {
    saving.value = ''
  }
}

async function removeAccount() {
  saving.value = 'delete-account'
  setMessage('')
  try {
    const deletePayload: Parameters<typeof deleteAccount>[1] = {
      verificationCode: deleteForm.verificationCode,
      verificationTicketId: deleteForm.verificationTicketId,
    }
    if (deleteForm.password) {
      deletePayload.passwordAnonymousHash = await auth.hashPassword(deleteForm.password)
    }
    await deleteAccount(runtimeConfig.public.gatewayApiBase, deletePayload)
    await auth.logout()
    await navigateTo('/login')
  }
  catch (error) {
    setMessage(auth.normalizeAuthError(error))
  }
  finally {
    saving.value = ''
  }
}
</script>

<template>
  <div>
    <p v-if="message" class="mt-4 rounded-[var(--gj-radius-sm)] bg-[var(--gj-elevated)] px-4 py-3 text-sm">
      {{ message }}
    </p>

    <!-- 常规 -->
    <h3 class="pb-1 pt-6 text-[13px] font-semibold text-[var(--gj-muted)]">
      {{ t('settingsAccount.general') }}
    </h3>
    <div class="settings-group">
      <button type="button" class="settings-row" @click="toggleExpand('email')">
        <span>{{ t('settingsAccount.email') }}</span>
        <span class="flex items-center gap-2 text-[var(--gj-muted)]">
          <span>{{ detail.settings.account.email }}</span>
          <svg class="h-4 w-4 shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8.22 5.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L11.94 10 8.22 6.28a.75.75 0 0 1 0-1.06Z" clip-rule="evenodd" /></svg>
        </span>
      </button>
      <div v-if="expanded === 'email'" class="settings-row-expand">
        <div class="space-y-3">
          <input v-model="emailForm.email" class="settings-input" :placeholder="t('settingsAccount.newEmailPlaceholder')">
          <input v-model="emailForm.password" class="settings-input" type="password" :placeholder="t('settingsAccount.currentPassword')">
          <div class="flex gap-3">
            <input v-model="emailForm.verificationCode" class="settings-input flex-1" :placeholder="t('settingsAccount.emailCode')">
            <button type="button" class="shrink-0 rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-3 py-1.5 text-[12px] hover:bg-[var(--gj-hover)]" :disabled="saving === 'change_email'" @click="requestCode('change_email')">
              {{ saving === 'change_email' ? t('settingsAccount.sending') : t('settingsAccount.sendCode') }}
            </button>
          </div>
          <div class="flex justify-end gap-3 pt-1">
            <button type="button" class="rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-4 py-1.5 text-[12px]" @click="expanded = ''">
              {{ t('common.cancel') }}
            </button>
            <button type="button" class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-4 py-1.5 text-[12px] font-medium text-white hover:bg-[var(--gj-primary-dark)]" :disabled="saving === 'email'" @click="saveEmail">
              {{ saving === 'email' ? t('settingsAccount.saving') : t('settingsAccount.save') }}
            </button>
          </div>
        </div>
      </div>

      <button type="button" class="settings-row" @click="toggleExpand('username')">
        <span>{{ t('settingsAccount.username') }}</span>
        <span class="flex items-center gap-2 text-[var(--gj-muted)]">
          <span>{{ accountForm.username }}</span>
          <svg class="h-4 w-4 shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8.22 5.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L11.94 10 8.22 6.28a.75.75 0 0 1 0-1.06Z" clip-rule="evenodd" /></svg>
        </span>
      </button>
      <div v-if="expanded === 'username'" class="settings-row-expand">
        <div class="space-y-3">
          <input v-model="accountForm.username" class="settings-input" :placeholder="t('settingsAccount.usernamePlaceholder')" minlength="8" maxlength="20">
          <div class="flex justify-end gap-3 pt-1">
            <button type="button" class="rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-4 py-1.5 text-[12px]" @click="expanded = ''">
              {{ t('common.cancel') }}
            </button>
            <button type="button" class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-4 py-1.5 text-[12px] font-medium text-white hover:bg-[var(--gj-primary-dark)]" :disabled="saving === 'account'" @click="saveAccount">
              {{ saving === 'account' ? t('settingsAccount.saving') : t('settingsAccount.save') }}
            </button>
          </div>
        </div>
      </div>

      <button type="button" class="settings-row" @click="toggleExpand('gender')">
        <span>{{ t('settingsAccount.gender') }}</span>
        <span class="flex items-center gap-2 text-[var(--gj-muted)]">
          <span>{{ genderLabel }}</span>
          <svg class="h-4 w-4 shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8.22 5.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L11.94 10 8.22 6.28a.75.75 0 0 1 0-1.06Z" clip-rule="evenodd" /></svg>
        </span>
      </button>
      <div v-if="expanded === 'gender'" class="settings-row-expand">
        <div class="space-y-3">
          <div class="settings-btn-group">
            <button type="button" :data-active="accountForm.gender === 'unspecified'" @click="accountForm.gender = 'unspecified'">
              {{ t('settingsAccount.genderUnspecified') }}
            </button>
            <button type="button" :data-active="accountForm.gender === 'male'" @click="accountForm.gender = 'male'">
              {{ t('settingsAccount.genderMale') }}
            </button>
            <button type="button" :data-active="accountForm.gender === 'female'" @click="accountForm.gender = 'female'">
              {{ t('settingsAccount.genderFemale') }}
            </button>
          </div>
          <div class="flex justify-end gap-3 pt-1">
            <button type="button" class="rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-4 py-1.5 text-[12px]" @click="expanded = ''">
              {{ t('common.cancel') }}
            </button>
            <button type="button" class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-4 py-1.5 text-[12px] font-medium text-white hover:bg-[var(--gj-primary-dark)]" :disabled="saving === 'account'" @click="saveAccount">
              {{ saving === 'account' ? t('settingsAccount.saving') : t('settingsAccount.save') }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 账户授权 -->
    <template v-if="oauthEnabled && (oauthEnabled.google || oauthEnabled.github)">
      <h3 class="pb-1 pt-8 text-[13px] font-semibold text-[var(--gj-muted)]">
        {{ t('settingsAccount.oauthSection') }}
      </h3>
      <div class="settings-group">
        <div v-if="oauthEnabled.google" class="settings-row">
          <div>
            <div class="font-medium">
              Google
            </div>
            <div class="mt-0.5 text-xs text-[var(--gj-muted)]">
              {{ t('settingsAccount.oauthGoogleDesc') }}
            </div>
          </div>
          <button
            type="button"
            class="shrink-0 rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-3 py-1.5 text-[12px] hover:bg-[var(--gj-hover)]"
            :disabled="saving === 'oauth-google'"
            @click="detail.settings.account.linkedProviders.google ? disconnectOAuth('google') : connectOAuth('google')"
          >
            {{ detail.settings.account.linkedProviders.google ? t('settingsAccount.disconnect') : t('settingsAccount.connect') }}
          </button>
        </div>

        <div v-if="oauthEnabled.github" class="settings-row">
          <div>
            <div class="font-medium">
              GitHub
            </div>
            <div class="mt-0.5 text-xs text-[var(--gj-muted)]">
              {{ t('settingsAccount.oauthGithubDesc') }}
            </div>
          </div>
          <button
            type="button"
            class="shrink-0 rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-3 py-1.5 text-[12px] hover:bg-[var(--gj-hover)]"
            :disabled="saving === 'oauth-github'"
            @click="detail.settings.account.linkedProviders.github ? disconnectOAuth('github') : connectOAuth('github')"
          >
            {{ detail.settings.account.linkedProviders.github ? t('settingsAccount.disconnect') : t('settingsAccount.connect') }}
          </button>
        </div>
      </div>
    </template>

    <!-- 密码 -->
    <h3 class="pb-1 pt-8 text-[13px] font-semibold text-[var(--gj-muted)]">
      {{ t('settingsAccount.passwordSection') }}
    </h3>
    <div class="settings-group">
      <button type="button" class="settings-row" @click="toggleExpand('reset')">
        <span>{{ t('settingsAccount.resetPasswordByEmail') }}</span>
        <svg class="h-4 w-4 shrink-0 text-[var(--gj-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8.22 5.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L11.94 10 8.22 6.28a.75.75 0 0 1 0-1.06Z" clip-rule="evenodd" /></svg>
      </button>
      <div v-if="expanded === 'reset'" class="settings-row-expand">
        <div class="space-y-3">
          <input v-model="resetPasswordForm.password" class="settings-input" type="password" :placeholder="t('settingsAccount.newPasswordPlaceholder')">
          <div class="flex gap-3">
            <input v-model="resetPasswordForm.verificationCode" class="settings-input flex-1" :placeholder="t('settingsAccount.emailCode')">
            <button type="button" class="shrink-0 rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-3 py-1.5 text-[12px] hover:bg-[var(--gj-hover)]" :disabled="saving === 'password_reset'" @click="requestCode('password_reset')">
              {{ saving === 'password_reset' ? t('settingsAccount.sending') : t('settingsAccount.sendCode') }}
            </button>
          </div>
          <div class="flex justify-end gap-3 pt-1">
            <button type="button" class="rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-4 py-1.5 text-[12px]" @click="expanded = ''">
              {{ t('common.cancel') }}
            </button>
            <button type="button" class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-4 py-1.5 text-[12px] font-medium text-white hover:bg-[var(--gj-primary-dark)]" :disabled="saving === 'password-reset'" @click="saveResetPassword">
              {{ saving === 'password-reset' ? t('settingsAccount.resetting') : t('settingsAccount.resetPassword') }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 高级 -->
    <h3 class="pb-1 pt-8 text-[14px] font-semibold text-[var(--gj-danger)]">
      {{ t('settingsAccount.advanced') }}
    </h3>
    <div class="settings-group">
      <button type="button" class="settings-row" @click="toggleExpand('delete')">
        <span class="text-[var(--gj-danger)]">{{ t('settingsAccount.deleteAccount') }}</span>
        <svg class="h-4 w-4 shrink-0 text-[var(--gj-danger)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8.22 5.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L11.94 10 8.22 6.28a.75.75 0 0 1 0-1.06Z" clip-rule="evenodd" /></svg>
      </button>
      <div v-if="expanded === 'delete'" class="settings-row-expand">
        <div class="space-y-3">
          <p class="text-sm leading-6 text-[var(--gj-danger-text)]">
            {{ t('settingsAccount.deleteAccountDesc') }}
          </p>
          <input v-model="deleteForm.password" class="settings-input" type="password" :placeholder="t('settingsAccount.currentPassword')">
          <div class="flex gap-3">
            <input v-model="deleteForm.verificationCode" class="settings-input flex-1" :placeholder="t('settingsAccount.emailCode')">
            <button type="button" class="shrink-0 rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-3 py-1.5 text-[12px] hover:bg-[var(--gj-hover)]" :disabled="saving === 'delete_account'" @click="requestCode('delete_account')">
              {{ saving === 'delete_account' ? t('settingsAccount.sending') : t('settingsAccount.sendCode') }}
            </button>
          </div>
          <div class="flex justify-end gap-3 pt-1">
            <button type="button" class="rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-4 py-1.5 text-[12px]" @click="expanded = ''">
              {{ t('common.cancel') }}
            </button>
            <button type="button" class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-danger)] px-4 py-1.5 text-[12px] font-medium text-white hover:opacity-90" :disabled="saving === 'delete-account'" @click="removeAccount">
              {{ saving === 'delete-account' ? t('settingsAccount.deleting') : t('settingsAccount.confirmDelete') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
