import type {
  AnonymousTokenPayload,
  AuthSuccessResponse,
  CommunityAuthSession,
  CommunityAuthUser,
} from '../utils/auth-api'
import { acceptHMRUpdate, defineStore } from 'pinia'

import {
  fetchAuthMe,
  forgotPasswordByAnonymousHash,
  loginByAnonymousHash,
  logoutAuth,
  registerByAnonymousHash,
} from '../utils/auth-api'

export function normalizeCommunityAuthErrorMessage(error: unknown) {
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

async function sha256Hex(input: string) {
  if (!import.meta.client || !globalThis.crypto?.subtle) {
    throw new Error('当前环境不支持密码摘要')
  }

  const digest = await globalThis.crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(input),
  )
  return Array.from(
    new Uint8Array(digest),
    byte => byte.toString(16).padStart(2, '0'),
  ).join('')
}

export const useCommunityAuthStore = defineStore('communityAuth', () => {
  const runtimeConfig = useRuntimeConfig()
  const gatewayApiBase = computed(() => runtimeConfig.public.gatewayApiBase as string)

  const anonymousToken = ref<AnonymousTokenPayload | null>(null)
  const session = ref<CommunityAuthSession | null>(null)
  const user = ref<CommunityAuthUser | null>(null)
  const ready = ref(false)
  const loading = ref(false)
  const initPromise = shallowRef<Promise<void> | null>(null)

  const isLoggedIn = computed(() => Boolean(user.value))

  function applyAuthSuccessData(response: AuthSuccessResponse) {
    anonymousToken.value = response.anonymousToken ?? null
    session.value = response.session
    user.value = response.user
  }

  function clearAuthData() {
    anonymousToken.value = null
    session.value = null
    user.value = null
  }

  async function refresh() {
    loading.value = true
    try {
      try {
        const response = await fetchAuthMe(gatewayApiBase.value)
        if (!response.loggedIn || !response.user) {
          clearAuthData()
          return
        }

        session.value = response.session
        user.value = response.user
      }
      catch (error) {
        // 服务不可达时降级为游客态，避免阻塞应用初始化。
        clearAuthData()
        if (import.meta.dev) {
          console.warn('[community-auth] refresh failed, fallback to guest mode', error)
        }
      }
    }
    finally {
      ready.value = true
      loading.value = false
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

    const pending = refresh()
    initPromise.value = pending
    try {
      await pending
    }
    finally {
      initPromise.value = null
    }
  }

  async function buildPasswordAnonymousHash(password: string) {
    const salt = runtimeConfig.public.anonymousFrontendSalt as string
    return sha256Hex(`${password}${salt}`)
  }

  async function login(payload: {
    account: string
    password: string
  }) {
    const passwordAnonymousHash = await buildPasswordAnonymousHash(payload.password)
    const response = await loginByAnonymousHash(gatewayApiBase.value, {
      account: payload.account,
      passwordAnonymousHash,
    })
    applyAuthSuccessData(response)
    ready.value = true
    return response
  }

  async function register(payload: {
    email: string
    nickname: string
    password: string
    username: string
  }) {
    const passwordAnonymousHash = await buildPasswordAnonymousHash(payload.password)
    const response = await registerByAnonymousHash(gatewayApiBase.value, {
      email: payload.email,
      nickname: payload.nickname,
      passwordAnonymousHash,
      username: payload.username,
    })
    applyAuthSuccessData(response)
    ready.value = true
    return response
  }

  async function forgotPassword(payload: {
    account: string
    email: string
    password: string
  }) {
    const passwordAnonymousHash = await buildPasswordAnonymousHash(payload.password)
    return forgotPasswordByAnonymousHash(gatewayApiBase.value, {
      account: payload.account,
      email: payload.email,
      passwordAnonymousHash,
    })
  }

  async function logout() {
    await logoutAuth(gatewayApiBase.value)
    clearAuthData()
    ready.value = true
  }

  return {
    anonymousToken,
    ensureLoaded,
    forgotPassword,
    isLoggedIn,
    loading,
    login,
    logout,
    ready,
    refresh,
    register,
    session,
    user,
  }
}, {
  persist: {
    key: 'gj-community-auth',
    pick: ['anonymousToken', 'session', 'user'],
    storage: piniaPluginPersistedstate.localStorage(),
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useCommunityAuthStore, import.meta.hot))
}
