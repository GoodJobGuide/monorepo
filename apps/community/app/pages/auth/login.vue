<script setup lang="ts">
definePageMeta({
  layout: false,
})

const runtimeConfig = useRuntimeConfig()
const route = useRoute()
const auth = useCommunityAuth()
const { t } = useCommunityI18n()

const authCenterBase = runtimeConfig.public.authCenterBase as string

function buildAuthCenterUrl(mode?: string) {
  const redirectPath = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
    ? route.query.redirect
    : '/'
  const communityOrigin = import.meta.client ? window.location.origin : ''
  const redirectUrl = `${communityOrigin}${redirectPath}`

  const url = new URL('/login', authCenterBase)
  url.searchParams.set('redirect', redirectUrl)
  if (mode) {
    url.searchParams.set('mode', mode)
  }
  return url.toString()
}

if (import.meta.client && auth.isLoggedIn.value) {
  const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
    ? route.query.redirect
    : '/'
  await navigateTo(redirect, { replace: true })
}

if (import.meta.client) {
  window.location.href = buildAuthCenterUrl(
    typeof route.query.mode === 'string' ? route.query.mode : undefined,
  )
}
</script>

<template>
  <div class="flex min-h-[100dvh] items-center justify-center bg-[var(--gj-bg)] text-[var(--gj-text)]">
    <div class="text-center">
      <div class="mb-6 flex items-center justify-center gap-2">
        <img src="/logo.svg" alt="GoodJob.Guide" class="h-9 w-9 rounded-[var(--gj-radius-sm)]">
        <span class="gj-brand-en text-2xl font-bold tracking-tight">GoodJob.Guide</span>
      </div>
      <p class="text-sm text-[var(--gj-muted)]">
        {{ t('authLogin.redirecting') }}
      </p>
    </div>
  </div>
</template>
