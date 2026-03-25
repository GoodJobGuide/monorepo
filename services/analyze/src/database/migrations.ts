import type { Pool } from 'pg'
import process from 'node:process'

export function getMigrationStatements(): string[] {
  return [
    `CREATE TABLE IF NOT EXISTS v1_analytics_events (
      id BIGSERIAL,
      visitor_id TEXT NOT NULL,
      user_id BIGINT,
      session_id TEXT NOT NULL,
      event TEXT NOT NULL,
      category TEXT NOT NULL,
      properties JSONB NOT NULL DEFAULT '{}',
      page TEXT NOT NULL DEFAULT '',
      referrer TEXT NOT NULL DEFAULT '',
      country TEXT NOT NULL DEFAULT '',
      device_type TEXT NOT NULL DEFAULT '',
      browser TEXT NOT NULL DEFAULT '',
      os TEXT NOT NULL DEFAULT '',
      screen TEXT NOT NULL DEFAULT '',
      locale TEXT NOT NULL DEFAULT '',
      client_ts TIMESTAMPTZ NOT NULL,
      server_ts TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      app TEXT NOT NULL DEFAULT '',
      PRIMARY KEY (id, server_ts)
    )`,

    `CREATE TABLE IF NOT EXISTS v1_analytics_daily_stats (
      date DATE NOT NULL,
      app TEXT NOT NULL DEFAULT '',
      event TEXT NOT NULL,
      page TEXT NOT NULL DEFAULT '',
      pv BIGINT NOT NULL DEFAULT 0,
      uv BIGINT NOT NULL DEFAULT 0,
      sessions BIGINT NOT NULL DEFAULT 0,
      avg_duration_ms BIGINT NOT NULL DEFAULT 0,
      PRIMARY KEY (date, app, event, page)
    )`,

    `CREATE TABLE IF NOT EXISTS v1_analytics_user_daily (
      date DATE NOT NULL,
      user_id BIGINT NOT NULL,
      page_views BIGINT NOT NULL DEFAULT 0,
      interactions BIGINT NOT NULL DEFAULT 0,
      posts BIGINT NOT NULL DEFAULT 0,
      comments BIGINT NOT NULL DEFAULT 0,
      searches BIGINT NOT NULL DEFAULT 0,
      duration_ms BIGINT NOT NULL DEFAULT 0,
      PRIMARY KEY (date, user_id)
    )`,

    `CREATE TABLE IF NOT EXISTS v1_analytics_user_profiles (
  user_id          BIGINT PRIMARY KEY,
  activity_level   TEXT NOT NULL DEFAULT 'silent',
  behavior_type    TEXT NOT NULL DEFAULT 'lurker',
  value_tier       TEXT NOT NULL DEFAULT 'dormant',
  preferred_boards JSONB NOT NULL DEFAULT '[]',
  preferred_tags   JSONB NOT NULL DEFAULT '[]',
  active_hours     JSONB NOT NULL DEFAULT '[]',
  device_pref      TEXT NOT NULL DEFAULT 'desktop',
  first_seen_at    TIMESTAMPTZ,
  last_seen_at     TIMESTAMPTZ,
  computed_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
)`,

    `CREATE INDEX IF NOT EXISTS idx_analytics_events_visitor_id ON v1_analytics_events (visitor_id)`,
    `CREATE INDEX IF NOT EXISTS idx_analytics_events_user_id ON v1_analytics_events (user_id)`,
    `CREATE INDEX IF NOT EXISTS idx_analytics_events_session_id ON v1_analytics_events (session_id)`,
    `CREATE INDEX IF NOT EXISTS idx_analytics_events_event ON v1_analytics_events (event)`,
    `CREATE INDEX IF NOT EXISTS idx_analytics_events_category ON v1_analytics_events (category)`,
    `CREATE INDEX IF NOT EXISTS idx_analytics_events_page ON v1_analytics_events (page)`,
    `CREATE INDEX IF NOT EXISTS idx_analytics_events_server_ts ON v1_analytics_events (server_ts DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_analytics_events_app ON v1_analytics_events (app)`,
  ]
}

export function getTimescaleStatements(): string[] {
  return [
    `SELECT create_hypertable('v1_analytics_events', 'server_ts', if_not_exists => TRUE, migrate_data => TRUE)`,
  ]
}

export async function runMigrations(pool: Pool): Promise<void> {
  const client = await pool.connect()
  try {
    const baseStatements = getMigrationStatements()
    for (const sql of baseStatements) {
      await client.query(sql)
    }

    const timescaleStatements = getTimescaleStatements()
    for (const sql of timescaleStatements) {
      try {
        await client.query(sql)
      }
      catch (err) {
        const message = err instanceof Error ? err.message : String(err)
        process.stderr.write(`[analyze] TimescaleDB migration skipped (extension may not be installed): ${message}\n`)
      }
    }
  }
  finally {
    client.release()
  }
}
