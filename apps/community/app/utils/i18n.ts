import type { CommunityLanguageCode } from './community-api'
import enUS from './locales/en-US'
import jaJP from './locales/ja-JP'
import zhCN from './locales/zh-CN'
import zhHK from './locales/zh-HK'
import zhTW from './locales/zh-TW'

export type CommunityLocaleKey = keyof typeof zhCN

const localeMap: Record<CommunityLanguageCode, Record<string, string>> = {
  'en-US': enUS,
  'ja-JP': jaJP,
  'zh-CN': zhCN,
  'zh-HK': zhHK,
  'zh-TW': zhTW,
}

export function getTranslation(
  locale: CommunityLanguageCode,
  key: CommunityLocaleKey,
  params?: Record<string, string | number>,
): string {
  const messages = localeMap[locale] ?? localeMap['zh-CN']
  let text = (messages as Record<string, string>)[key] ?? (localeMap['zh-CN'] as Record<string, string>)[key] ?? key
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replaceAll(`{${k}}`, String(v))
    }
  }
  return text
}
