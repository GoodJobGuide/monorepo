import type { DatabaseClient } from '../client'

import { desc, eq } from 'drizzle-orm'
import { v1SysCronTaskLogs, v1SysCronTasks } from '../schema/system'

export interface CronTaskRecord {
  id: bigint
  name: string
  description: string | null
  cronExpression: string
  taskType: string
  taskConfig: Record<string, unknown> | null
  enabled: boolean
  lastRunAt: Date | null
  nextRunAt: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface CronTaskLogRecord {
  id: bigint
  taskId: bigint
  status: 'running' | 'success' | 'failed'
  startedAt: Date | null
  finishedAt: Date | null
  result: Record<string, unknown> | null
  errorMessage: string | null
  createdAt: Date
}

export interface CreateCronTaskInput {
  name: string
  description?: string | null
  cronExpression: string
  taskType: string
  taskConfig?: Record<string, unknown> | null
  enabled?: boolean
}

export interface UpdateCronTaskInput {
  name?: string
  description?: string | null
  cronExpression?: string
  taskType?: string
  taskConfig?: Record<string, unknown> | null
  enabled?: boolean
  lastRunAt?: Date | null
  nextRunAt?: Date | null
}

export interface CreateCronTaskLogInput {
  taskId: bigint
  status: 'running' | 'success' | 'failed'
  startedAt?: Date | null
  finishedAt?: Date | null
  result?: Record<string, unknown> | null
  errorMessage?: string | null
}

export interface UpdateCronTaskLogInput {
  status?: 'running' | 'success' | 'failed'
  finishedAt?: Date | null
  result?: Record<string, unknown> | null
  errorMessage?: string | null
}

export async function getCronTasks(db: DatabaseClient): Promise<CronTaskRecord[]> {
  return db.select({
    id: v1SysCronTasks.id,
    name: v1SysCronTasks.name,
    description: v1SysCronTasks.description,
    cronExpression: v1SysCronTasks.cronExpression,
    taskType: v1SysCronTasks.taskType,
    taskConfig: v1SysCronTasks.taskConfig,
    enabled: v1SysCronTasks.enabled,
    lastRunAt: v1SysCronTasks.lastRunAt,
    nextRunAt: v1SysCronTasks.nextRunAt,
    createdAt: v1SysCronTasks.createdAt,
    updatedAt: v1SysCronTasks.updatedAt,
  }).from(v1SysCronTasks).orderBy(desc(v1SysCronTasks.createdAt))
}

export async function getCronTaskById(db: DatabaseClient, id: bigint): Promise<CronTaskRecord | undefined> {
  const rows = await db.select({
    id: v1SysCronTasks.id,
    name: v1SysCronTasks.name,
    description: v1SysCronTasks.description,
    cronExpression: v1SysCronTasks.cronExpression,
    taskType: v1SysCronTasks.taskType,
    taskConfig: v1SysCronTasks.taskConfig,
    enabled: v1SysCronTasks.enabled,
    lastRunAt: v1SysCronTasks.lastRunAt,
    nextRunAt: v1SysCronTasks.nextRunAt,
    createdAt: v1SysCronTasks.createdAt,
    updatedAt: v1SysCronTasks.updatedAt,
  }).from(v1SysCronTasks).where(eq(v1SysCronTasks.id, id)).limit(1)

  return rows[0]
}

export async function getEnabledCronTasks(db: DatabaseClient): Promise<CronTaskRecord[]> {
  return db.select({
    id: v1SysCronTasks.id,
    name: v1SysCronTasks.name,
    description: v1SysCronTasks.description,
    cronExpression: v1SysCronTasks.cronExpression,
    taskType: v1SysCronTasks.taskType,
    taskConfig: v1SysCronTasks.taskConfig,
    enabled: v1SysCronTasks.enabled,
    lastRunAt: v1SysCronTasks.lastRunAt,
    nextRunAt: v1SysCronTasks.nextRunAt,
    createdAt: v1SysCronTasks.createdAt,
    updatedAt: v1SysCronTasks.updatedAt,
  }).from(v1SysCronTasks).where(eq(v1SysCronTasks.enabled, true)).orderBy(desc(v1SysCronTasks.createdAt))
}

export async function createCronTask(db: DatabaseClient, input: CreateCronTaskInput): Promise<CronTaskRecord> {
  const rows = await db.insert(v1SysCronTasks).values({
    name: input.name,
    description: input.description ?? null,
    cronExpression: input.cronExpression,
    taskType: input.taskType,
    taskConfig: input.taskConfig ?? null,
    enabled: input.enabled ?? true,
  }).returning({
    id: v1SysCronTasks.id,
    name: v1SysCronTasks.name,
    description: v1SysCronTasks.description,
    cronExpression: v1SysCronTasks.cronExpression,
    taskType: v1SysCronTasks.taskType,
    taskConfig: v1SysCronTasks.taskConfig,
    enabled: v1SysCronTasks.enabled,
    lastRunAt: v1SysCronTasks.lastRunAt,
    nextRunAt: v1SysCronTasks.nextRunAt,
    createdAt: v1SysCronTasks.createdAt,
    updatedAt: v1SysCronTasks.updatedAt,
  })

  return rows[0]!
}

export async function updateCronTask(
  db: DatabaseClient,
  id: bigint,
  input: UpdateCronTaskInput,
): Promise<CronTaskRecord | undefined> {
  const rows = await db.update(v1SysCronTasks).set({
    ...('name' in input ? { name: input.name } : {}),
    ...('description' in input ? { description: input.description } : {}),
    ...('cronExpression' in input ? { cronExpression: input.cronExpression } : {}),
    ...('taskType' in input ? { taskType: input.taskType } : {}),
    ...('taskConfig' in input ? { taskConfig: input.taskConfig } : {}),
    ...('enabled' in input ? { enabled: input.enabled } : {}),
    ...('lastRunAt' in input ? { lastRunAt: input.lastRunAt } : {}),
    ...('nextRunAt' in input ? { nextRunAt: input.nextRunAt } : {}),
    updatedAt: new Date(),
  }).where(eq(v1SysCronTasks.id, id)).returning({
    id: v1SysCronTasks.id,
    name: v1SysCronTasks.name,
    description: v1SysCronTasks.description,
    cronExpression: v1SysCronTasks.cronExpression,
    taskType: v1SysCronTasks.taskType,
    taskConfig: v1SysCronTasks.taskConfig,
    enabled: v1SysCronTasks.enabled,
    lastRunAt: v1SysCronTasks.lastRunAt,
    nextRunAt: v1SysCronTasks.nextRunAt,
    createdAt: v1SysCronTasks.createdAt,
    updatedAt: v1SysCronTasks.updatedAt,
  })

  return rows[0]
}

export async function deleteCronTask(db: DatabaseClient, id: bigint): Promise<void> {
  await db.delete(v1SysCronTasks).where(eq(v1SysCronTasks.id, id))
}

export async function createCronTaskLog(db: DatabaseClient, input: CreateCronTaskLogInput): Promise<CronTaskLogRecord> {
  const rows = await db.insert(v1SysCronTaskLogs).values({
    taskId: input.taskId,
    status: input.status,
    startedAt: input.startedAt ?? null,
    finishedAt: input.finishedAt ?? null,
    result: input.result ?? null,
    errorMessage: input.errorMessage ?? null,
  }).returning({
    id: v1SysCronTaskLogs.id,
    taskId: v1SysCronTaskLogs.taskId,
    status: v1SysCronTaskLogs.status,
    startedAt: v1SysCronTaskLogs.startedAt,
    finishedAt: v1SysCronTaskLogs.finishedAt,
    result: v1SysCronTaskLogs.result,
    errorMessage: v1SysCronTaskLogs.errorMessage,
    createdAt: v1SysCronTaskLogs.createdAt,
  })

  return rows[0]!
}

export async function updateCronTaskLog(
  db: DatabaseClient,
  id: bigint,
  input: UpdateCronTaskLogInput,
): Promise<void> {
  await db.update(v1SysCronTaskLogs).set({
    ...('status' in input ? { status: input.status } : {}),
    ...('finishedAt' in input ? { finishedAt: input.finishedAt } : {}),
    ...('result' in input ? { result: input.result } : {}),
    ...('errorMessage' in input ? { errorMessage: input.errorMessage } : {}),
  }).where(eq(v1SysCronTaskLogs.id, id))
}

export async function getCronTaskLogs(
  db: DatabaseClient,
  taskId: bigint,
  limit = 50,
): Promise<CronTaskLogRecord[]> {
  return db.select({
    id: v1SysCronTaskLogs.id,
    taskId: v1SysCronTaskLogs.taskId,
    status: v1SysCronTaskLogs.status,
    startedAt: v1SysCronTaskLogs.startedAt,
    finishedAt: v1SysCronTaskLogs.finishedAt,
    result: v1SysCronTaskLogs.result,
    errorMessage: v1SysCronTaskLogs.errorMessage,
    createdAt: v1SysCronTaskLogs.createdAt,
  }).from(v1SysCronTaskLogs).where(eq(v1SysCronTaskLogs.taskId, taskId)).orderBy(desc(v1SysCronTaskLogs.createdAt)).limit(limit)
}
