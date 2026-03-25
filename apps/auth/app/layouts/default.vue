<script setup lang="ts">
import type { SupportedLocale } from '../composables/useLocale'
import { useAuthCenterStore } from '../stores/auth-center'

const route = useRoute()
const auth = useAuthCenterStore()
const runtimeConfig = useRuntimeConfig()
const { locale, setLocale, initLocale, supportedLocales, t } = useLocale()
const { isDark, toggleTheme, initTheme } = useTheme()

const redirectTarget = computed(() => {
  const raw = typeof route.query.redirect === 'string' ? route.query.redirect : ''
  return raw || '/settings'
})

const currentYear = new Date().getFullYear()

// Language dropdown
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

onMounted(() => {
  initTheme()
  initLocale()

  if (import.meta.client) {
    document.addEventListener('click', (e) => {
      if (!(e.target as HTMLElement).closest('.auth-lang-dropdown')) {
        showLangMenu.value = false
      }
    })
  }
})
</script>

<template>
  <div class="auth-center-bg min-h-screen text-[var(--gj-text)]">
    <header class="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
      <NuxtLink to="/" class="flex min-w-0 items-center gap-3">
        <img src="/logo.svg" alt="GoodJob.Guide" class="h-11 w-11 shrink-0">
        <div class="hidden sm:block">
          <div class="gj-brand-en text-lg">
            GoodJob.Guide
          </div>
          <div class="text-xs font-medium text-[var(--gj-muted)]">
            {{ t('header.subtitle') }}
          </div>
        </div>
      </NuxtLink>

      <div class="flex shrink-0 items-center gap-1 text-sm sm:gap-2">
        <!-- Language selector -->
        <div class="auth-lang-dropdown relative">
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
              v-for="lang in supportedLocales"
              :key="lang.code"
              type="button"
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
          :title="themeTitle"
          @click="toggleTheme"
        >
          <i :class="themeIcon" class="text-[13px]" />
        </button>

        <!-- Nav links -->
        <NuxtLink
          v-if="auth.isLoggedIn"
          to="/settings"
          class="whitespace-nowrap rounded-full border border-[var(--gj-border)] px-3 py-1.5 text-xs font-medium text-[var(--gj-text)] sm:px-4 sm:py-2 sm:text-sm"
        >
          {{ t('header.settingsCenter') }}
        </NuxtLink>
        <NuxtLink
          v-else
          :to="{ path: '/login', query: { redirect: redirectTarget } }"
          class="whitespace-nowrap rounded-full border border-[var(--gj-border)] px-3 py-1.5 text-xs font-medium text-[var(--gj-text)] sm:px-4 sm:py-2 sm:text-sm"
        >
          {{ t('header.login') }}
        </NuxtLink>
        <a
          :href="runtimeConfig.public.communityBase || '#'"
          class="whitespace-nowrap rounded-full bg-[var(--gj-primary-lighter)] px-3 py-1.5 text-xs font-medium text-[var(--gj-primary)] sm:px-4 sm:py-2 sm:text-sm"
        >
          {{ t('header.goToCommunity') }}
        </a>
      </div>
    </header>

    <main class="mx-auto w-full max-w-7xl px-5 pb-10 sm:px-8">
      <slot />
    </main>

    <footer class="mx-auto w-full max-w-7xl px-5 pb-8 pt-10 text-center text-xs text-[var(--gj-muted)] sm:px-8">
      <div class="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
        <a :href="`${runtimeConfig.public.policyBase}/community-rules`" target="_blank" class="hover:text-[var(--gj-text)]">{{ t('footer.communityRules') }}</a>
        <a :href="`${runtimeConfig.public.policyBase}/privacy`" target="_blank" class="hover:text-[var(--gj-text)]">{{ t('footer.privacy') }}</a>
        <a :href="`${runtimeConfig.public.policyBase}/terms`" target="_blank" class="hover:text-[var(--gj-text)]">{{ t('footer.terms') }}</a>
        <a :href="`${runtimeConfig.public.policyBase}/appeal`" target="_blank" class="hover:text-[var(--gj-text)]">{{ t('footer.appeal') }}</a>
        <a :href="runtimeConfig.public.policyBase" target="_blank" class="hover:text-[var(--gj-text)]">{{ t('footer.policyCenter') }}</a>
      </div>
      <div class="mt-3 flex items-center justify-center gap-4">
        <a href="https://xhslink.com/m/18vbl8RCeIK" target="_blank" rel="noopener" class="text-[var(--gj-muted)] transition-colors hover:text-[var(--gj-text)]" aria-label="小红书">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2Zm4.08 13.537c-.263.4-.7.637-1.204.637h-1.08l-.372.9a.834.834 0 0 1-.772.518.834.834 0 0 1-.772-.518l-.372-.9H10.1c-.474 0-.883-.2-1.152-.55a1.42 1.42 0 0 1-.215-1.238l.346-1.282H8.07a.75.75 0 0 1-.728-.57.75.75 0 0 1 .358-.838l1.1-.66-.36-1.33a.75.75 0 0 1 .272-.797.75.75 0 0 1 .84-.04l1.1.66 1.1-.66a.75.75 0 0 1 .84.04.75.75 0 0 1 .272.797l-.36 1.33 1.1.66a.75.75 0 0 1 .358.838.75.75 0 0 1-.728.57h-1.01l.347 1.282a1.42 1.42 0 0 1-.215 1.238 1.393 1.393 0 0 1-.474.38h2.794Z" /></svg>
        </a>
        <a href="https://x.com/goodjobguide?s=21" target="_blank" rel="noopener" class="text-[var(--gj-muted)] transition-colors hover:text-[var(--gj-text)]" aria-label="X (Twitter)">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
        </a>
      </div>
      <div class="mt-2">
        <span class="gj-brand-en">GoodJob.Guide</span>
        &copy; {{ currentYear }}. {{ t('footer.copyright') }}
      </div>
    </footer>
  </div>
</template>
