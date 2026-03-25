import type { SupportedLocale } from '../utils/policy-center'
import { readSharedPreference, writeSharedPreference } from '@goodjob/ui/shared-preferences'
import { supportedLocales } from '../utils/policy-center'

const STORAGE_KEY = 'gj-locale'
const DEFAULT_LOCALE: SupportedLocale = 'zh-CN'

export function useLocale() {
  const locale = useState<SupportedLocale>('policy-locale', () => DEFAULT_LOCALE)

  function setLocale(code: SupportedLocale) {
    locale.value = code
    if (import.meta.client) {
      writeSharedPreference(STORAGE_KEY, code)
    }
  }

  function initLocale() {
    if (!import.meta.client)
      return
    const saved = readSharedPreference(STORAGE_KEY) as SupportedLocale | null
    if (saved && supportedLocales.some(l => l.code === saved)) {
      locale.value = saved
    }
    // Always persist to cookie so other apps can read it
    writeSharedPreference(STORAGE_KEY, locale.value)
  }

  return { locale, setLocale, initLocale }
}
