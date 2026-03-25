import { readSharedPreference, writeSharedPreference } from '@goodjob/ui/shared-preferences'
import { acceptHMRUpdate, defineStore } from 'pinia'

export type CommunityThemeMode = 'dark' | 'light'

const SHARED_THEME_KEY = 'gj-theme'
let _themeVisibilityBound = false

function normalizeThemeMode(value: unknown): CommunityThemeMode {
  return value === 'light' ? 'light' : 'dark'
}

function detectBrowserTheme(): CommunityThemeMode {
  if (import.meta.client && window.matchMedia('(prefers-color-scheme: light)').matches) {
    return 'light'
  }
  return 'dark'
}

function applyThemeToDocument(mode: CommunityThemeMode, animate = false) {
  if (!import.meta.client) {
    return
  }
  if (animate) {
    document.documentElement.classList.add('theme-transitioning')
  }
  document.documentElement.setAttribute('data-theme', mode)
  if (animate) {
    setTimeout(() => {
      document.documentElement.classList.remove('theme-transitioning')
    }, 350)
  }
}

export const useCommunityUiStore = defineStore('communityUi', () => {
  const themeMode = ref<CommunityThemeMode>('dark')
  const desktopSidebarExpanded = ref(true)

  function applyTheme(mode = themeMode.value, animate = false) {
    applyThemeToDocument(normalizeThemeMode(mode), animate)
  }

  function syncThemeFromPreference() {
    const saved = readSharedPreference(SHARED_THEME_KEY)
    if ((saved === 'dark' || saved === 'light') && saved !== themeMode.value) {
      themeMode.value = normalizeThemeMode(saved)
      applyThemeToDocument(themeMode.value)
    }
  }

  function initialize() {
    if (import.meta.client) {
      const saved = readSharedPreference(SHARED_THEME_KEY)
      if (saved === 'dark' || saved === 'light') {
        themeMode.value = saved
      }
      else {
        themeMode.value = detectBrowserTheme()
      }
      writeSharedPreference(SHARED_THEME_KEY, themeMode.value)

      if (!_themeVisibilityBound) {
        _themeVisibilityBound = true
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            syncThemeFromPreference()
          }
        })
      }
    }

    applyTheme()
  }

  function setThemeMode(nextThemeMode: CommunityThemeMode) {
    themeMode.value = normalizeThemeMode(nextThemeMode)
    applyTheme(themeMode.value, true)
    if (import.meta.client) {
      writeSharedPreference(SHARED_THEME_KEY, themeMode.value)
    }
  }

  function cycleThemeMode() {
    setThemeMode(themeMode.value === 'dark' ? 'light' : 'dark')
  }

  function toggleDesktopSidebar() {
    desktopSidebarExpanded.value = !desktopSidebarExpanded.value
  }

  return {
    applyTheme,
    cycleThemeMode,
    desktopSidebarExpanded,
    initialize,
    setThemeMode,
    themeMode,
    toggleDesktopSidebar,
  }
}, {
  persist: {
    key: 'gj-community-ui',
    pick: ['desktopSidebarExpanded'],
    storage: piniaPluginPersistedstate.localStorage(),
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useCommunityUiStore, import.meta.hot))
}
