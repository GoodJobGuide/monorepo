import type { SupportedLocale } from '../utils/i18n'
import { readSharedPreference, writeSharedPreference } from '@goodjob/ui/shared-preferences'
import { supportedLocales, translations } from '../utils/i18n'

const STORAGE_KEY = 'gj-locale'
const DEFAULT_LOCALE: SupportedLocale = 'zh-CN'
const RE_STRONG_OPEN = /\{strong\}/g
const RE_STRONG_CLOSE = /\{\/strong\}/g

const LANG_MAP: Record<SupportedLocale, string> = {
  'zh-CN': 'zh-Hans',
  'zh-HK': 'zh-Hant-HK',
  'zh-TW': 'zh-Hant-TW',
  'en-US': 'en',
  'ja-JP': 'ja',
}

export function useLocale() {
  const locale = useState<SupportedLocale>('www-locale', () => DEFAULT_LOCALE)

  /** Returns translated text. Strips {strong}/{/strong} markup. {brand} is preserved for template splitting. */
  function t(key: string): string {
    const raw = translations[locale.value]?.[key] ?? translations[DEFAULT_LOCALE]?.[key] ?? key
    return raw.replace(RE_STRONG_OPEN, '').replace(RE_STRONG_CLOSE, '')
  }

  function setLocale(code: SupportedLocale) {
    locale.value = code
    if (import.meta.client) {
      writeSharedPreference(STORAGE_KEY, code)
      document.documentElement.setAttribute('lang', LANG_MAP[code] ?? 'zh')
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
    document.documentElement.setAttribute('lang', LANG_MAP[locale.value] ?? 'zh')
  }

  return { initLocale, locale, setLocale, supportedLocales, t }
}
