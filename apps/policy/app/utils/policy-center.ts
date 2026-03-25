import { content as enUS } from './locales/en-US'
import { content as jaJP } from './locales/ja-JP'
import { content as zhCN } from './locales/zh-CN'
import { content as zhHK } from './locales/zh-HK'
import { content as zhTW } from './locales/zh-TW'

export type PolicyDocumentSlug = 'ai-policy' | 'anonymous-policy' | 'appeals' | 'community-rules' | 'content-policy' | 'copyright' | 'data-rights' | 'law-enforcement' | 'privacy' | 'reporting' | 'terms'
export type PolicyCategory = 'community' | 'copyright-law' | 'privacy-data' | 'rights-remedy'
export type SupportedLocale = 'zh-CN' | 'zh-HK' | 'zh-TW' | 'ja-JP' | 'en-US'

export interface PolicyDocumentSection {
  bullets?: string[]
  paragraphs: string[]
  title: string
}

export interface PolicyDocument {
  category: PolicyCategory
  highlights: string[]
  path: string
  sections: PolicyDocumentSection[]
  slug: PolicyDocumentSlug
  summary: string
  tags: string[]
  title: string
  updatedAt: string
}

export interface PolicyEntryCard {
  description: string
  icon: string
  links: Array<{ path: string, title: string }>
  title: string
}

export interface PolicyUILabels {
  backToCommunity: string
  copyrightText: string
  effectiveDatePrefix: string
  headerSubtitle: string
  heroDescription: string
  heroPrefix: string
  heroSuffix: string
  relatedPolicies: string
  sidebarTitle: string
  siteTitle: string
  tabs: Array<{ label: string, path: string }>
  themeToggleTitle: string
}

export interface LocaleContent {
  documents: PolicyDocument[]
  entryCards: PolicyEntryCard[]
  ui: PolicyUILabels
}

const localeMap: Record<SupportedLocale, LocaleContent> = {
  'zh-CN': zhCN,
  'zh-TW': zhTW,
  'zh-HK': zhHK,
  'ja-JP': jaJP,
  'en-US': enUS,
}

export const supportedLocales: Array<{ code: SupportedLocale, label: string }> = [
  { code: 'zh-CN', label: '简体中文' },
  { code: 'zh-TW', label: '繁體中文（台灣）' },
  { code: 'zh-HK', label: '繁體中文（香港）' },
  { code: 'ja-JP', label: '日本語' },
  { code: 'en-US', label: 'English' },
]

export function getLocaleContent(locale: SupportedLocale): LocaleContent {
  return localeMap[locale] ?? localeMap['zh-CN']
}

export function getPolicyDocumentBySlug(documents: PolicyDocument[], slug: string) {
  return documents.find(item => item.slug === slug) ?? null
}

export function searchPolicyDocuments(documents: PolicyDocument[], keyword: string) {
  const normalized = keyword.trim().toLowerCase()
  if (!normalized)
    return documents
  return documents.filter((item) => {
    const pool = [
      item.title,
      item.summary,
      item.tags.join(' '),
      item.highlights.join(' '),
      ...item.sections.map(s => `${s.title} ${s.paragraphs.join(' ')} ${(s.bullets ?? []).join(' ')}`),
    ].join(' ').toLowerCase()
    return pool.includes(normalized)
  })
}
