import type { Ref } from 'vue'
import { inject } from 'vue'
import enUS from './en-US'
import jaJP from './ja-JP'
import zhCN from './zh-CN'
import zhHK from './zh-HK'
import zhTW from './zh-TW'

const messages: Record<string, Record<string, string>> = {
  'zh-CN': zhCN,
  'zh-HK': zhHK,
  'zh-TW': zhTW,
  'en-US': enUS,
  'ja-JP': jaJP,
}

export function useChatI18n(locale?: Ref<string>) {
  const injectedLocale = locale ?? inject<Ref<string>>('locale')

  const t = (key: string, params?: Record<string, string | number>): string => {
    const lang = injectedLocale?.value ?? 'zh-CN'
    let text = messages[lang]?.[key] ?? messages['zh-CN']?.[key] ?? key
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v))
      }
    }
    return text
  }

  return { t }
}
