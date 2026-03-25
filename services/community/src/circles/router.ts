import type { DatabaseClient } from '@goodjob/db'
import type { Redis } from 'ioredis'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { CommunityServiceConfig } from '../config'

import { createCircle, dissolveCircle, getCircleBySlug, getCircleMemberStatus, getUserCircles, joinCircle, leaveCircle, listCircleThemes } from '@goodjob/db'

import { requireCurrentUserId } from '../auth/current-user'
import { createHttpError, readJsonBody, writeError, writeJson } from '../http'

interface CirclesRouterContext {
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

const CIRCLE_ROUTE_PATTERN = /^\/api\/v1\/circles\/([a-z0-9_-]+)\/(join|leave|membership|dissolve)$/

export async function handleCirclesRoute(context: CirclesRouterContext) {
  const { request, url } = context
  const method = request.method
  const pathname = url.pathname

  // GET /api/v1/circle-themes — 圈子主题列表（公开）
  if (method === 'GET' && pathname === '/api/v1/circle-themes') {
    try {
      const themes = await listCircleThemes(context.db)
      writeJson(context.response, 200, { data: themes })
      return true
    }
    catch (error) {
      if (isHttpError(error)) {
        writeError(context.response, error)
        return true
      }
      writeError(context.response, createHttpError(500, 'INTERNAL_SERVER_ERROR', error instanceof Error ? error.message : 'Unknown error'))
      return true
    }
  }

  // GET /api/v1/me/circles — 我的圈子
  if (method === 'GET' && pathname === '/api/v1/me/circles') {
    try {
      const userId = await requireCurrentUserId(context)
      const circles = await getUserCircles(context.db, BigInt(userId))
      writeJson(context.response, 200, { data: circles })
      return true
    }
    catch (error) {
      if (isHttpError(error)) {
        writeError(context.response, error)
        return true
      }
      writeError(context.response, createHttpError(500, 'INTERNAL_SERVER_ERROR', error instanceof Error ? error.message : 'Unknown error'))
      return true
    }
  }

  // POST /api/v1/circles — 创建圈子
  if (method === 'POST' && pathname === '/api/v1/circles') {
    try {
      const userId = await requireCurrentUserId(context)
      const body = await readJsonBody<Record<string, unknown>>(context.request)

      const name = typeof body.name === 'string' ? body.name.trim() : ''
      if (name.length < 2 || name.length > 10) {
        throw createHttpError(400, 'INVALID_REQUEST', '圈子名称需要 2～10 个字')
      }

      const themeId = typeof body.themeId === 'string' ? body.themeId : ''
      if (!themeId) {
        throw createHttpError(400, 'INVALID_REQUEST', '请选择圈子主题')
      }

      const description = typeof body.description === 'string' ? body.description.trim().slice(0, 200) : undefined
      const icon = typeof body.icon === 'string' ? body.icon.trim() : undefined

      let regionIds: bigint[] | undefined
      if (Array.isArray(body.regionIds)) {
        regionIds = body.regionIds
          .filter((id: unknown) => typeof id === 'string' && id.length > 0)
          .slice(0, 3)
          .map((id: unknown) => BigInt(id as string))
      }

      const result = await createCircle(context.db, {
        description,
        icon,
        name,
        regionIds,
        themeId: BigInt(themeId),
        userId: BigInt(userId),
      })

      writeJson(context.response, 201, { data: result })
      return true
    }
    catch (error) {
      if (isHttpError(error)) {
        writeError(context.response, error)
        return true
      }
      writeError(context.response, createHttpError(500, 'INTERNAL_SERVER_ERROR', error instanceof Error ? error.message : 'Unknown error'))
      return true
    }
  }

  const match = CIRCLE_ROUTE_PATTERN.exec(pathname)
  if (!match)
    return false

  const slug = match[1]!
  const action = match[2]

  try {
    const userId = await requireCurrentUserId(context)
    const userIdBigInt = BigInt(userId)

    const circle = await getCircleBySlug(context.db, slug)
    if (!circle || circle.status !== 'active') {
      throw createHttpError(404, 'CIRCLE_NOT_FOUND', '圈子不存在')
    }

    // POST /api/v1/circles/:slug/join
    if (method === 'POST' && action === 'join') {
      const result = await joinCircle(context.db, circle.id, userIdBigInt)

      if (result.error === 'ALREADY_MEMBER') {
        writeJson(context.response, 200, { data: { joined: true }, message: '已经是成员' })
        return true
      }
      if (result.error === 'BANNED') {
        throw createHttpError(403, 'BANNED', '你已被封禁，无法加入该圈子')
      }
      if (result.error === 'PENDING_APPROVAL') {
        writeJson(context.response, 200, { data: { joined: false, pending: true }, message: '申请已提交，等待审核' })
        return true
      }

      if (result.pending) {
        writeJson(context.response, 200, { data: { joined: false, pending: true }, message: '申请已提交，等待审核' })
      }
      else {
        writeJson(context.response, 200, { data: { joined: true }, message: '已加入圈子' })
      }
      return true
    }

    // POST /api/v1/circles/:slug/leave
    if (method === 'POST' && action === 'leave') {
      const result = await leaveCircle(context.db, circle.id, userIdBigInt)

      if (result.error === 'NOT_MEMBER') {
        throw createHttpError(400, 'NOT_MEMBER', '你不是该圈子成员')
      }
      if (result.error === 'OWNER_CANNOT_LEAVE') {
        throw createHttpError(400, 'OWNER_CANNOT_LEAVE', '圈主不能退出圈子，请先转让圈主')
      }

      writeJson(context.response, 200, { data: { left: true }, message: '已退出圈子' })
      return true
    }

    // POST /api/v1/circles/:slug/dissolve
    if (method === 'POST' && action === 'dissolve') {
      const result = await dissolveCircle(context.db, circle.id, userIdBigInt)

      if (result.error === 'NOT_OWNER') {
        throw createHttpError(403, 'NOT_OWNER', '只有圈主才能解散圈子')
      }
      if (result.error === 'ALREADY_DISSOLVED') {
        throw createHttpError(400, 'ALREADY_DISSOLVED', '该圈子已被解散')
      }

      writeJson(context.response, 200, { data: { dissolved: true }, message: '圈子已解散' })
      return true
    }

    // GET /api/v1/circles/:slug/membership
    if (method === 'GET' && action === 'membership') {
      const member = await getCircleMemberStatus(context.db, circle.id, userIdBigInt)

      if (!member || member.status === 'left' || member.status === 'rejected') {
        writeJson(context.response, 200, { data: { isMember: false, status: null, role: null } })
      }
      else {
        writeJson(context.response, 200, {
          data: {
            isMember: member.status === 'active',
            role: member.role,
            status: member.status,
          },
        })
      }
      return true
    }

    return false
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
