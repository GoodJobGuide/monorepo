import type { Pool } from 'pg'
import { Inject, Injectable, Logger } from '@nestjs/common'
import { DATABASE_POOL } from '../common/constants'

export function buildDailyStatsUpsertSQL(): string {
  return `
    INSERT INTO v1_analytics_daily_stats (date, app, event, page, pv, uv, sessions, avg_duration_ms)
    SELECT
      $1::date AS date,
      app,
      event,
      COALESCE(page, '') AS page,
      COUNT(*) AS pv,
      COUNT(DISTINCT visitor_id) AS uv,
      COUNT(DISTINCT session_id) AS sessions,
      COALESCE(AVG((properties->>'duration')::bigint) FILTER (WHERE event = 'page_leave' AND properties->>'duration' IS NOT NULL), 0) AS avg_duration_ms
    FROM v1_analytics_events
    WHERE server_ts >= $1::date
      AND server_ts < ($1::date + INTERVAL '1 day')
    GROUP BY app, event, page
    ON CONFLICT (date, app, event, page)
    DO UPDATE SET
      pv = EXCLUDED.pv,
      uv = EXCLUDED.uv,
      sessions = EXCLUDED.sessions,
      avg_duration_ms = EXCLUDED.avg_duration_ms
  `
}

export function buildUserDailyUpsertSQL(): string {
  return `
    INSERT INTO v1_analytics_user_daily (date, user_id, page_views, interactions, posts, comments, searches, duration_ms)
    SELECT
      $1::date AS date,
      user_id,
      COUNT(*) FILTER (WHERE event = 'page_view') AS page_views,
      COUNT(*) FILTER (WHERE category = 'interaction') AS interactions,
      COUNT(*) FILTER (WHERE event = 'post_create') AS posts,
      COUNT(*) FILTER (WHERE event = 'comment_create') AS comments,
      COUNT(*) FILTER (WHERE category = 'search') AS searches,
      COALESCE(SUM((properties->>'duration')::bigint) FILTER (WHERE event = 'page_leave'), 0) AS duration_ms
    FROM v1_analytics_events
    WHERE server_ts >= $1::date
      AND server_ts < ($1::date + INTERVAL '1 day')
      AND user_id IS NOT NULL
    GROUP BY user_id
    ON CONFLICT (date, user_id)
    DO UPDATE SET
      page_views = EXCLUDED.page_views,
      interactions = EXCLUDED.interactions,
      posts = EXCLUDED.posts,
      comments = EXCLUDED.comments,
      searches = EXCLUDED.searches,
      duration_ms = EXCLUDED.duration_ms
  `
}

@Injectable()
export class AggregationService {
  private readonly logger = new Logger(AggregationService.name)

  constructor(
    @Inject(DATABASE_POOL) private readonly pool: Pool,
  ) {}

  async aggregateDay(date: string): Promise<void> {
    const client = await this.pool.connect()
    try {
      await client.query(buildDailyStatsUpsertSQL(), [date])
      this.logger.log(`Daily stats aggregated for ${date}`)

      await client.query(buildUserDailyUpsertSQL(), [date])
      this.logger.log(`User daily aggregated for ${date}`)
    }
    catch (err) {
      this.logger.error(`Aggregation failed for ${date}`, err instanceof Error ? err.stack : String(err))
    }
    finally {
      client.release()
    }
  }
}
