import { storeToRefs } from 'pinia'
import { readonly } from 'vue'

import {
  normalizeCommunityAuthErrorMessage,
  useCommunityAuthStore,
} from '../stores/auth'

export function buildAuthCenterLoginUrl(authCenterBase: string, redirectUrl: string, mode?: string) {
  const url = new URL('/login', authCenterBase)
  url.searchParams.set('redirect', redirectUrl)
  if (mode) {
    url.searchParams.set('mode', mode)
  }
  return url.toString()
}

export function useCommunityAuth() {
  const authStore = useCommunityAuthStore()
  const runtimeConfig = useRuntimeConfig()
  const {
    anonymousToken,
    isLoggedIn,
    loading,
    ready,
    session,
    user,
  } = storeToRefs(authStore)

  function redirectToLogin(redirectPath?: string) {
    if (!import.meta.client) {
      return
    }
    const authCenterBase = runtimeConfig.public.authCenterBase as string
    const redirectUrl = `${window.location.origin}${redirectPath ?? window.location.pathname + window.location.search}`
    window.location.href = buildAuthCenterLoginUrl(authCenterBase, redirectUrl)
  }

  function requireLogin(): boolean {
    if (isLoggedIn.value) {
      return true
    }
    redirectToLogin()
    return false
  }

  return {
    ensureLoaded: authStore.ensureLoaded,
    forgotPassword: authStore.forgotPassword,
    isLoggedIn,
    loading: readonly(loading),
    login: authStore.login,
    logout: authStore.logout,
    normalizeErrorMessage: normalizeCommunityAuthErrorMessage,
    ready: readonly(ready),
    redirectToLogin,
    register: authStore.register,
    requireLogin,
    session,
    anonymousToken,
    user,
  }
}
