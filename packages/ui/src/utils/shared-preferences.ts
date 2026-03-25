/**
 * Cross-origin shared preferences via cookie + localStorage.
 *
 * Cookies are NOT port-specific, so localhost:13100 and localhost:13200
 * share the same cookie jar. In production, setting `domain=.goodjob.guide`
 * allows sharing across subdomains.
 */

const COOKIE_REGEX_CACHE = new Map<string, RegExp>()
const REGEX_SPECIAL_CHARS_RE = /[.*+?^${}()|[\]\\]/g

function getCookieRegex(key: string): RegExp {
  let regex = COOKIE_REGEX_CACHE.get(key)
  if (!regex) {
    regex = new RegExp(`(?:^|; )${key.replace(REGEX_SPECIAL_CHARS_RE, '\\$&')}=([^;]*)`)
    COOKIE_REGEX_CACHE.set(key, regex)
  }
  return regex
}

function getSharedCookieDomain(): string {
  const hostname = window.location.hostname
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return ''
  }
  const parts = hostname.split('.')
  return parts.length >= 2 ? `; domain=.${parts.slice(-2).join('.')}` : ''
}

export function readSharedPreference(key: string): string | null {
  const match = document.cookie.match(getCookieRegex(key))
  return match?.[1] ?? localStorage.getItem(key) ?? null
}

export function writeSharedPreference(key: string, value: string) {
  localStorage.setItem(key, value)
  const domain = getSharedCookieDomain()
  document.cookie = `${key}=${value}; path=/${domain}; max-age=31536000; SameSite=Lax`
}

export function removeSharedPreference(key: string) {
  localStorage.removeItem(key)
  const domain = getSharedCookieDomain()
  document.cookie = `${key}=; path=/${domain}; max-age=0; SameSite=Lax`
}
