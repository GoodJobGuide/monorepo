import type { DatabaseClient } from '../client'
import { and, inArray } from 'drizzle-orm'

import {
  v1CompanyI18n,
  v1IndustryI18n,
  v1RegionI18n,
  v1RolesCatalogI18n,
  v1TagI18n,
} from '../schema'

export const SUPPORTED_LANGUAGE_CODES = ['zh-CN', 'zh-HK', 'zh-TW', 'ja-JP', 'en-US'] as const

export type SupportedLanguageCode = (typeof SUPPORTED_LANGUAGE_CODES)[number]

export const DEFAULT_LANGUAGE_CODE: SupportedLanguageCode = 'zh-CN'

const LANGUAGE_CODE_SET = new Set<string>(SUPPORTED_LANGUAGE_CODES)

const LANGUAGE_FALLBACKS: Record<SupportedLanguageCode, SupportedLanguageCode[]> = {
  'en-US': ['en-US', 'zh-CN', 'zh-HK', 'zh-TW', 'ja-JP'],
  'ja-JP': ['ja-JP', 'en-US', 'zh-CN', 'zh-HK', 'zh-TW'],
  'zh-CN': ['zh-CN', 'en-US', 'zh-HK', 'zh-TW', 'ja-JP'],
  'zh-HK': ['zh-HK', 'zh-TW', 'zh-CN', 'en-US', 'ja-JP'],
  'zh-TW': ['zh-TW', 'zh-HK', 'zh-CN', 'en-US', 'ja-JP'],
}

const LANGUAGE_ALIAS_MAP = new Map<string, SupportedLanguageCode>([
  ['en', 'en-US'],
  ['en-us', 'en-US'],
  ['ja', 'ja-JP'],
  ['ja-jp', 'ja-JP'],
  ['jp', 'ja-JP'],
  ['zh', 'zh-CN'],
  ['zh-cn', 'zh-CN'],
  ['zh-hans', 'zh-CN'],
  ['zh-hk', 'zh-HK'],
  ['zh-mo', 'zh-HK'],
  ['zh-tw', 'zh-TW'],
  ['zh-hant', 'zh-TW'],
])

export interface BasicTranslationRecord {
  aliases: string[]
  description: string | null
  languageCode: SupportedLanguageCode
  name: string
}

interface TranslationRow {
  aliases: unknown
  description: string | null
  languageCode: string
  name: string
  targetId: bigint
}

function normalizeAliases(value: unknown) {
  if (!Array.isArray(value)) {
    return [] as string[]
  }
  return value
    .map((item) => {
      if (typeof item !== 'string') {
        return ''
      }
      return item.trim()
    })
    .filter(Boolean)
}

export function normalizeLanguageCode(input?: string | null): SupportedLanguageCode | null {
  if (!input) {
    return null
  }

  const normalized = input.trim().replaceAll('_', '-').toLowerCase()
  if (!normalized) {
    return null
  }

  const direct = LANGUAGE_ALIAS_MAP.get(normalized)
  if (direct) {
    return direct
  }

  if (normalized.startsWith('zh-')) {
    const region = normalized.slice(3)
    if (region === 'hk' || region === 'mo') {
      return 'zh-HK'
    }
    if (region === 'tw') {
      return 'zh-TW'
    }
    return 'zh-CN'
  }

  if (normalized.startsWith('ja')) {
    return 'ja-JP'
  }

  if (normalized.startsWith('en')) {
    return 'en-US'
  }

  return null
}

export function resolveLanguageCode(input?: string | null): SupportedLanguageCode {
  return normalizeLanguageCode(input) ?? DEFAULT_LANGUAGE_CODE
}

export function resolveLanguageFallbackChain(input?: string | null) {
  const languageCode = resolveLanguageCode(input)
  return LANGUAGE_FALLBACKS[languageCode]
}

export function parseAcceptLanguage(input?: string | string[] | null): SupportedLanguageCode | null {
  if (!input) {
    return null
  }

  const raw = Array.isArray(input) ? input.join(',') : input
  const parsed = raw
    .split(',')
    .map((part) => {
      const [rawLanguage, ...rawParams] = part.trim().split(';')
      const language = rawLanguage?.trim()
      if (!language) {
        return null
      }

      const qValue = rawParams
        .map(item => item.trim())
        .find(item => item.startsWith('q='))
      const weight = qValue ? Number.parseFloat(qValue.slice(2)) : 1

      return {
        language,
        weight: Number.isFinite(weight) ? weight : 1,
      }
    })
    .filter((item): item is { language: string, weight: number } => item !== null)
    .sort((left, right) => right.weight - left.weight)

  for (const item of parsed) {
    const normalized = normalizeLanguageCode(item.language)
    if (normalized) {
      return normalized
    }
  }

  return null
}

function selectPreferredTranslations(rows: TranslationRow[], fallbackChain: SupportedLanguageCode[]) {
  const priorityByLanguage = new Map<string, number>(
    fallbackChain.map((languageCode, index) => [languageCode, index]),
  )
  const selected = new Map<string, { priority: number, value: BasicTranslationRecord }>()

  for (const row of rows) {
    const languageCode = normalizeLanguageCode(row.languageCode)
    if (!languageCode) {
      continue
    }

    const priority = priorityByLanguage.get(languageCode)
    if (priority === undefined) {
      continue
    }

    const key = row.targetId.toString()
    const current = selected.get(key)
    if (current && current.priority <= priority) {
      continue
    }

    selected.set(key, {
      priority,
      value: {
        aliases: normalizeAliases(row.aliases),
        description: row.description,
        languageCode,
        name: row.name,
      },
    })
  }

  return new Map(
    Array.from(selected.entries(), ([key, value]) => [key, value.value]),
  )
}

function normalizeTargetIds(targetIds: bigint[]) {
  return [...new Set(targetIds)]
}

function normalizeLanguageCodesForQuery(languageCodes: string[]) {
  return [...new Set(
    languageCodes
      .map(code => code.trim())
      .filter(code => LANGUAGE_CODE_SET.has(code)),
  )] as SupportedLanguageCode[]
}

async function loadTranslationsByKind(
  db: DatabaseClient,
  params: {
    kind: 'company' | 'industry' | 'region' | 'role' | 'tag'
    languageCode?: string | null | undefined
    targetIds: bigint[]
  },
) {
  const targetIds = normalizeTargetIds(params.targetIds)
  if (targetIds.length === 0) {
    return new Map<string, BasicTranslationRecord>()
  }

  const fallbackChain = resolveLanguageFallbackChain(params.languageCode)
  const languageCodes = normalizeLanguageCodesForQuery(fallbackChain)
  if (languageCodes.length === 0) {
    return new Map<string, BasicTranslationRecord>()
  }

  try {
    return await loadTranslationsByKindUnsafe(db, { ...params, targetIds }, fallbackChain, languageCodes)
  }
  catch {
    // i18n tables may not exist yet — gracefully fall back to base names
    return new Map<string, BasicTranslationRecord>()
  }
}

async function loadTranslationsByKindUnsafe(
  db: DatabaseClient,
  params: {
    kind: 'company' | 'industry' | 'region' | 'role' | 'tag'
    targetIds: bigint[]
  },
  fallbackChain: SupportedLanguageCode[],
  languageCodes: SupportedLanguageCode[],
) {
  if (params.kind === 'region') {
    const rows = await db.select({
      aliases: v1RegionI18n.aliases,
      description: v1RegionI18n.description,
      languageCode: v1RegionI18n.languageCode,
      name: v1RegionI18n.name,
      targetId: v1RegionI18n.regionId,
    }).from(v1RegionI18n).where(and(
      inArray(v1RegionI18n.regionId, params.targetIds),
      inArray(v1RegionI18n.languageCode, languageCodes),
    ))
    return selectPreferredTranslations(rows, fallbackChain)
  }

  if (params.kind === 'industry') {
    const rows = await db.select({
      aliases: v1IndustryI18n.aliases,
      description: v1IndustryI18n.description,
      languageCode: v1IndustryI18n.languageCode,
      name: v1IndustryI18n.name,
      targetId: v1IndustryI18n.industryId,
    }).from(v1IndustryI18n).where(and(
      inArray(v1IndustryI18n.industryId, params.targetIds),
      inArray(v1IndustryI18n.languageCode, languageCodes),
    ))
    return selectPreferredTranslations(rows, fallbackChain)
  }

  if (params.kind === 'role') {
    const rows = await db.select({
      aliases: v1RolesCatalogI18n.aliases,
      description: v1RolesCatalogI18n.description,
      languageCode: v1RolesCatalogI18n.languageCode,
      name: v1RolesCatalogI18n.name,
      targetId: v1RolesCatalogI18n.roleId,
    }).from(v1RolesCatalogI18n).where(and(
      inArray(v1RolesCatalogI18n.roleId, params.targetIds),
      inArray(v1RolesCatalogI18n.languageCode, languageCodes),
    ))
    return selectPreferredTranslations(rows, fallbackChain)
  }

  if (params.kind === 'company') {
    const rows = await db.select({
      aliases: v1CompanyI18n.aliases,
      description: v1CompanyI18n.description,
      languageCode: v1CompanyI18n.languageCode,
      name: v1CompanyI18n.name,
      targetId: v1CompanyI18n.companyId,
    }).from(v1CompanyI18n).where(and(
      inArray(v1CompanyI18n.companyId, params.targetIds),
      inArray(v1CompanyI18n.languageCode, languageCodes),
    ))
    return selectPreferredTranslations(rows, fallbackChain)
  }

  const rows = await db.select({
    aliases: v1TagI18n.aliases,
    description: v1TagI18n.description,
    languageCode: v1TagI18n.languageCode,
    name: v1TagI18n.name,
    targetId: v1TagI18n.tagId,
  }).from(v1TagI18n).where(and(
    inArray(v1TagI18n.tagId, params.targetIds),
    inArray(v1TagI18n.languageCode, languageCodes),
  ))
  return selectPreferredTranslations(rows, fallbackChain)
}

export function buildBasicSearchTokens(input: {
  aliases?: string[] | null
  baseName: string
  fallbackName?: string | null
}) {
  const values = [input.baseName]
  if (input.fallbackName) {
    values.push(input.fallbackName)
  }
  if (input.aliases) {
    values.push(...input.aliases)
  }
  return [...new Set(values.map(item => item.trim()).filter(Boolean))]
}

export async function loadRegionTranslations(
  db: DatabaseClient,
  regionIds: bigint[],
  languageCode?: string | null | undefined,
) {
  return loadTranslationsByKind(db, {
    kind: 'region',
    languageCode,
    targetIds: regionIds,
  })
}

export async function loadIndustryTranslations(
  db: DatabaseClient,
  industryIds: bigint[],
  languageCode?: string | null | undefined,
) {
  return loadTranslationsByKind(db, {
    kind: 'industry',
    languageCode,
    targetIds: industryIds,
  })
}

export async function loadRoleTranslations(
  db: DatabaseClient,
  roleIds: bigint[],
  languageCode?: string | null | undefined,
) {
  return loadTranslationsByKind(db, {
    kind: 'role',
    languageCode,
    targetIds: roleIds,
  })
}

export async function loadCompanyTranslations(
  db: DatabaseClient,
  companyIds: bigint[],
  languageCode?: string | null | undefined,
) {
  return loadTranslationsByKind(db, {
    kind: 'company',
    languageCode,
    targetIds: companyIds,
  })
}

export async function loadTagTranslations(
  db: DatabaseClient,
  tagIds: bigint[],
  languageCode?: string | null | undefined,
) {
  return loadTranslationsByKind(db, {
    kind: 'tag',
    languageCode,
    targetIds: tagIds,
  })
}
