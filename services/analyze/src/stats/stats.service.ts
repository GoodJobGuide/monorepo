import type { Pool, PoolClient } from 'pg'
import { Inject, Injectable } from '@nestjs/common'
import { DATABASE_POOL } from '../common/constants'

export function buildOverviewTodaySQL(): string {
  return `
    SELECT
      COUNT(*) FILTER (WHERE event = 'page_view')::int AS pv,
      COUNT(DISTINCT visitor_id)::int AS uv,
      COUNT(DISTINCT session_id)::int AS sessions
    FROM v1_analytics_events
    WHERE server_ts >= CURRENT_DATE
      AND server_ts < CURRENT_DATE + INTERVAL '1 day'
  `
}

export function buildOverviewTrendSQL(): string {
  return `
    SELECT
      server_ts::date::text AS date,
      COUNT(*) FILTER (WHERE event = 'page_view')::int AS pv,
      COUNT(DISTINCT visitor_id)::int AS uv,
      COUNT(DISTINCT session_id)::int AS sessions
    FROM v1_analytics_events
    WHERE server_ts >= CURRENT_DATE - $1::int * INTERVAL '1 day'
      AND server_ts < CURRENT_DATE
    GROUP BY server_ts::date
    ORDER BY date ASC
  `
}

export function buildActiveUsersSQL(): string {
  return `
    SELECT
      date::text,
      COUNT(DISTINCT user_id)::int AS dau,
      COALESCE(SUM(page_views), 0)::int AS page_views
    FROM v1_analytics_user_daily
    WHERE date >= CURRENT_DATE - $1::int * INTERVAL '1 day'
      AND date < CURRENT_DATE
    GROUP BY date
    ORDER BY date ASC
  `
}

export function buildTopPagesSQL(): string {
  return `
    SELECT
      page,
      COUNT(*)::int AS pv,
      COUNT(DISTINCT visitor_id)::int AS uv
    FROM v1_analytics_events
    WHERE event = 'page_view'
      AND server_ts >= CURRENT_DATE - $1::int * INTERVAL '1 day'
    GROUP BY page
    ORDER BY pv DESC
    LIMIT $2::int
  `
}

export function buildEventBreakdownSQL(): string {
  return `
    SELECT
      event,
      COUNT(*)::int AS count
    FROM v1_analytics_events
    WHERE server_ts >= CURRENT_DATE - $1::int * INTERVAL '1 day'
    GROUP BY event
    ORDER BY count DESC
  `
}

export function buildSearchKeywordsSQL(): string {
  return `
    SELECT
      properties->>'query' AS keyword,
      COUNT(*)::int AS count
    FROM v1_analytics_events
    WHERE category = 'search'
      AND properties->>'query' IS NOT NULL
      AND server_ts >= CURRENT_DATE - $1::int * INTERVAL '1 day'
    GROUP BY properties->>'query'
    ORDER BY count DESC
    LIMIT $2::int
  `
}

export function buildFunnelSQL(): string {
  return `
    SELECT
      event,
      COUNT(DISTINCT visitor_id)::int AS visitors
    FROM v1_analytics_events
    WHERE server_ts >= CURRENT_DATE - $1::int * INTERVAL '1 day'
    GROUP BY event
  `
}

export function buildProfileDistributionSQL(): string[] {
  return [
    `
      SELECT activity_level AS label, COUNT(*)::int AS count
      FROM v1_analytics_user_profiles
      WHERE activity_level IS NOT NULL
      GROUP BY activity_level
      ORDER BY count DESC
    `,
    `
      SELECT behavior_type AS label, COUNT(*)::int AS count
      FROM v1_analytics_user_profiles
      WHERE behavior_type IS NOT NULL
      GROUP BY behavior_type
      ORDER BY count DESC
    `,
    `
      SELECT value_tier AS label, COUNT(*)::int AS count
      FROM v1_analytics_user_profiles
      WHERE value_tier IS NOT NULL
      GROUP BY value_tier
      ORDER BY count DESC
    `,
    `
      SELECT device_pref AS label, COUNT(*)::int AS count
      FROM v1_analytics_user_profiles
      WHERE device_pref IS NOT NULL
      GROUP BY device_pref
      ORDER BY count DESC
    `,
  ]
}

export function buildUserRankingSQL(): string {
  return `
    SELECT
      ud.user_id::text AS user_id,
      COALESCE(u.username, '') AS username,
      COALESCE(u.nickname, '') AS nickname,
      COALESCE(u.avatar_url, '') AS avatar_url,
      SUM(ud.page_views)::int AS page_views,
      SUM(ud.interactions)::int AS interactions,
      SUM(ud.posts)::int AS posts,
      SUM(ud.comments)::int AS comments,
      SUM(ud.searches)::int AS searches,
      SUM(ud.duration_ms)::bigint AS duration_ms,
      COUNT(*)::int AS active_days,
      MAX(ud.date)::text AS last_active_date,
      COALESCE(p.activity_level, 'silent') AS activity_level,
      COALESCE(p.behavior_type, 'lurker') AS behavior_type,
      COALESCE(p.value_tier, 'dormant') AS value_tier,
      COALESCE(p.device_pref, 'desktop') AS device_pref
    FROM v1_analytics_user_daily ud
    LEFT JOIN v1_biz_users u ON ud.user_id = u.id
    LEFT JOIN v1_analytics_user_profiles p ON ud.user_id = p.user_id
    WHERE ud.date >= CURRENT_DATE - $1::int * INTERVAL '1 day'
    GROUP BY ud.user_id, u.username, u.nickname, u.avatar_url,
             p.activity_level, p.behavior_type, p.value_tier, p.device_pref
    ORDER BY page_views DESC
    LIMIT $2::int
  `
}

export function buildUserTimelineSQL(): string {
  return `
    SELECT
      date::text,
      page_views::int,
      interactions::int,
      posts::int,
      comments::int,
      searches::int,
      duration_ms::bigint
    FROM v1_analytics_user_daily
    WHERE user_id = $1::bigint
      AND date >= CURRENT_DATE - $2::int * INTERVAL '1 day'
    ORDER BY date ASC
  `
}

const FUNNEL_ORDER = [
  { event: 'page_view', label: '页面浏览' },
  { event: 'scroll_depth', label: '滚动深度' },
  { event: 'click', label: '点击' },
  { event: 'comment_create', label: '发表评论' },
  { event: 'post_create', label: '发帖' },
]

@Injectable()
export class StatsService {
  constructor(
    @Inject(DATABASE_POOL) private readonly pool: Pool,
  ) {}

  async getOverview(days: number): Promise<{ today: unknown, trend: unknown[] }> {
    const client: PoolClient = await this.pool.connect()
    try {
      const todayResult = await client.query(buildOverviewTodaySQL())
      const trendResult = await client.query(buildOverviewTrendSQL(), [days])
      return {
        today: todayResult.rows[0] ?? { pv: 0, uv: 0, sessions: 0 },
        trend: trendResult.rows,
      }
    }
    finally {
      client.release()
    }
  }

  async getActiveUsers(days: number): Promise<unknown[]> {
    const result = await this.pool.query(buildActiveUsersSQL(), [days])
    return result.rows
  }

  async getTopPages(days: number, limit: number): Promise<unknown[]> {
    const result = await this.pool.query(buildTopPagesSQL(), [days, limit])
    return result.rows
  }

  async getEventBreakdown(days: number): Promise<unknown[]> {
    const result = await this.pool.query(buildEventBreakdownSQL(), [days])
    return result.rows
  }

  async getSearchKeywords(days: number, limit: number): Promise<unknown[]> {
    const result = await this.pool.query(buildSearchKeywordsSQL(), [days, limit])
    return result.rows
  }

  async getFunnel(days: number): Promise<{ event: string, label: string, visitors: number }[]> {
    const result = await this.pool.query(buildFunnelSQL(), [days])
    const map = new Map<string, number>()
    for (const row of result.rows as { event: string, visitors: number }[]) {
      map.set(row.event, row.visitors)
    }
    return FUNNEL_ORDER.map(({ event, label }) => ({
      event,
      label,
      visitors: map.get(event) ?? 0,
    }))
  }

  async getUserRanking(days: number, limit: number): Promise<unknown[]> {
    const result = await this.pool.query(buildUserRankingSQL(), [days, limit])
    return result.rows
  }

  async getUserTimeline(userId: string, days: number): Promise<unknown[]> {
    const result = await this.pool.query(buildUserTimelineSQL(), [userId, days])
    return result.rows
  }

  async getProfileDistribution(): Promise<{
    activityLevel: unknown[]
    behaviorType: unknown[]
    valueTier: unknown[]
    devicePref: unknown[]
  }> {
    const sqls = buildProfileDistributionSQL()
    const client: PoolClient = await this.pool.connect()
    try {
      const [activityResult, behaviorResult, valueResult, deviceResult] = await Promise.all([
        client.query(sqls[0]!),
        client.query(sqls[1]!),
        client.query(sqls[2]!),
        client.query(sqls[3]!),
      ])
      return {
        activityLevel: activityResult.rows,
        behaviorType: behaviorResult.rows,
        valueTier: valueResult.rows,
        devicePref: deviceResult.rows,
      }
    }
    finally {
      client.release()
    }
  }
}
