import type { DatabaseClient, ReportTargetType } from '@goodjob/db'
import type { Redis } from 'ioredis'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { CommunityServiceConfig } from '../config'

import { createReport } from '@goodjob/db'

import { requireCurrentUserId } from '../auth/current-user'
import { createHttpError, readJsonBody, writeError, writeJson } from '../http'

interface ReportsRouterContext {
  config: CommunityServiceConfig
  db: DatabaseClient
  redis: Redis
  request: IncomingMessage
  response: ServerResponse
  url: URL
}

function isHttpError(error: unknown): error is { code: string, message: string, statusCode: number } {
  return typeof error === 'object'
    && error !== null
    && 'statusCode' in error
    && typeof (error as { statusCode: unknown }).statusCode === 'number'
    && 'code' in error
    && typeof (error as { code: unknown }).code === 'string'
    && 'message' in error
    && typeof (error as { message: unknown }).message === 'string'
}

const VALID_TARGET_TYPES = new Set<ReportTargetType>([
  'post',
  'comment',
  'user',
  'company',
  'circle',
  'channel',
])

export async function handleReportsRoute(context: ReportsRouterContext) {
  const { request, url } = context
  const method = request.method
  const pathname = url.pathname

  // POST /api/v1/reports — 提交举报
  if (method === 'POST' && pathname === '/api/v1/reports') {
    try {
      const userId = await requireCurrentUserId(context)
      const body = await readJsonBody<Record<string, unknown>>(context.request)

      const targetType = typeof body.targetType === 'string' ? body.targetType : ''
      const targetId = typeof body.targetId === 'string' ? body.targetId : ''
      const reason = typeof body.reason === 'string' ? body.reason.trim() : ''

      if (!VALID_TARGET_TYPES.has(targetType as ReportTargetType)) {
        throw createHttpError(400, 'INVALID_REQUEST', `无效的举报目标类型: ${targetType}`)
      }
      if (!targetId) {
        throw createHttpError(400, 'INVALID_REQUEST', '举报目标 ID 不能为空')
      }
      if (!reason || reason.length < 2) {
        throw createHttpError(400, 'INVALID_REQUEST', '举报原因至少 2 个字')
      }
      if (reason.length > 1000) {
        throw createHttpError(400, 'INVALID_REQUEST', '举报原因不能超过 1000 字')
      }

      const report = await createReport(context.db, {
        reporterUserId: BigInt(userId),
        targetType: targetType as ReportTargetType,
        targetId,
        reason,
      })

      writeJson(context.response, 201, { data: { id: report.id, status: report.status }, message: '举报已提交' })
      return true
    }
    catch (error) {
      if (isHttpError(error)) {
        writeError(context.response, error)
        return true
      }
      const message = error instanceof Error ? error.message : 'Unknown error'
      writeError(context.response, createHttpError(500, 'INTERNAL_SERVER_ERROR', message))
      return true
    }
  }

  return false
}
