import type { Pool } from 'pg'
import { Inject, Injectable, Logger } from '@nestjs/common'
import { DATABASE_POOL } from '../common/constants'
import {
  classifyActivityLevel,
  classifyBehaviorType,
  classifyDevicePreference,
  classifyValueTier,
} from './classifiers'

// ── SQL 构建器（导出用于测试）──

export function buildActivitySQL(): string {
  return `
    SELECT
      user_id,
      SUM(page_views)::int AS total_page_views,
      SUM(interactions)::int AS total_interactions,
      COUNT(*)::int AS active_days,
      MAX(date) AS last_active_date
    FROM v1_analytics_user_daily
    WHERE date >= CURRENT_DATE - INTERVAL '30 days'
    GROUP BY user_id
  `
}

export function buildBehaviorSQL(): string {
  return `
    SELECT
      user_id,
      SUM(posts)::int AS posts,
      SUM(comments)::int AS comments,
      SUM(interactions)::int AS interactions,
      SUM(page_views)::int AS page_views
    FROM v1_analytics_user_daily
    WHERE date >= CURRENT_DATE - INTERVAL '30 days'
    GROUP BY user_id
  `
}

export function buildDeviceSQL(): string {
  return `
    SELECT
      user_id,
      COUNT(*) FILTER (WHERE device_type = 'desktop')::int AS desktop,
      COUNT(*) FILTER (WHERE device_type = 'mobile')::int AS mobile,
      COUNT(*) FILTER (WHERE device_type = 'tablet')::int AS tablet
    FROM v1_analytics_events
    WHERE user_id IS NOT NULL
      AND server_ts >= CURRENT_DATE - INTERVAL '30 days'
    GROUP BY user_id
  `
}

export function buildActiveHoursSQL(): string {
  return `
    SELECT
      user_id,
      EXTRACT(HOUR FROM client_ts)::int AS hour,
      COUNT(*)::int AS cnt
    FROM v1_analytics_events
    WHERE user_id IS NOT NULL
      AND server_ts >= CURRENT_DATE - INTERVAL '30 days'
    GROUP BY user_id, EXTRACT(HOUR FROM client_ts)
    ORDER BY user_id, cnt DESC
  `
}

export function buildPreferredBoardsSQL(): string {
  return `
    SELECT
      user_id,
      SPLIT_PART(page, '/', 3) AS board_slug,
      COUNT(*)::int AS visit_count
    FROM v1_analytics_events
    WHERE user_id IS NOT NULL
      AND page LIKE '/s/' || '%'
      AND server_ts >= CURRENT_DATE - INTERVAL '30 days'
    GROUP BY user_id, SPLIT_PART(page, '/', 3)
    ORDER BY user_id, visit_count DESC
  `
}

export function buildUpsertProfileSQL(): string {
  return `
    INSERT INTO v1_analytics_user_profiles
      (user_id, activity_level, behavior_type, value_tier, preferred_boards,
       preferred_tags, active_hours, device_pref, first_seen_at, last_seen_at, computed_at)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
    ON CONFLICT (user_id)
    DO UPDATE SET
      activity_level = EXCLUDED.activity_level,
      behavior_type = EXCLUDED.behavior_type,
      value_tier = EXCLUDED.value_tier,
      preferred_boards = EXCLUDED.preferred_boards,
      preferred_tags = EXCLUDED.preferred_tags,
      active_hours = EXCLUDED.active_hours,
      device_pref = EXCLUDED.device_pref,
      first_seen_at = COALESCE(v1_analytics_user_profiles.first_seen_at, EXCLUDED.first_seen_at),
      last_seen_at = EXCLUDED.last_seen_at,
      computed_at = NOW()
  `
}

// ── 类型 ──

interface ActivityRow {
  user_id: string
  total_page_views: number
  total_interactions: number
  active_days: number
  last_active_date: string
}

interface BehaviorRow {
  user_id: string
  posts: number
  comments: number
  interactions: number
  page_views: number
}

interface DeviceRow {
  user_id: string
  desktop: number
  mobile: number
  tablet: number
}

interface HourRow {
  user_id: string
  hour: number
  cnt: number
}

interface BoardRow {
  user_id: string
  board_slug: string
  visit_count: number
}

// ── Service ──

@Injectable()
export class ProfileService {
  private readonly logger = new Logger(ProfileService.name)

  constructor(
    @Inject(DATABASE_POOL) private readonly pool: Pool,
  ) {}

  async computeAllProfiles(): Promise<number> {
    const client = await this.pool.connect()
    try {
      // 注意：PoolClient 不支持并发查询，必须顺序执行
      const activityResult = await client.query<ActivityRow>(buildActivitySQL())
      const behaviorResult = await client.query<BehaviorRow>(buildBehaviorSQL())
      const deviceResult = await client.query<DeviceRow>(buildDeviceSQL())
      const hoursResult = await client.query<HourRow>(buildActiveHoursSQL())
      const boardsResult = await client.query<BoardRow>(buildPreferredBoardsSQL())

      // 2. 按 user_id 建索引
      const activityMap = new Map(activityResult.rows.map(r => [r.user_id, r]))
      const behaviorMap = new Map(behaviorResult.rows.map(r => [r.user_id, r]))
      const deviceMap = new Map(deviceResult.rows.map(r => [r.user_id, r]))

      // 活跃时段：按用户聚合取 top 5
      const hoursMap = new Map<string, Array<{ hour: number, weight: number }>>()
      for (const row of hoursResult.rows) {
        const existing = hoursMap.get(row.user_id) ?? []
        if (existing.length < 5) {
          existing.push({ hour: row.hour, weight: row.cnt })
        }
        hoursMap.set(row.user_id, existing)
      }

      // 偏好板块：按用户聚合取 top 3
      const boardsMap = new Map<string, Array<{ slug: string, score: number }>>()
      for (const row of boardsResult.rows) {
        const existing = boardsMap.get(row.user_id) ?? []
        if (existing.length < 3) {
          existing.push({ slug: row.board_slug, score: row.visit_count })
        }
        boardsMap.set(row.user_id, existing)
      }

      // 3. 合并所有维度，生成每个用户的画像
      const allUserIds = new Set([
        ...activityMap.keys(),
        ...behaviorMap.keys(),
        ...deviceMap.keys(),
      ])

      let count = 0
      const upsertSQL = buildUpsertProfileSQL()

      for (const userId of allUserIds) {
        const activity = activityMap.get(userId)
        const behavior = behaviorMap.get(userId)
        const device = deviceMap.get(userId)

        const now = new Date()
        const lastActiveDate = activity?.last_active_date ? new Date(activity.last_active_date) : null
        const daysSinceLastActive = lastActiveDate
          ? Math.floor((now.getTime() - lastActiveDate.getTime()) / (24 * 60 * 60 * 1000))
          : 999

        const activityLevel = classifyActivityLevel({
          totalPageViews: activity?.total_page_views ?? 0,
          totalInteractions: activity?.total_interactions ?? 0,
          activeDays: activity?.active_days ?? 0,
        })

        const behaviorType = classifyBehaviorType({
          posts: behavior?.posts ?? 0,
          comments: behavior?.comments ?? 0,
          interactions: behavior?.interactions ?? 0,
          pageViews: behavior?.page_views ?? 0,
        })

        const valueTier = classifyValueTier({
          daysSinceLastActive,
          activeDays: activity?.active_days ?? 0,
          contentContributions: (behavior?.posts ?? 0) + (behavior?.comments ?? 0),
        })

        const devicePref = classifyDevicePreference({
          desktop: device?.desktop ?? 0,
          mobile: device?.mobile ?? 0,
          tablet: device?.tablet ?? 0,
        })

        const activeHours = hoursMap.get(userId) ?? []
        const preferredBoards = boardsMap.get(userId) ?? []

        await client.query(upsertSQL, [
          userId,
          activityLevel,
          behaviorType,
          valueTier,
          JSON.stringify(preferredBoards),
          JSON.stringify([]), // preferred_tags — 后续扩展
          JSON.stringify(activeHours),
          devicePref,
          lastActiveDate?.toISOString() ?? null, // first_seen_at (仅首次 INSERT 时设置)
          lastActiveDate?.toISOString() ?? null, // last_seen_at
        ])
        count++
      }

      this.logger.log(`Computed profiles for ${count} users`)
      return count
    }
    catch (err) {
      this.logger.error('Profile computation failed', err instanceof Error ? err.stack : String(err))
      return 0
    }
    finally {
      client.release()
    }
  }

  async getUserProfile(userId: string): Promise<Record<string, unknown> | null> {
    const client = await this.pool.connect()
    try {
      const result = await client.query(
        'SELECT * FROM v1_analytics_user_profiles WHERE user_id = $1',
        [userId],
      )
      return (result.rows[0] as Record<string, unknown>) ?? null
    }
    finally {
      client.release()
    }
  }

  async getUserTimeline(userId: string, days: number = 30): Promise<Array<Record<string, unknown>>> {
    const client = await this.pool.connect()
    try {
      const result = await client.query(
        `SELECT date, page_views, interactions, posts, comments, searches, duration_ms
         FROM v1_analytics_user_daily
         WHERE user_id = $1 AND date >= CURRENT_DATE - $2::int * INTERVAL '1 day'
         ORDER BY date DESC`,
        [userId, days],
      )
      return result.rows as Array<Record<string, unknown>>
    }
    finally {
      client.release()
    }
  }
}
