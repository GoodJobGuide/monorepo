import type { AnonymousTokenPayload } from '../utils/auth-api'
import { useCommunityAuthStore } from '../stores/auth'
import { useCommunityUiStore } from '../stores/ui'

const GJ_ANON_PATTERN = /[#&]gj_anon=([^&]+)/u
const EMPTY_HASH_PATTERN = /^#$/u

function extractAnonymousTokenFromHash(): AnonymousTokenPayload | null {
  const hash = window.location.hash
  const match = GJ_ANON_PATTERN.exec(hash)
  if (!match?.[1])
    return null

  try {
    const decoded = JSON.parse(atob(match[1]!)) as AnonymousTokenPayload
    // 清理 URL hash 中的 gj_anon 参数
    const cleaned = hash.replace(GJ_ANON_PATTERN, '').replace(EMPTY_HASH_PATTERN, '')
    history.replaceState(null, '', cleaned || window.location.pathname + window.location.search)
    return decoded
  }
  catch {
    return null
  }
}

export default defineNuxtPlugin(() => {
  const auth = useCommunityAuthStore()
  const language = useCommunityLanguage()
  const ui = useCommunityUiStore()
  ui.initialize()

  // 从 auth center 登录重定向回来时，解析 URL hash 中的匿名 token
  const anonToken = extractAnonymousTokenFromHash()
  if (anonToken) {
    auth.anonymousToken = anonToken
  }

  void auth.ensureLoaded()
  void language.initialize()
})
