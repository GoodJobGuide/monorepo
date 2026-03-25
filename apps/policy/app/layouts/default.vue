<script setup lang="ts">
import { readSharedPreference, writeSharedPreference } from '@goodjob/ui/shared-preferences'
import { supportedLocales } from '../utils/policy-center'

const { locale, setLocale, initLocale } = useLocale()
const { documents, ui } = usePolicy()

const route = useRoute()
const runtimeConfig = useRuntimeConfig()
const communityBase = runtimeConfig.public.communityBase as string

function isTabActive(tabPath: string) {
  if (tabPath === '/')
    return route.path === '/'
  return route.path === tabPath
}

const currentDoc = computed(() => documents.value.find(d => d.path === route.path) ?? null)
const sidebarSections = computed(() => currentDoc.value?.sections ?? [])
const showSidebar = computed(() => sidebarSections.value.length > 0)

// Theme: dark / light, shared via gj-theme localStorage key
const THEME_KEY = 'gj-theme'
const isDark = ref(true)

function applyTheme(dark: boolean, animate = false) {
  if (!import.meta.client)
    return
  if (animate) {
    document.documentElement.classList.add('theme-transitioning')
  }
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
  if (animate) {
    setTimeout(() => document.documentElement.classList.remove('theme-transitioning'), 400)
  }
}

function toggleTheme() {
  isDark.value = !isDark.value
  applyTheme(isDark.value, true)
  writeSharedPreference(THEME_KEY, isDark.value ? 'dark' : 'light')
}

// Language dropdown
const showLangMenu = ref(false)

function selectLocale(code: typeof locale.value) {
  setLocale(code)
  showLangMenu.value = false
}

onMounted(() => {
  // Theme init — read from shared cookie/localStorage, fallback to browser preference
  const saved = readSharedPreference(THEME_KEY)
  if (saved === 'light' || saved === 'dark') {
    isDark.value = saved === 'dark'
  }
  else {
    isDark.value = !window.matchMedia('(prefers-color-scheme: light)').matches
  }
  writeSharedPreference(THEME_KEY, isDark.value ? 'dark' : 'light')
  applyTheme(isDark.value)
  // Locale init
  initLocale()

  if (import.meta.client) {
    document.addEventListener('click', (e) => {
      if (!(e.target as HTMLElement).closest('.relative')) {
        showLangMenu.value = false
      }
    })
  }
})
</script>

<template>
  <div class="flex min-h-screen flex-col bg-[var(--gj-bg)]">
    <!-- Top header bar -->
    <header class="sticky top-0 z-30 border-b border-[var(--gj-divider)] bg-[var(--gj-panel)]">
      <div class="mx-auto w-full max-w-[960px] px-6">
        <!-- Brand row -->
        <div class="flex h-14 items-center justify-between">
          <NuxtLink to="/" class="flex items-center gap-1.5">
            <span class="gj-brand-en text-[18px] leading-none tracking-tight">GoodJob.Guide</span>
            <span class="text-[18px] font-normal text-[var(--gj-text)]">{{ ui.headerSubtitle }}</span>
          </NuxtLink>

          <div class="flex items-center gap-1">
            <!-- Language selector -->
            <div class="relative">
              <button
                type="button"
                class="flex h-9 items-center gap-1 rounded px-2 text-xs text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-hover)] hover:text-[var(--gj-text)]"
                @click="showLangMenu = !showLangMenu"
              >
                <i class="fa-solid fa-globe text-[12px]" />
                <span>{{ supportedLocales.find(l => l.code === locale)?.label }}</span>
              </button>
              <div
                v-if="showLangMenu"
                class="absolute right-0 top-full z-50 mt-1 min-w-[140px] rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] bg-[var(--gj-panel)] py-1 shadow-[var(--gj-shadow-md)]"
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
              :title="ui.themeToggleTitle"
              @click="toggleTheme"
            >
              <i :class="isDark ? 'fa-solid fa-moon' : 'fa-solid fa-sun'" class="text-[13px]" />
            </button>

            <!-- Back to community -->
            <a
              :href="communityBase"
              class="ml-1 text-sm text-[var(--gj-primary)] transition-opacity hover:opacity-80"
            >
              {{ ui.backToCommunity }}
            </a>
          </div>
        </div>

        <!-- Tab row -->
        <nav class="-mb-px flex overflow-x-auto">
          <NuxtLink
            v-for="tab in ui.tabs"
            :key="tab.path"
            :to="tab.path"
            class="policy-tab"
            :data-active="isTabActive(tab.path)"
          >
            {{ tab.label }}
          </NuxtLink>
        </nav>
      </div>
    </header>

    <!-- Body -->
    <div class="mx-auto w-full max-w-[960px] flex-1 px-6">
      <div class="flex gap-0" :class="showSidebar ? 'lg:gap-12' : ''">
        <!-- Left sidebar (document pages only) -->
        <aside
          v-if="showSidebar"
          class="hidden w-[220px] shrink-0 pt-8 lg:block"
        >
          <nav class="sticky top-[108px]">
            <p class="mb-2 px-4 text-[11px] font-semibold uppercase tracking-wider text-[var(--gj-muted)]">
              {{ ui.sidebarTitle }}
            </p>
            <a
              v-for="(section, idx) in sidebarSections"
              :key="section.title"
              :href="`#section-${idx}`"
              class="policy-sidebar-link"
            >
              {{ section.title }}
            </a>
          </nav>
        </aside>

        <!-- Main content -->
        <main class="min-w-0 flex-1 py-8">
          <slot />
        </main>
      </div>
    </div>

    <!-- Footer -->
    <footer class="border-t border-[var(--gj-divider)]">
      <div class="mx-auto flex w-full max-w-[960px] flex-col items-start gap-4 px-6 py-6 text-xs text-[var(--gj-muted)] sm:flex-row sm:items-center sm:justify-between">
        <div class="flex flex-wrap gap-x-6 gap-y-2">
          <NuxtLink to="/privacy" class="hover:text-[var(--gj-text)]">
            {{ documents.find(d => d.slug === 'privacy')?.title ?? '隐私政策' }}
          </NuxtLink>
          <NuxtLink to="/terms" class="hover:text-[var(--gj-text)]">
            {{ documents.find(d => d.slug === 'terms')?.title ?? '用户协议' }}
          </NuxtLink>
          <NuxtLink to="/community-rules" class="hover:text-[var(--gj-text)]">
            {{ documents.find(d => d.slug === 'community-rules')?.title ?? '社区规则' }}
          </NuxtLink>
        </div>
        <div class="flex items-center gap-4">
          <div class="flex items-center gap-3">
            <a href="https://xhslink.com/m/18vbl8RCeIK" target="_blank" rel="noopener" class="text-[var(--gj-muted)] transition-colors hover:text-[var(--gj-text)]" aria-label="小红书">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2Zm4.08 13.537c-.263.4-.7.637-1.204.637h-1.08l-.372.9a.834.834 0 0 1-.772.518.834.834 0 0 1-.772-.518l-.372-.9H10.1c-.474 0-.883-.2-1.152-.55a1.42 1.42 0 0 1-.215-1.238l.346-1.282H8.07a.75.75 0 0 1-.728-.57.75.75 0 0 1 .358-.838l1.1-.66-.36-1.33a.75.75 0 0 1 .272-.797.75.75 0 0 1 .84-.04l1.1.66 1.1-.66a.75.75 0 0 1 .84.04.75.75 0 0 1 .272.797l-.36 1.33 1.1.66a.75.75 0 0 1 .358.838.75.75 0 0 1-.728.57h-1.01l.347 1.282a1.42 1.42 0 0 1-.215 1.238 1.393 1.393 0 0 1-.474.38h2.794Z" /></svg>
            </a>
            <a href="https://x.com/goodjobguide?s=21" target="_blank" rel="noopener" class="text-[var(--gj-muted)] transition-colors hover:text-[var(--gj-text)]" aria-label="X (Twitter)">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
            </a>
          </div>
          <span class="text-[11px]"><span class="gj-brand-en">GoodJob.Guide</span> &copy; {{ new Date().getFullYear() }}. {{ ui.copyrightText }}</span>
        </div>
      </div>
    </footer>
  </div>
</template>
