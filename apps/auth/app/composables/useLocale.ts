import type { AuthLocaleKey } from '../utils/i18n'
import { readSharedPreference, writeSharedPreference } from '@goodjob/ui/shared-preferences'
import { getTranslation } from '../utils/i18n'

export type SupportedLocale = 'en-US' | 'ja-JP' | 'zh-CN' | 'zh-HK' | 'zh-TW'

export const supportedLocales: { code: SupportedLocale, label: string }[] = [
  { code: 'zh-CN', label: '简体中文' },
  { code: 'zh-HK', label: '繁體中文(港)' },
  { code: 'zh-TW', label: '繁體中文(台)' },
  { code: 'en-US', label: 'English' },
  { code: 'ja-JP', label: '日本語' },
]

const STORAGE_KEY = 'gj-locale'

export function useLocale() {
  const locale = useState<SupportedLocale>('gj-locale', () => 'zh-CN')

  function setLocale(code: SupportedLocale) {
    locale.value = code
    if (import.meta.client) {
      writeSharedPreference(STORAGE_KEY, code)
    }
  }

  function initLocale() {
    if (!import.meta.client)
      return
    const saved = readSharedPreference(STORAGE_KEY)
    if (saved && supportedLocales.some(l => l.code === saved)) {
      locale.value = saved as SupportedLocale
    }
    // Always persist to cookie so other apps can read it
    writeSharedPreference(STORAGE_KEY, locale.value)
  }

  /** Translate a key with optional interpolation params */
  function t(key: AuthLocaleKey, params?: Record<string, string | number>): string {
    return getTranslation(locale.value, key, params)
  }

  return { initLocale, locale, setLocale, supportedLocales, t }
}
