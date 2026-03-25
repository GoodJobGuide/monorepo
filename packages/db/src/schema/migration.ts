import { index, pgTable, uniqueIndex, varchar } from 'drizzle-orm/pg-core'

import { bigIntId, bigIntRef, createdAt, metadataField, nullableTimestamp, updatedAt } from './shared'

export const v1MigrationBatches = pgTable('v1_sys_migration_batches', {
  id: bigIntId(),
  key: varchar('key', { length: 128 }).notNull(),
  source: varchar('source', { length: 128 }).notNull(),
  status: varchar('status', { length: 32 }).notNull(),
  summary: metadataField('summary'),
  startedAt: createdAt('started_at'),
  finishedAt: nullableTimestamp('finished_at'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => ({
  keyUnique: uniqueIndex('v1_migration_batches_key_unique').on(table.key),
}))

export const v1MigrationMappings = pgTable('v1_sys_migration_mappings', {
  id: bigIntId(),
  batchId: bigIntRef('batch_id').notNull().references(() => v1MigrationBatches.id, { onDelete: 'cascade' }),
  sourceTable: varchar('source_table', { length: 128 }).notNull(),
  sourceId: varchar('source_id', { length: 64 }).notNull(),
  targetTable: varchar('target_table', { length: 128 }).notNull(),
  targetId: varchar('target_id', { length: 64 }).notNull(),
  payload: metadataField('payload'),
  createdAt: createdAt(),
}, table => ({
  batchIndex: index('v1_migration_mappings_batch_idx').on(table.batchId),
  sourceUnique: uniqueIndex('v1_migration_mappings_source_unique').on(
    table.sourceTable,
    table.sourceId,
    table.targetTable,
  ),
}))
