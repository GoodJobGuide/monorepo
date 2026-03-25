import { index, pgTable, varchar } from 'drizzle-orm/pg-core'

import { v1Users } from './identity'
import {
  announcementStatusEnum,
  bigIntId,
  bigIntRef,
  boolField,
  createdAt,
  cronTaskStatusEnum,
  intField,
  longText,
  metadataField,
  nameField,
  nullableTimestamp,
  shortText,
  titleField,
  updatedAt,
} from './shared'

export const v1SysCronTasks = pgTable('v1_sys_cron_tasks', {
  id: bigIntId(),
  name: nameField(),
  description: shortText('description'),
  cronExpression: varchar('cron_expression', { length: 100 }).notNull(),
  taskType: varchar('task_type', { length: 50 }).notNull(),
  taskConfig: metadataField('task_config'),
  enabled: boolField('enabled', true),
  lastRunAt: nullableTimestamp('last_run_at'),
  nextRunAt: nullableTimestamp('next_run_at'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
})

export const v1SysCronTaskLogs = pgTable('v1_sys_cron_task_logs', {
  id: bigIntId(),
  taskId: bigIntRef('task_id').notNull().references(() => v1SysCronTasks.id, { onDelete: 'cascade' }),
  status: cronTaskStatusEnum('status').notNull(),
  startedAt: nullableTimestamp('started_at'),
  finishedAt: nullableTimestamp('finished_at'),
  result: metadataField('result'),
  errorMessage: longText('error_message'),
  createdAt: createdAt(),
}, table => ({
  taskIdIndex: index('v1_sys_cron_task_logs_task_id_idx').on(table.taskId),
}))

export const v1SysAnnouncements = pgTable('v1_sys_announcements', {
  id: bigIntId(),
  title: titleField(),
  content: longText('content').notNull(),
  status: announcementStatusEnum('status').default('draft').notNull(),
  priority: intField('priority', 0),
  publishedAt: nullableTimestamp('published_at'),
  createdBy: bigIntRef('created_by').notNull().references(() => v1Users.id, { onDelete: 'restrict' }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  statusIndex: index('v1_sys_announcements_status_idx').on(table.status),
  publishedAtIndex: index('v1_sys_announcements_published_at_idx').on(table.publishedAt),
}))
