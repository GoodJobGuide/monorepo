import { readSharedPreference, writeSharedPreference } from '@goodjob/ui/shared-preferences'

const STORAGE_KEY = 'gj-theme'

function detectBrowserTheme(): 'dark' | 'light' {
  if (import.meta.client && window.matchMedia('(prefers-color-scheme: light)').matches) {
    return 'light'
  }
  return 'dark'
}

export function useTheme() {
  const isDark = useState('www-theme-dark', () => true)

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
    if (import.meta.client) {
      writeSharedPreference(STORAGE_KEY, isDark.value ? 'dark' : 'light')
    }
  }

  function initTheme() {
    if (!import.meta.client)
      return
    const saved = readSharedPreference(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') {
      isDark.value = saved === 'dark'
    }
    else {
      isDark.value = detectBrowserTheme() === 'dark'
    }
    writeSharedPreference(STORAGE_KEY, isDark.value ? 'dark' : 'light')
    applyTheme(isDark.value)
  }

  return { applyTheme, initTheme, isDark, toggleTheme }
}
