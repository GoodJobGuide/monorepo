import type { CommunityLanguageCode } from '../utils/community-api'
import { readSharedPreference, removeSharedPreference, writeSharedPreference } from '@goodjob/ui/shared-preferences'
import {
  COMMUNITY_DEFAULT_LANGUAGE_CODE,
  COMMUNITY_LANGUAGE_CODES,
  fetchMyPreferences,
  normalizeCommunityLanguageCode,
  resolveCommunityLanguageCode,
} from '../utils/community-api'

type LanguageSource = 'account' | 'default' | 'manual'

const MANUAL_LANGUAGE_STORAGE_KEY = 'gj-locale'

function readManualLanguageFromStorage() {
  if (!import.meta.client) {
    return null
  }
  return normalizeCommunityLanguageCode(readSharedPreference(MANUAL_LANGUAGE_STORAGE_KEY))
}

export function useCommunityLanguage() {
  const runtimeConfig = useRuntimeConfig()
  const auth = useCommunityAuth()

  const languageCode = useState<CommunityLanguageCode>('community-language-code', () => COMMUNITY_DEFAULT_LANGUAGE_CODE)
  const source = useState<LanguageSource>('community-language-source', () => 'default')
  const initialized = useState<boolean>('community-language-initialized', () => false)
  const loadingPromise = useState<Promise<void> | null>('community-language-loading-promise', () => null)
  const watchBound = useState<boolean>('community-language-watch-bound', () => false)

  function applyLanguage(nextLanguageCode: CommunityLanguageCode, nextSource: LanguageSource) {
    languageCode.value = nextLanguageCode
    source.value = nextSource
  }

  function setManualLanguage(nextLanguageCode: string) {
    const normalized = normalizeCommunityLanguageCode(nextLanguageCode)
    if (!normalized) {
      return
    }
    if (import.meta.client) {
      writeSharedPreference(MANUAL_LANGUAGE_STORAGE_KEY, normalized)
    }
    applyLanguage(normalized, 'manual')
    initialized.value = true
  }

  async function resolveAccountLanguage() {
    await auth.ensureLoaded()
    if (!auth.isLoggedIn.value) {
      return null
    }
    try {
      const preferences = await fetchMyPreferences(runtimeConfig.public.gatewayApiBase)
      return normalizeCommunityLanguageCode(preferences.preferredLanguageCode)
    }
    catch {
      return null
    }
  }

  async function initialize(force = false) {
    if (initialized.value && !force) {
      return
    }
    if (loadingPromise.value) {
      await loadingPromise.value
      return
    }

    const task = (async () => {
      const manual = readManualLanguageFromStorage()
      if (manual) {
        applyLanguage(manual, 'manual')
        initialized.value = true
        return
      }

      const account = await resolveAccountLanguage()
      if (account) {
        applyLanguage(account, 'account')
        initialized.value = true
        return
      }

      // Default to zh-CN and persist so other apps can share
      applyLanguage(COMMUNITY_DEFAULT_LANGUAGE_CODE, 'default')
      if (import.meta.client) {
        writeSharedPreference(MANUAL_LANGUAGE_STORAGE_KEY, COMMUNITY_DEFAULT_LANGUAGE_CODE)
      }
      initialized.value = true
    })()

    loadingPromise.value = task
    try {
      await task
    }
    finally {
      loadingPromise.value = null
    }
  }

  async function clearManualLanguage() {
    if (import.meta.client) {
      removeSharedPreference(MANUAL_LANGUAGE_STORAGE_KEY)
    }
    await initialize(true)
  }

  function applyAccountPreference(nextLanguageCode: string) {
    if (source.value === 'manual') {
      return
    }
    applyLanguage(resolveCommunityLanguageCode(nextLanguageCode), 'account')
  }

  if (!watchBound.value) {
    watchBound.value = true
    watch(() => auth.isLoggedIn.value, (loggedIn) => {
      if (source.value === 'manual') {
        return
      }
      if (loggedIn) {
        void initialize(true)
      }
      else {
        applyLanguage(COMMUNITY_DEFAULT_LANGUAGE_CODE, 'default')
      }
    })
  }

  return {
    applyAccountPreference,
    clearManualLanguage,
    initialize,
    isManual: computed(() => source.value === 'manual'),
    languageCode: computed(() => languageCode.value),
    options: COMMUNITY_LANGUAGE_CODES.map(code => ({ code })),
    setManualLanguage,
    source: computed(() => source.value),
  }
}
