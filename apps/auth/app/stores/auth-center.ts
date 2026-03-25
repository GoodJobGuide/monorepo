import type {
  AuthBootstrapPayload,
  AuthCenterDetailPayload,
  AuthLoginSuccessResponse,
} from '../utils/auth-api'
import { writeSharedPreference } from '@goodjob/ui/shared-preferences'

import { acceptHMRUpdate, defineStore } from 'pinia'
import {
  fetchAuthBootstrap,
  fetchAuthMe,
  fetchAuthSettings,
  loginAuth,
  loginWithTwoFactor,
  logoutAuth,
  markAllNotificationsRead,
  refreshAuth,
  registerAuth,
  resetForgottenPassword,
} from '../utils/auth-api'
import { buildPasswordAnonymousHash } from '../utils/password-hash'

function applyThemeMode(themeMode: string) {
  if (!import.meta.client) {
    return
  }

  // Resolve legacy 'system' to actual browser preference
  const resolved: 'dark' | 'light' = (themeMode === 'light')
    ? 'light'
    : (themeMode === 'dark')
        ? 'dark'
        : window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'

  document.documentElement.setAttribute('data-theme', resolved)
  writeSharedPreference('gj-theme', resolved)
}

export function normalizeAuthError(error: unknown) {
  if (error && typeof error === 'object' && 'data' in error) {
    const data = (error as { data?: { message?: string } }).data
    if (data?.message) {
      return data.message
    }
  }

  if (error instanceof Error) {
    return error.message
  }

  return '请求失败，请稍后重试'
}

export const useAuthCenterStore = defineStore('authCenter', () => {
  const runtimeConfig = useRuntimeConfig()
  const gatewayApiBase = computed(() => runtimeConfig.public.gatewayApiBase as string)

  const bootstrap = ref<AuthBootstrapPayload | null>(null)
  const session = ref<AuthLoginSuccessResponse['session'] | null>(null)
  const user = ref<AuthLoginSuccessResponse['user'] | null>(null)
  const settingsDetail = ref<AuthCenterDetailPayload | null>(null)
  const ready = ref(false)
  const loading = ref(false)
  const settingsLoading = ref(false)
  const initPromise = shallowRef<Promise<void> | null>(null)

  const isLoggedIn = computed(() => Boolean(user.value))

  function setSettingsDetail(detail: AuthCenterDetailPayload | null) {
    settingsDetail.value = detail
    if (detail) {
      applyThemeMode(detail.settings.preferences.themeMode)
    }
  }

  function applyAuthSuccess(response: AuthLoginSuccessResponse) {
    session.value = response.session
    user.value = response.user
  }

  async function loadBootstrap() {
    try {
      bootstrap.value = await fetchAuthBootstrap(gatewayApiBase.value)
    }
    catch {
      // Bootstrap failure should not block login flow
    }
  }

  async function refreshMe() {
    loading.value = true
    try {
      const payload = await fetchAuthMe(gatewayApiBase.value)
      if (!payload.loggedIn || !payload.user || !payload.session) {
        session.value = null
        user.value = null
        setSettingsDetail(null)
        return
      }

      session.value = payload.session
      user.value = payload.user
    }
    catch {
      // Network error — preserve persisted login state if available
      // so the user is not kicked out due to a transient failure
    }
    finally {
      loading.value = false
      ready.value = true
    }
  }

  async function ensureLoaded() {
    if (ready.value) {
      return
    }
    if (initPromise.value) {
      await initPromise.value
      return
    }

    const pending = Promise.all([
      loadBootstrap(),
      refreshMe(),
    ]).then(() => undefined)
    initPromise.value = pending
    try {
      await pending
    }
    finally {
      initPromise.value = null
    }
  }

  async function loadSettings() {
    settingsLoading.value = true
    try {
      const detail = await fetchAuthSettings(gatewayApiBase.value)
      setSettingsDetail(detail)
      return detail
    }
    finally {
      settingsLoading.value = false
    }
  }

  async function hashPassword(password: string) {
    const salt = runtimeConfig.public.anonymousFrontendSalt as string
    return buildPasswordAnonymousHash(password, salt)
  }

  async function login(payload: {
    account: string
    password: string
  }) {
    const passwordAnonymousHash = await hashPassword(payload.password)
    const response = await loginAuth(gatewayApiBase.value, {
      account: payload.account,
      passwordAnonymousHash,
    })
    if (!response.requiresTwoFactor) {
      applyAuthSuccess(response)
    }
    return response
  }

  async function completeTwoFactorLogin(payload: {
    code: string
    ticketId: string
  }) {
    const response = await loginWithTwoFactor(gatewayApiBase.value, payload)
    applyAuthSuccess(response)
    return response
  }

  async function register(payload: {
    email: string
    nickname?: string
    password: string
    username: string
    verificationCode: string
    verificationTicketId: string
  }) {
    const passwordAnonymousHash = await hashPassword(payload.password)
    const response = await registerAuth(gatewayApiBase.value, {
      email: payload.email,
      nickname: payload.nickname,
      passwordAnonymousHash,
      username: payload.username,
      verificationCode: payload.verificationCode,
      verificationTicketId: payload.verificationTicketId,
    })
    if (!response.requiresTwoFactor) {
      applyAuthSuccess(response)
    }
    return response
  }

  async function forgotPassword(payload: {
    account: string
    password: string
    verificationCode: string
    verificationTicketId: string
  }) {
    const passwordAnonymousHash = await hashPassword(payload.password)
    return resetForgottenPassword(gatewayApiBase.value, {
      account: payload.account,
      passwordAnonymousHash,
      verificationCode: payload.verificationCode,
      verificationTicketId: payload.verificationTicketId,
    })
  }

  async function refreshSessionState() {
    const payload = await refreshAuth(gatewayApiBase.value)
    session.value = payload.session
    user.value = payload.user
    return payload
  }

  async function logout() {
    await logoutAuth(gatewayApiBase.value)
    session.value = null
    user.value = null
    setSettingsDetail(null)
    ready.value = true
  }

  async function markNotificationsRead() {
    const detail = await markAllNotificationsRead(gatewayApiBase.value)
    setSettingsDetail(detail)
    return detail
  }

  return {
    bootstrap,
    completeTwoFactorLogin,
    ensureLoaded,
    forgotPassword,
    gatewayApiBase,
    hashPassword,
    isLoggedIn,
    loadSettings,
    loading,
    login,
    logout,
    markNotificationsRead,
    normalizeAuthError,
    ready,
    refreshMe,
    refreshSessionState,
    register,
    session,
    setSettingsDetail,
    settingsDetail,
    settingsLoading,
    user,
  }
}, {
  persist: {
    key: 'gj-auth-center',
    pick: ['session', 'user'],
    storage: piniaPluginPersistedstate.localStorage(),
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAuthCenterStore, import.meta.hot))
}
