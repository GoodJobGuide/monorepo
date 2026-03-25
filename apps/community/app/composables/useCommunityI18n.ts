import type { CommunityLocaleKey } from '../utils/i18n'
import { getTranslation } from '../utils/i18n'

export function useCommunityI18n() {
  const language = useCommunityLanguage()

  function t(key: CommunityLocaleKey, params?: Record<string, string | number>): string {
    return getTranslation(language.languageCode.value, key, params)
  }

  return { t }
}
