<script setup lang="ts">
import type { SupportedLocale } from '../composables/useLocale'
import type { OnboardingCircleItem, OnboardingTaxonomyItem } from '../utils/auth-api'
import { useGjSeo } from '@goodjob/ui/composables/seo'
import { useAuthCenterStore } from '../stores/auth-center'
import {
  buildOAuthStartUrl,
  fetchOnboardingCircles,
  fetchOnboardingIndustries,
  fetchOnboardingRegions,
  joinOnboardingCircle,
  saveOnboardingPreferences,
  sendEmailCode,
} from '../utils/auth-api'

useGjSeo({
  title: '登录 · GoodJob.Guide',
  description: '登录 GoodJob.Guide 认证中心，管理您的账号和偏好设置。',
  canonicalUrl: 'https://auth.goodjob.guide/login',
  siteName: 'GoodJob.Guide · 认证中心',
})

type AuthMode = 'forgot' | 'login' | 'register' | 'two-factor'
type RegisterStep = 'circles' | 'email' | 'interests' | 'profile' | 'verify'
type ForgotStep = 'account' | 'password' | 'verify'

const EXTERNAL_URL_PATTERN = /^https?:\/\//u

definePageMeta({
  layout: false,
})

const auth = useAuthCenterStore()
const { isLoggedIn } = storeToRefs(auth)
const route = useRoute()
const runtimeConfig = useRuntimeConfig()

function isAllowedRedirect(url: string): boolean {
  if (!EXTERNAL_URL_PATTERN.test(url)) {
    return true
  }
  try {
    const parsed = new URL(url)
    const allowed = [
      runtimeConfig.public.communityBase,
      runtimeConfig.public.policyBase,
    ].filter(Boolean).map((base) => {
      try {
        return new URL(base as string).hostname
      }
      catch {
        return ''
      }
    }).filter(Boolean)
    return allowed.includes(parsed.hostname)
  }
  catch {
    return false
  }
}
const { locale, setLocale, initLocale, supportedLocales, t } = useLocale()
const { isDark, toggleTheme, initTheme } = useTheme()

const showLangMenu = ref(false)

function selectLocale(code: SupportedLocale) {
  setLocale(code)
  showLangMenu.value = false
}

const themeIcon = computed(() => {
  return isDark.value ? 'fa-solid fa-moon' : 'fa-solid fa-sun'
})

const themeTitle = computed(() => {
  return isDark.value ? t('header.themeDark') : t('header.themeLight')
})

const submitting = ref(false)
const sendingCode = ref<'forgot' | 'register' | ''>('')
const message = ref('')
const showPassword = ref(false)
const twoFactorInfo = reactive({
  emailMasked: '',
  expiresAt: '',
  ticketId: '',
})

const loginForm = reactive({
  account: '',
  password: '',
})

// ── Register: multi-step ──
const registerStep = ref<RegisterStep>('email')
const registerForm = reactive({
  email: '',
  emailMasked: '',
  nickname: '',
  password: '',
  username: '',
  verificationCode: '',
  verificationTicketId: '',
})

const resendCooldown = ref(0)
let resendTimer: ReturnType<typeof setInterval> | null = null

const forgotStep = ref<ForgotStep>('account')
const forgotForm = reactive({
  account: '',
  emailMasked: '',
  password: '',
  verificationCode: '',
  verificationTicketId: '',
})

const twoFactorForm = reactive({
  code: '',
})

// ── Onboarding (post-registration) ──
const onboardingLoading = ref(false)
const onboardingIndustries = ref<OnboardingTaxonomyItem[]>([])
const onboardingRegions = ref<OnboardingTaxonomyItem[]>([])
const selectedIndustrySlugs = reactive(new Set<string>())
const selectedRegionSlugs = reactive(new Set<string>())
const onboardingCirclesLoading = ref(false)
const onboardingCircles = ref<OnboardingCircleItem[]>([])
const joiningCircleSlugs = reactive(new Set<string>())
const joinedCircleSlugs = reactive(new Set<string>())

// 登录/注册成功后保存的匿名 token，用于传递给 community app
const pendingAnonymousToken = ref<{ anonymousId: string, expiresAt: string, identityId: string, token: string } | null>(null)

const redirectTarget = computed(() => {
  const raw = typeof route.query.redirect === 'string'
    ? route.query.redirect
    : typeof route.query.callback === 'string'
      ? route.query.callback
      : ''
  const fallback = (runtimeConfig.public.communityBase as string) || '/settings'
  if (!raw) {
    return fallback
  }
  return isAllowedRedirect(raw) ? raw : fallback
})

// 登录状态检查：onMounted 中立即标记 authChecked = true，确保永远不会出现无限转圈。
// 如果已登录，navigateTo 会跳走；如果跳转失败，用户至少能看到登录表单。
const authChecked = ref(false)

const mode = computed<AuthMode>(() => {
  if (twoFactorInfo.ticketId) {
    return 'two-factor'
  }
  const raw = typeof route.query.mode === 'string' ? route.query.mode : 'login'
  return raw === 'register' || raw === 'forgot' ? raw : 'login'
})

const modeTitle = computed(() => {
  switch (mode.value) {
    case 'register':
      if (registerStep.value === 'verify') {
        return t('title.verifyEmail')
      }
      if (registerStep.value === 'profile') {
        return t('title.createAccount')
      }
      if (registerStep.value === 'interests') {
        return t('title.selectInterests')
      }
      if (registerStep.value === 'circles') {
        return t('title.recommendedCircles')
      }
      return t('title.register')
    case 'forgot':
      if (forgotStep.value === 'verify') {
        return t('title.verifyEmail')
      }
      if (forgotStep.value === 'password') {
        return t('title.setNewPassword')
      }
      return t('title.resetPassword')
    case 'two-factor': return t('title.twoFactor')
    default: return t('title.login')
  }
})

const policyBase = computed(() => {
  const base = runtimeConfig.public.policyBase as string
  return base || ''
})

const oauthEnabled = computed(() => ({
  github: auth.bootstrap?.oauthProviders.github ?? false,
  google: auth.bootstrap?.oauthProviders.google ?? false,
}))

const oauthLoginUrl = computed(() => ({
  github: buildOAuthStartUrl(runtimeConfig.public.gatewayApiBase, {
    provider: 'github',
    returnTo: route.fullPath,
  }),
  google: buildOAuthStartUrl(runtimeConfig.public.gatewayApiBase, {
    provider: 'google',
    returnTo: route.fullPath,
  }),
}))

// ── Browser cooldown (localStorage) ──
const COOLDOWN_STORAGE_KEY = 'gj-email-cooldown'

function readBrowserCooldown(email: string): number {
  if (!import.meta.client) {
    return 0
  }
  try {
    const raw = localStorage.getItem(COOLDOWN_STORAGE_KEY)
    if (!raw) {
      return 0
    }
    const map = JSON.parse(raw) as Record<string, number>
    const ts = map[email.toLowerCase()]
    if (!ts) {
      return 0
    }
    const elapsed = Math.floor((Date.now() - ts) / 1000)
    const remaining = 60 - elapsed
    return remaining > 0 ? remaining : 0
  }
  catch {
    return 0
  }
}

function writeBrowserCooldown(email: string) {
  if (!import.meta.client) {
    return
  }
  try {
    let map: Record<string, number> = {}
    const raw = localStorage.getItem(COOLDOWN_STORAGE_KEY)
    if (raw) {
      map = JSON.parse(raw) as Record<string, number>
    }
    map[email.toLowerCase()] = Date.now()
    localStorage.setItem(COOLDOWN_STORAGE_KEY, JSON.stringify(map))
  }
  catch {
    // ignore
  }
}

function startResendTimer(seconds: number) {
  stopResendTimer()
  resendCooldown.value = seconds
  resendTimer = setInterval(() => {
    resendCooldown.value--
    if (resendCooldown.value <= 0) {
      stopResendTimer()
    }
  }, 1000)
}

function stopResendTimer() {
  if (resendTimer) {
    clearInterval(resendTimer)
    resendTimer = null
  }
  resendCooldown.value = 0
}

function formatCooldown(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

// ── Mode switching ──
function setMode(nextMode: Exclude<AuthMode, 'two-factor'>) {
  message.value = ''
  twoFactorInfo.ticketId = ''
  twoFactorInfo.emailMasked = ''
  twoFactorInfo.expiresAt = ''
  if (nextMode === 'register') {
    registerStep.value = 'email'
    stopResendTimer()
  }
  if (nextMode === 'forgot') {
    forgotStep.value = 'account'
    stopResendTimer()
  }
  void navigateTo({
    path: '/login',
    query: {
      ...(nextMode === 'login' ? {} : { mode: nextMode }),
      ...(route.query.redirect ? { redirect: route.query.redirect as string } : {}),
    },
  })
}

function applyTwoFactorPayload(payload: {
  emailMasked: string
  expiresAt: string
  ticketId: string
}) {
  twoFactorInfo.emailMasked = payload.emailMasked
  twoFactorInfo.expiresAt = payload.expiresAt
  twoFactorInfo.ticketId = payload.ticketId
  twoFactorForm.code = ''
}

// ── Send email code ──
async function sendRegisterCode() {
  // Browser cooldown check
  const browserRemaining = readBrowserCooldown(registerForm.email)
  if (browserRemaining > 0) {
    startResendTimer(browserRemaining)
    message.value = t('common.cooldownWait', { time: formatCooldown(browserRemaining) })
    return
  }

  sendingCode.value = 'register'
  message.value = ''
  try {
    const response = await sendEmailCode(runtimeConfig.public.gatewayApiBase, {
      email: registerForm.email,
      purpose: 'register',
    })
    registerForm.verificationTicketId = response.ticketId
    registerForm.emailMasked = response.emailMasked
    message.value = ''

    // Set browser cooldown
    writeBrowserCooldown(registerForm.email)
    startResendTimer(60)

    // Move to verify step
    registerStep.value = 'verify'
  }
  catch (error) {
    message.value = auth.normalizeAuthError(error)
    // If server says too frequent, sync browser cooldown
    if (message.value.includes('频繁')) {
      writeBrowserCooldown(registerForm.email)
      startResendTimer(60)
    }
  }
  finally {
    sendingCode.value = ''
  }
}

async function resendRegisterCode() {
  if (resendCooldown.value > 0) {
    return
  }
  await sendRegisterCode()
}

async function sendForgotCode() {
  const browserRemaining = readBrowserCooldown(forgotForm.account)
  if (browserRemaining > 0) {
    startResendTimer(browserRemaining)
    message.value = t('common.cooldownWait', { time: formatCooldown(browserRemaining) })
    return
  }

  sendingCode.value = 'forgot'
  message.value = ''
  try {
    const response = await sendEmailCode(runtimeConfig.public.gatewayApiBase, {
      account: forgotForm.account,
      purpose: 'forgot_password',
    })
    forgotForm.verificationTicketId = response.ticketId
    forgotForm.emailMasked = response.emailMasked
    message.value = ''

    writeBrowserCooldown(forgotForm.account)
    startResendTimer(60)

    forgotStep.value = 'verify'
  }
  catch (error) {
    message.value = auth.normalizeAuthError(error)
    if (message.value.includes('频繁')) {
      writeBrowserCooldown(forgotForm.account)
      startResendTimer(60)
    }
  }
  finally {
    sendingCode.value = ''
  }
}

async function resendForgotCode() {
  if (resendCooldown.value > 0) {
    return
  }
  await sendForgotCode()
}

// ── Submit handlers ──
async function submitLogin() {
  submitting.value = true
  message.value = ''
  try {
    const response = await auth.login({
      account: loginForm.account,
      password: loginForm.password,
    })
    if (response.requiresTwoFactor) {
      applyTwoFactorPayload(response)
      message.value = t('twoFactor.sentMessage', { email: response.emailMasked })
      return
    }

    pendingAnonymousToken.value = response.anonymousToken ?? null
    finishRedirect()
  }
  catch (error) {
    // 迁移用户需要重置密码 → 自动跳转到忘记密码流程
    const errorData = error && typeof error === 'object' && 'data' in error
      ? (error as { data?: { error?: string } }).data
      : undefined
    if (errorData?.error === 'PASSWORD_RESET_REQUIRED') {
      forgotForm.account = loginForm.account
      navigateTo({ query: { ...route.query, mode: 'forgot' } })
      message.value = auth.normalizeAuthError(error)
      return
    }
    message.value = auth.normalizeAuthError(error)
  }
  finally {
    submitting.value = false
  }
}

function submitRegisterEmail() {
  message.value = ''
  sendRegisterCode()
}

function submitRegisterVerify() {
  if (!registerForm.verificationCode) {
    message.value = t('common.enterCode')
    return
  }
  message.value = ''
  registerStep.value = 'profile'
}

async function submitRegisterProfile() {
  submitting.value = true
  message.value = ''
  try {
    const response = await auth.register({
      email: registerForm.email,
      nickname: registerForm.nickname || undefined,
      password: registerForm.password,
      username: registerForm.username,
      verificationCode: registerForm.verificationCode,
      verificationTicketId: registerForm.verificationTicketId,
    })

    if (response.requiresTwoFactor) {
      applyTwoFactorPayload(response)
      return
    }

    // 保存匿名 token，onboarding 结束后 finishRedirect 会带上
    pendingAnonymousToken.value = response.anonymousToken ?? null

    // 注册成功 → 进入兴趣选择引导
    enterOnboardingInterests()
  }
  catch (error) {
    message.value = auth.normalizeAuthError(error)
  }
  finally {
    submitting.value = false
  }
}

function submitForgotAccount() {
  message.value = ''
  sendForgotCode()
}

function submitForgotVerify() {
  if (!forgotForm.verificationCode) {
    message.value = t('common.enterCode')
    return
  }
  message.value = ''
  forgotStep.value = 'password'
}

async function submitForgotPassword() {
  submitting.value = true
  message.value = ''
  try {
    const response = await auth.forgotPassword({
      account: forgotForm.account,
      password: forgotForm.password,
      verificationCode: forgotForm.verificationCode,
      verificationTicketId: forgotForm.verificationTicketId,
    })
    await navigateTo({
      path: '/login',
      query: {
        ...(route.query.redirect ? { redirect: route.query.redirect as string } : {}),
        notice: response.success ? 'password-reset-success' : 'password-reset-failed',
      },
    })
  }
  catch (error) {
    message.value = auth.normalizeAuthError(error)
  }
  finally {
    submitting.value = false
  }
}

async function submitTwoFactor() {
  submitting.value = true
  message.value = ''
  try {
    const response = await auth.completeTwoFactorLogin({
      code: twoFactorForm.code,
      ticketId: twoFactorInfo.ticketId,
    })
    pendingAnonymousToken.value = response.anonymousToken ?? null
    finishRedirect()
  }
  catch (error) {
    message.value = auth.normalizeAuthError(error)
  }
  finally {
    submitting.value = false
  }
}

// ── Onboarding handlers ──
async function enterOnboardingInterests() {
  message.value = ''
  registerStep.value = 'interests'
  onboardingLoading.value = true
  try {
    const baseURL = runtimeConfig.public.gatewayApiBase
    const [industries, regions] = await Promise.all([
      fetchOnboardingIndustries(baseURL),
      fetchOnboardingRegions(baseURL),
    ])
    onboardingIndustries.value = industries
    onboardingRegions.value = regions
  }
  catch {
    onboardingIndustries.value = []
    onboardingRegions.value = []
  }
  finally {
    onboardingLoading.value = false
  }
}

function toggleIndustry(slug: string) {
  if (selectedIndustrySlugs.has(slug)) {
    selectedIndustrySlugs.delete(slug)
  }
  else {
    selectedIndustrySlugs.add(slug)
  }
}

function toggleRegion(slug: string) {
  if (selectedRegionSlugs.has(slug)) {
    selectedRegionSlugs.delete(slug)
  }
  else {
    selectedRegionSlugs.add(slug)
  }
}

async function submitInterests() {
  message.value = ''
  registerStep.value = 'circles'
  onboardingCirclesLoading.value = true
  try {
    const baseURL = runtimeConfig.public.gatewayApiBase
    const filters: { industry?: string, region?: string } = {}
    const firstIndustry = [...selectedIndustrySlugs][0]
    const firstRegion = [...selectedRegionSlugs][0]
    if (firstIndustry) {
      filters.industry = firstIndustry
    }
    if (firstRegion) {
      filters.region = firstRegion
    }

    // 先按选中的行业/地区过滤
    let circles = await fetchOnboardingCircles(baseURL, filters)

    // 过滤结果为空时，去掉条件获取所有活跃圈子
    if (circles.length === 0 && (filters.industry || filters.region)) {
      circles = await fetchOnboardingCircles(baseURL)
    }

    onboardingCircles.value = circles
  }
  catch {
    onboardingCircles.value = []
  }
  finally {
    onboardingCirclesLoading.value = false
  }

  // 没有推荐圈子 → 直接保存偏好并跳转
  if (onboardingCircles.value.length === 0) {
    await saveAndFinish()
  }
}

async function handleJoinCircle(slug: string) {
  if (joiningCircleSlugs.has(slug) || joinedCircleSlugs.has(slug)) {
    return
  }
  joiningCircleSlugs.add(slug)
  try {
    await joinOnboardingCircle(runtimeConfig.public.gatewayApiBase, slug)
    joinedCircleSlugs.add(slug)
  }
  catch {
    // 静默处理
  }
  finally {
    joiningCircleSlugs.delete(slug)
  }
}

async function saveAndFinish() {
  if (selectedIndustrySlugs.size > 0 || selectedRegionSlugs.size > 0) {
    try {
      const timeout = new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), 6000))
      await Promise.race([
        saveOnboardingPreferences(runtimeConfig.public.gatewayApiBase, {
          industrySlugs: [...selectedIndustrySlugs],
          regionSlugs: [...selectedRegionSlugs],
        }),
        timeout,
      ])
    }
    catch {
      // 静默处理，不阻塞跳转
    }
  }
  finishRedirect()
}

function skipOnboarding() {
  finishRedirect()
}

function appendAnonymousTokenToUrl(url: string): string {
  if (!pendingAnonymousToken.value)
    return url
  const encoded = btoa(JSON.stringify(pendingAnonymousToken.value))
  const separator = url.includes('#') ? '&' : '#'
  return `${url}${separator}gj_anon=${encoded}`
}

function finishRedirect() {
  const target = appendAnonymousTokenToUrl(redirectTarget.value)
  if (EXTERNAL_URL_PATTERN.test(target)) {
    window.location.href = target
  }
  else {
    navigateTo(target)
  }
}

function forgotGoBack() {
  message.value = ''
  if (forgotStep.value === 'password') {
    forgotStep.value = 'verify'
  }
  else if (forgotStep.value === 'verify') {
    forgotStep.value = 'account'
  }
  else {
    setMode('login')
  }
}

function registerGoBack() {
  message.value = ''
  if (registerStep.value === 'circles') {
    registerStep.value = 'interests'
  }
  else if (registerStep.value === 'profile') {
    registerStep.value = 'verify'
  }
  else if (registerStep.value === 'verify') {
    registerStep.value = 'email'
  }
  else {
    setMode('login')
  }
}

function resolveOAuthErrorMessage(errorCode: string, provider: string) {
  const providerName = provider === 'google' ? 'Google' : provider === 'github' ? 'GitHub' : provider
  switch (errorCode) {
    case 'OAUTH_CONFLICT':
      return t('oauth.errorConflict', { provider: providerName })
    case 'OAUTH_EMAIL_REQUIRED':
      return t('oauth.errorEmailRequired', { provider: providerName })
    case 'ACCOUNT_UNAVAILABLE':
      return t('oauth.errorAccountUnavailable')
    default:
      return t('oauth.errorGeneric', { provider: providerName })
  }
}

function syncOauthStateFromRoute() {
  const oauthError = typeof route.query.oauthError === 'string' ? route.query.oauthError : ''
  if (oauthError) {
    const provider = typeof route.query.oauthProvider === 'string' ? route.query.oauthProvider : ''
    message.value = resolveOAuthErrorMessage(oauthError, provider)
    return
  }

  const oauthStatus = typeof route.query.oauthStatus === 'string' ? route.query.oauthStatus : ''
  if (oauthStatus === 'two-factor' && typeof route.query.ticketId === 'string') {
    applyTwoFactorPayload({
      emailMasked: t('twoFactor.oauthEmailMask'),
      expiresAt: '',
      ticketId: route.query.ticketId,
    })
    message.value = t('twoFactor.oauthMessage')
    return
  }

  if (oauthStatus === 'success' && isLoggedIn.value) {
    void navigateTo(redirectTarget.value)
    return
  }

  const notice = typeof route.query.notice === 'string' ? route.query.notice : ''
  if (notice === 'password-reset-success') {
    message.value = t('common.passwordResetSuccess')
  }
}

watch(() => route.fullPath, () => {
  syncOauthStateFromRoute()
})

onMounted(() => {
  initTheme()
  initLocale()

  // 加载 bootstrap 配置（获取 oauthProviders 可用状态）
  auth.ensureLoaded()

  // 先标记 authChecked = true，确保不会无限转圈
  authChecked.value = true

  // 已登录则跳转到目标页；跳转失败也不影响——用户可见登录表单
  if (isLoggedIn.value) {
    // 如果 redirect 是 '/'（来自社区 SSR 渲染的链接，origin 为空导致的残缺 URL），
    // 直接跳 /settings 避免 / → /settings 二次跳转
    const target = redirectTarget.value === '/' ? '/settings' : redirectTarget.value
    navigateTo(target, { external: EXTERNAL_URL_PATTERN.test(target) })
  }
  else {
    syncOauthStateFromRoute()
  }

  if (import.meta.client) {
    document.addEventListener('click', (e) => {
      if (!(e.target as HTMLElement).closest('.login-lang-dropdown')) {
        showLangMenu.value = false
      }
    })
  }
})

onUnmounted(() => {
  stopResendTimer()
})
</script>

<template>
  <div class="login-page">
    <!-- Background pattern -->
    <div class="login-bg" aria-hidden="true" />

    <!-- Header -->
    <header class="login-header">
      <NuxtLink to="/" class="flex items-center gap-2.5">
        <img src="/logo.svg" alt="GoodJob.Guide" class="h-9 w-9">
        <span class="gj-brand-en text-lg tracking-wide">GoodJob.Guide</span>
      </NuxtLink>

      <div class="flex items-center gap-1">
        <!-- Language selector -->
        <div class="login-lang-dropdown relative">
          <button
            type="button"
            class="flex h-9 items-center gap-1 rounded px-2 text-xs text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-hover)] hover:text-[var(--gj-text)]"
            @click="showLangMenu = !showLangMenu"
          >
            <i class="fa-solid fa-globe text-[12px]" />
            <span class="hidden sm:inline">{{ supportedLocales.find(l => l.code === locale)?.label }}</span>
          </button>
          <div
            v-if="showLangMenu"
            class="absolute right-0 top-full z-50 mt-1 min-w-[140px] rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] bg-[var(--gj-panel)] py-1 shadow-[var(--gj-shadow-lg)]"
          >
            <button
              v-for="lang in supportedLocales" :key="lang.code" type="button"
              class="flex w-full items-center px-3 py-1.5 text-left text-xs transition-colors"
              :class="lang.code === locale ? 'text-[var(--gj-primary)]' : 'text-[var(--gj-text)] hover:bg-[var(--gj-hover)]'"
              @click="selectLocale(lang.code)"
            >
              {{ lang.label }}
            </button>
          </div>
        </div>

        <!-- Theme toggle -->
        <button
          type="button"
          class="flex h-9 w-9 items-center justify-center rounded text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-hover)] hover:text-[var(--gj-text)]"
          :title="themeTitle" @click="toggleTheme"
        >
          <i :class="themeIcon" class="text-[13px]" />
        </button>
      </div>
    </header>

    <!-- Card -->
    <main class="login-main">
      <!-- Checking auth state -->
      <div v-if="!authChecked" class="login-card">
        <div class="flex flex-col items-center gap-4 py-10">
          <svg class="h-7 w-7 animate-spin text-[var(--gj-primary)]" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" />
            <path
              class="opacity-75" fill="currentColor"
              d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 0 1 4 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <p class="text-sm text-[var(--gj-muted)]">
            {{ t('common.checkingAuth') }}
          </p>
        </div>
      </div>

      <div v-else class="login-card">
        <!-- Back button for sub-steps -->
        <div
          v-if="(mode === 'register' && registerStep !== 'email' && registerStep !== 'interests') || (mode === 'forgot' && forgotStep !== 'account')"
          class="mb-4 flex items-center"
        >
          <button
            type="button" class="text-[var(--gj-muted)] hover:text-[var(--gj-text)]"
            @click="mode === 'forgot' ? forgotGoBack() : registerGoBack()"
          >
            <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
            </svg>
          </button>
        </div>

        <!-- Brand + title -->
        <div class="text-center">
          <div class="gj-brand-en text-[22px]">
            GoodJob.Guide
          </div>
          <h1 class="mt-1 text-[13px] text-[var(--gj-muted)]">
            {{ modeTitle }}
          </h1>
        </div>

        <!-- Terms notice (login / register-email only) -->
        <p
          v-if="mode === 'login' || (mode === 'register' && registerStep === 'email')"
          class="mt-2.5 text-center text-xs leading-5 text-[var(--gj-muted)]"
        >
          {{ t('terms.notice') }}
          <a :href="`${policyBase}/terms`" target="_blank" class="text-[var(--gj-primary)] hover:underline">{{
            t('terms.termsLink') }}</a>
          {{ t('terms.and') }}
          <a :href="`${policyBase}/privacy`" target="_blank" class="text-[var(--gj-primary)] hover:underline">{{
            t('terms.privacyLink') }}</a>{{ t('terms.period') }}
        </p>

        <!-- Verify step subtitle -->
        <p
          v-if="mode === 'register' && registerStep === 'verify'"
          class="mt-2.5 text-center text-sm text-[var(--gj-muted)]"
        >
          {{ t('register.codeDesc', { email: registerForm.emailMasked || registerForm.email }) }}
        </p>

        <!-- Notifications -->
        <div
          v-if="message" class="mt-4 rounded-[var(--gj-radius-sm)] border px-4 py-2.5 text-sm" :class="message.includes('失败') || message.includes('错误') || message.includes('非法') || message.includes('已被') || message.includes('上限') || message.includes('failed') || message.includes('error') || message.includes('invalid') || message.includes('blocked')
            ? 'border-[var(--gj-danger)] bg-[var(--gj-danger-light)] text-[var(--gj-danger-text)]'
            : 'border-[var(--gj-border)] bg-[var(--gj-elevated)] text-[var(--gj-text)]'"
        >
          {{ message }}
        </div>

        <!-- ═══ LOGIN MODE ═══ -->
        <LoginStep
          v-if="mode === 'login'" v-model:form="loginForm" :show-password="showPassword"
          :submitting="submitting" :oauth-enabled="oauthEnabled" :oauth-urls="oauthLoginUrl" @submit="submitLogin" @set-mode="setMode"
          @update:show-password="showPassword = $event"
        />

        <!-- ═══ REGISTER MODE ═══ -->
        <template v-else-if="mode === 'register'">
          <LoginRegisterStep
            v-if="registerStep === 'email' || registerStep === 'verify' || registerStep === 'profile'"
            v-model:form="registerForm" :step="registerStep" :sending-code="sendingCode" :submitting="submitting"
            :resend-cooldown="resendCooldown" :oauth-enabled="oauthEnabled" :oauth-urls="oauthLoginUrl" :format-cooldown="formatCooldown"
            @submit-email="submitRegisterEmail" @submit-verify="submitRegisterVerify"
            @submit-profile="submitRegisterProfile" @resend-code="resendRegisterCode" @set-mode="setMode"
          />

          <LoginOnboardingStep
            v-else :step="(registerStep as ('interests' | 'circles'))" :loading="onboardingLoading"
            :circles-loading="onboardingCirclesLoading" :industries="onboardingIndustries" :regions="onboardingRegions"
            :circles="onboardingCircles" :selected-industries="selectedIndustrySlugs"
            :selected-regions="selectedRegionSlugs" :joining-slugs="joiningCircleSlugs"
            :joined-slugs="joinedCircleSlugs" @toggle-industry="toggleIndustry" @toggle-region="toggleRegion"
            @submit-interests="submitInterests" @join-circle="handleJoinCircle" @save-and-finish="saveAndFinish"
            @skip="skipOnboarding"
          />
        </template>

        <!-- ═══ FORGOT MODE ═══ -->
        <LoginForgotStep
          v-else-if="mode === 'forgot'" v-model:form="forgotForm" :step="forgotStep"
          :sending-code="sendingCode" :submitting="submitting" :resend-cooldown="resendCooldown"
          :format-cooldown="formatCooldown" @submit-account="submitForgotAccount" @submit-verify="submitForgotVerify"
          @submit-password="submitForgotPassword" @resend-code="resendForgotCode" @set-mode="setMode"
        />

        <!-- ═══ TWO-FACTOR MODE ═══ -->
        <LoginTwoFactorStep
          v-else v-model:form="twoFactorForm" :info="twoFactorInfo" :submitting="submitting"
          @submit="submitTwoFactor" @set-mode="setMode"
        />
      </div>
    </main>
  </div>
</template>

<style>
.login-page {
  position: relative;
  min-height: 100dvh;
  background-color: var(--gj-bg);
  overflow: hidden;
}

/* ── Scattered icons background pattern ── */
.login-bg {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
}

.login-bg::before {
  content: '';
  position: absolute;
  inset: -10%;
  opacity: 0.07;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='700' fill='%2389a89a'%3E%3Cpath d='M65 55c0-8 6.5-14.5 14.5-14.5h41c8 0 14.5 6.5 14.5 14.5v24c0 8-6.5 14.5-14.5 14.5H95l-12 11v-11h-3.5C71.5 93.5 65 87 65 79z' transform='rotate(-8 100 70)'/%3E%3Crect x='310' y='30' width='48' height='36' rx='6' transform='rotate(5 334 48)'/%3E%3Crect x='322' y='22' width='24' height='12' rx='4' fill='none' stroke='%2389a89a' stroke-width='2.5' transform='rotate(5 334 28)'/%3E%3Cpath d='M600 65l8 16 18 3-13 12 3 18-16-8-16 8 3-18-13-12 18-3z' transform='rotate(12 608 82)'/%3E%3Crect x='720' y='100' width='36' height='46' rx='5' transform='rotate(-6 738 123)'/%3E%3Cline x1='728' y1='114' x2='748' y2='114' stroke='%23060d0a' stroke-width='2' transform='rotate(-6 738 114)'/%3E%3Cline x1='728' y1='122' x2='744' y2='122' stroke='%23060d0a' stroke-width='2' transform='rotate(-6 736 122)'/%3E%3Cline x1='728' y1='130' x2='740' y2='130' stroke='%23060d0a' stroke-width='2' transform='rotate(-6 734 130)'/%3E%3Ccircle cx='170' cy='210' r='22' fill='none' stroke='%2389a89a' stroke-width='2.5' transform='rotate(15 170 210)'/%3E%3Cpath d='M170 195l5 12-5 3-5-3z' transform='rotate(15 170 210)'/%3E%3Ccircle cx='460' cy='185' r='12' transform='rotate(-10 460 185)'/%3E%3Cpath d='M440 218c0-11 9-20 20-20s20 9 20 20' fill='none' stroke='%2389a89a' stroke-width='2.5' transform='rotate(-10 460 210)'/%3E%3Crect x='640' y='230' width='44' height='44' rx='12' transform='rotate(8 662 252)'/%3E%3Cpath d='M30 340c0-5 4-9 9-9h24c5 0 9 4 9 9v15c0 5-4 9-9 9H48l-7 7v-7h-2c-5 0-9-4-9-9z' transform='rotate(6 51 350)'/%3E%3Crect x='270' y='310' width='8' height='30' rx='2' transform='rotate(-4 274 325)'/%3E%3Crect x='284' y='300' width='8' height='40' rx='2' transform='rotate(-4 288 320)'/%3E%3Crect x='298' y='315' width='8' height='25' rx='2' transform='rotate(-4 302 328)'/%3E%3Crect x='312' y='290' width='8' height='50' rx='2' transform='rotate(-4 316 315)'/%3E%3Ccircle cx='530' cy='350' r='20' fill='none' stroke='%2389a89a' stroke-width='2.5'/%3E%3Cellipse cx='530' cy='350' rx='10' ry='20' fill='none' stroke='%2389a89a' stroke-width='1.5'/%3E%3Cline x1='510' y1='350' x2='550' y2='350' stroke='%2389a89a' stroke-width='1.5'/%3E%3Ccircle cx='710' cy='380' r='15' fill='none' stroke='%2389a89a' stroke-width='2.5' transform='rotate(20 710 380)'/%3E%3Cline x1='721' y1='391' x2='735' y2='405' stroke='%2389a89a' stroke-width='3' stroke-linecap='round' transform='rotate(20 710 380)'/%3E%3Cpath d='M100 490c2-8 8-14 14-14h5v32h-5c-3 0-6-1-8-3l-6-8c-2-2-1-5 0-7z' transform='rotate(-12 114 497)'/%3E%3Crect x='120' y='478' width='20' height='30' rx='4' transform='rotate(-12 130 493)'/%3E%3Cpath d='M370 460l-8 18h12l-8 22 20-24h-12l8-16z' transform='rotate(8 374 480)'/%3E%3Cpath d='M590 480c-6-6-16-6-22 0l-3 3-3-3c-6-6-16-6-22 0-6 6-6 16 0 22l25 22 25-22c6-6 6-16 0-22z' transform='rotate(-5 565 497) scale(0.7)' transform-origin='565 497'/%3E%3Ccircle cx='740' cy='510' r='18' fill='none' stroke='%2389a89a' stroke-width='2.5'/%3E%3Cpath d='M730 510l6 6 14-14' fill='none' stroke='%2389a89a' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M220 560c0-14 11-25 25-25s25 11 25 25c0 20-25 40-25 40s-25-20-25-40z'/%3E%3Ccircle cx='245' cy='558' r='8' fill='%23060d0a'/%3E%3Cpath d='M440 545c8-3 18-3 26 0v40c-8-3-18-3-26 0v-40z'/%3E%3Cpath d='M466 545c8-3 18-3 26 0v40c-8-3-18-3-26 0v-40z'/%3E%3Cpath d='M640 570c0-6 5-11 11-11h14c6 0 11 5 11 11v10c0 6-5 11-11 11h-8l-6 6v-6h-0c-6 0-11-5-11-11z'/%3E%3Cpath d='M680 570c0-6 5-11 11-11h14c6 0 11 5 11 11v10c0 6-5 11-11 11h-8l-6 6v-6h-0c-6 0-11-5-11-11z'/%3E%3Cpath d='M60 640l20-10 20 10v25c0 10-8 20-20 25-12-5-20-15-20-25z' fill='none' stroke='%2389a89a' stroke-width='2.5'/%3E%3Cpath d='M330 650c12-12 32-12 44 0' fill='none' stroke='%2389a89a' stroke-width='2.5' stroke-linecap='round'/%3E%3Cpath d='M340 660c6-6 18-6 24 0' fill='none' stroke='%2389a89a' stroke-width='2.5' stroke-linecap='round'/%3E%3Ccircle cx='352' cy='668' r='3'/%3E%3C/svg%3E");
  background-size: 800px 700px;
}

/* ── Header ── */
.login-header {
  position: relative;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 28px;
}

/* ── Main ── */
.login-main {
  position: relative;
  z-index: 10;
  display: flex;
  justify-content: center;
  padding: 0 16px 60px;
}

/* ── Card ── */
.login-card {
  width: 100%;
  max-width: 440px;
  background: var(--gj-panel);
  border-radius: var(--gj-radius-lg);
  padding: 32px;
  box-shadow: var(--gj-shadow-lg);
}

@media (max-width: 480px) {
  .login-card {
    padding: 24px 20px;
    border-radius: var(--gj-radius-lg);
  }
}

/* ── OAuth buttons ── */
.login-oauth-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  height: 40px;
  border-radius: var(--gj-radius-sm);
  border: 1px solid var(--gj-border);
  background: none;
  font-size: 13px;
  font-weight: 500;
  color: var(--gj-text);
  transition: background-color 0.15s;
  cursor: pointer;
  text-decoration: none;
}

.login-oauth-btn:hover {
  background: var(--gj-hover);
}

/* ── Divider ── */
.login-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 20px 0;
  font-size: 12px;
  color: var(--gj-muted);
}

.login-divider::before,
.login-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--gj-divider);
}

/* ── Input ── */
.login-input {
  width: 100%;
  padding: 10px 14px;
  border-radius: var(--gj-radius-md);
  border: none;
  background: var(--gj-elevated);
  color: var(--gj-text);
  font-size: 14px;
  outline: none;
  transition: box-shadow 0.15s;
}

.login-input:focus {
  box-shadow: 0 0 0 2px var(--gj-primary);
}

.login-input::placeholder {
  color: var(--gj-muted);
  opacity: 0.6;
}

.login-input-code {
  text-align: center;
  letter-spacing: 4px;
  font-size: 18px;
  font-weight: 600;
}

/* ── Submit button ── */
.login-submit-btn {
  width: 100%;
  padding: 10px 28px;
  border-radius: var(--gj-radius-md);
  border: none;
  background: var(--gj-primary);
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s, transform 0.15s;
}

.login-submit-btn:hover:not(:disabled) {
  background: var(--gj-primary-dark);
}

.login-submit-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  transform: none;
}

/* ── Secondary / link buttons ── */
.login-secondary-btn {
  padding: 8px 16px;
  border-radius: var(--gj-radius-md);
  border: 1px solid var(--gj-border);
  background: none;
  color: var(--gj-text);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s;
}

.login-secondary-btn:hover:not(:disabled) {
  background: var(--gj-hover);
}

.login-secondary-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.login-link-btn {
  color: var(--gj-primary);
  font-size: 13px;
  font-weight: 600;
  background: none;
  border: none;
  cursor: pointer;
}

.login-link-btn:hover {
  text-decoration: underline;
}

/* ── Onboarding chips ── */
.onboarding-chip {
  padding: 4px 10px;
  border-radius: var(--gj-radius-sm);
  border: none;
  background: var(--gj-chip);
  color: var(--gj-text);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s, color 0.15s;
}

.onboarding-chip:hover {
  background: var(--gj-hover);
}

.onboarding-chip--active {
  background: var(--gj-primary-lighter);
  color: var(--gj-primary-dark);
}

/* ── Onboarding circle card ── */
.onboarding-circle-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: var(--gj-radius-md);
  border: 1px solid var(--gj-border);
  background: var(--gj-elevated);
}

/* ── Join button ── */
.onboarding-join-btn {
  flex-shrink: 0;
  padding: 5px 14px;
  border-radius: var(--gj-radius-full);
  border: 1px solid var(--gj-primary);
  background: transparent;
  color: var(--gj-primary);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s, color 0.15s;
}

.onboarding-join-btn:hover:not(:disabled) {
  background: var(--gj-primary);
  color: white;
}

.onboarding-join-btn--joined {
  border-color: var(--gj-border);
  color: var(--gj-muted);
  cursor: default;
}

.onboarding-join-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
