import type { PoolConfig } from 'pg'
import process from 'node:process'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'

import * as schema from './schema'

export interface CreateDbOptions {
  connectionString?: string
  poolConfig?: PoolConfig
}

export interface DbConnection {
  db: ReturnType<typeof drizzle<typeof schema>>
  pool: Pool
}

export function createDbConnection(options: CreateDbOptions = {}): DbConnection {
  const pool = options.poolConfig
    ? new Pool(options.poolConfig)
    : new Pool({
        connectionString: options.connectionString ?? process.env.DATABASE_URL,
        max: Number(process.env.DB_POOL_MAX) || 20,
        idleTimeoutMillis: Number(process.env.DB_POOL_IDLE_TIMEOUT) || 30_000,
        connectionTimeoutMillis: Number(process.env.DB_POOL_CONNECTION_TIMEOUT) || 5_000,
        allowExitOnIdle: false,
      })

  pool.on('error', (err) => {
    process.stderr.write(`[db-pool] idle client error: ${err.message}\n`)
  })

  return {
    db: drizzle(pool, { schema }),
    pool,
  }
}

export function createDb(options: CreateDbOptions = {}) {
  return createDbConnection(options).db
}

export async function closeDbConnection(connection: DbConnection) {
  await connection.pool.end()
}

export async function enableSlowQueryMonitoring(connection: DbConnection) {
  const { pool } = connection
  try {
    await pool.query(`CREATE EXTENSION IF NOT EXISTS pg_stat_statements`)
    await pool.query(`ALTER SYSTEM SET log_min_duration_statement = '500'`)
    await pool.query(`SELECT pg_reload_conf()`)
    process.stdout.write('[db] slow query monitoring enabled (threshold: 500ms)\n')
  }
  catch (err) {
    process.stderr.write(`[db] failed to enable slow query monitoring: ${err instanceof Error ? err.message : String(err)}\n`)
  }
}

export async function getSlowQueries(connection: DbConnection, options: { limit?: number } = {}) {
  const limit = options.limit ?? 20
  const result = await connection.pool.query(`
    SELECT
      queryid,
      LEFT(query, 200) AS query_preview,
      calls,
      ROUND(total_exec_time::numeric, 2) AS total_ms,
      ROUND(mean_exec_time::numeric, 2) AS mean_ms,
      ROUND(max_exec_time::numeric, 2) AS max_ms,
      rows
    FROM pg_stat_statements
    WHERE userid = (SELECT usesysid FROM pg_user WHERE usename = current_user)
    ORDER BY mean_exec_time DESC
    LIMIT $1
  `, [limit])
  return result.rows
}

export type DatabaseClient = ReturnType<typeof createDb>
