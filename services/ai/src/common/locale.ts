import type { IncomingMessage } from 'node:http'

const LOCALE_INSTRUCTIONS: Record<string, string> = {
  'zh-CN': '',
  'zh-HK': '请使用繁體中文（香港）回答。',
  'zh-TW': '请使用繁體中文（台灣）回答。',
  'en-US': 'Please respond in English.',
  'en': 'Please respond in English.',
  'ja-JP': '日本語で回答してください。',
  'ja': '日本語で回答してください。',
}

/** 从请求中提取 locale（优先 query param lang，其次 header） */
export function extractLocale(request: IncomingMessage): string {
  // EventSource 不支持自定义 header，前端通过 query param ?lang= 传递
  const url = new URL(request.url ?? '', 'http://localhost')
  const queryLang = url.searchParams.get('lang')?.trim()
  const headerLang = (request.headers['x-client-language'] as string | undefined)?.trim()
    || (request.headers['accept-language'] as string | undefined)?.split(',')[0]?.trim()
  return queryLang || headerLang || 'zh-CN'
}

/** 根据 locale 返回要追加到 system prompt 的语言指令（zh-CN 时为空字符串） */
export function getLocaleInstruction(locale: string): string {
  return LOCALE_INSTRUCTIONS[locale] ?? LOCALE_INSTRUCTIONS[locale.split('-')[0]!] ?? ''
}

/** 将语言指令追加到 system prompt */
export function applyLocaleToPrompt(systemPrompt: string, locale: string): string {
  const instruction = getLocaleInstruction(locale)
  if (!instruction)
    return systemPrompt
  return `${systemPrompt}\n\n${instruction}`
}
