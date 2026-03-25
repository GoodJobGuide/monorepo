import { readSharedPreference, writeSharedPreference } from '@goodjob/ui/shared-preferences'

export type ThemeMode = 'dark' | 'light'

const STORAGE_KEY = 'gj-theme'
let _themeVisibilityBound = false

function detectBrowserTheme(): ThemeMode {
  if (import.meta.client && window.matchMedia('(prefers-color-scheme: light)').matches) {
    return 'light'
  }
  return 'dark'
}

export function useTheme() {
  const themeMode = useState<ThemeMode>('gj-theme-mode', () => 'dark')
  const isDark = computed(() => themeMode.value === 'dark')

  function applyTheme(mode: ThemeMode, animate = false) {
    if (!import.meta.client)
      return
    if (animate) {
      document.documentElement.classList.add('theme-transitioning')
    }
    document.documentElement.setAttribute('data-theme', mode)
    if (animate) {
      setTimeout(() => document.documentElement.classList.remove('theme-transitioning'), 350)
    }
  }

  function setThemeMode(mode: ThemeMode) {
    themeMode.value = mode
    applyTheme(mode, true)
    if (import.meta.client) {
      writeSharedPreference(STORAGE_KEY, mode)
    }
  }

  function toggleTheme() {
    setThemeMode(themeMode.value === 'dark' ? 'light' : 'dark')
  }

  function syncThemeFromPreference() {
    const saved = readSharedPreference(STORAGE_KEY)
    if ((saved === 'light' || saved === 'dark') && saved !== themeMode.value) {
      themeMode.value = saved
      applyTheme(saved)
    }
  }

  function initTheme() {
    if (!import.meta.client)
      return
    const saved = readSharedPreference(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') {
      themeMode.value = saved
    }
    else {
      themeMode.value = detectBrowserTheme()
    }
    writeSharedPreference(STORAGE_KEY, themeMode.value)
    applyTheme(themeMode.value)

    if (!_themeVisibilityBound) {
      _themeVisibilityBound = true
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          syncThemeFromPreference()
        }
      })
    }
  }

  return { applyTheme, initTheme, isDark, setThemeMode, themeMode, toggleTheme }
}
