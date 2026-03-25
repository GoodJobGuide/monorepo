import type { DatabaseClient } from '../client'

import { v1Feedback } from '../schema'

export type PolicyRequestKind = 'ai_policy' | 'appeal' | 'copyright_counter_notice' | 'copyright_notice' | 'data_rights' | 'law_enforcement' | 'policy_feedback' | 'report'

interface CreatePolicyRequestParams {
  contactEmail: string
  kind: PolicyRequestKind
  message: string
  metadata?: Record<string, unknown> | null
  references?: string[] | null
  subject?: string | null
  userId?: bigint | null
}

const FEEDBACK_TYPE_BY_KIND: Record<PolicyRequestKind, 'bug' | 'complaint' | 'data_fix' | 'other' | 'suggestion'> = {
  ai_policy: 'suggestion',
  appeal: 'complaint',
  copyright_counter_notice: 'complaint',
  copyright_notice: 'complaint',
  data_rights: 'data_fix',
  law_enforcement: 'other',
  policy_feedback: 'suggestion',
  report: 'complaint',
}

const TITLE_PREFIX_BY_KIND: Record<PolicyRequestKind, string> = {
  ai_policy: 'AI政策咨询',
  appeal: '申诉请求',
  copyright_counter_notice: '版权反通知',
  copyright_notice: '版权投诉',
  data_rights: '数据权利请求',
  law_enforcement: '执法协助请求',
  policy_feedback: '政策反馈',
  report: '风险举报',
}

function normalizeReferences(references: string[] | null | undefined) {
  if (!references || references.length === 0) {
    return []
  }
  return references.map(item => item.trim()).filter(Boolean)
}

function buildFeedbackTitle(kind: PolicyRequestKind, subject: string | null | undefined) {
  const prefix = TITLE_PREFIX_BY_KIND[kind]
  const normalizedSubject = subject?.trim()
  if (!normalizedSubject) {
    return prefix
  }
  return `${prefix}｜${normalizedSubject}`
}

function buildFeedbackContent(params: CreatePolicyRequestParams) {
  const lines: string[] = []
  lines.push(`# request_kind`)
  lines.push(params.kind)
  lines.push('')
  lines.push('# message')
  lines.push(params.message)
  const references = normalizeReferences(params.references)
  if (references.length > 0) {
    lines.push('')
    lines.push('# references')
    for (const ref of references) {
      lines.push(`- ${ref}`)
    }
  }
  if (params.metadata && Object.keys(params.metadata).length > 0) {
    lines.push('')
    lines.push('# metadata')
    lines.push(JSON.stringify(params.metadata))
  }
  return lines.join('\n').slice(0, 12000)
}

function buildTicketNo(id: bigint, createdAt: Date) {
  const dateCode = createdAt.toISOString().slice(0, 10).replaceAll('-', '')
  const serial = id.toString().padStart(6, '0')
  return `GJPC-${dateCode}-${serial}`
}

export async function createPolicyRequest(db: DatabaseClient, params: CreatePolicyRequestParams) {
  const now = new Date()
  const [created] = await db.insert(v1Feedback).values({
    contactEmail: params.contactEmail,
    content: buildFeedbackContent(params),
    createdAt: now,
    status: 'open',
    title: buildFeedbackTitle(params.kind, params.subject),
    type: FEEDBACK_TYPE_BY_KIND[params.kind],
    updatedAt: now,
    userId: params.userId ?? null,
  }).returning({
    createdAt: v1Feedback.createdAt,
    id: v1Feedback.id,
    status: v1Feedback.status,
    type: v1Feedback.type,
  })

  if (!created) {
    throw new Error('创建政策中心请求失败')
  }

  return {
    createdAt: created.createdAt.toISOString(),
    id: created.id.toString(),
    status: created.status,
    ticketNo: buildTicketNo(created.id, created.createdAt),
    type: created.type,
  }
}
