import { describe, expect, it } from 'vitest'
import {
  buildActiveUsersSQL,
  buildEventBreakdownSQL,
  buildFunnelSQL,
  buildOverviewTodaySQL,
  buildOverviewTrendSQL,
  buildProfileDistributionSQL,
  buildSearchKeywordsSQL,
  buildTopPagesSQL,
} from './stats.service'

describe('stats SQL builders', () => {
  it('buildOverviewTodaySQL should query daily_stats for CURRENT_DATE', () => {
    const sql = buildOverviewTodaySQL()
    expect(sql).toContain('v1_analytics_daily_stats')
    expect(sql).toContain('CURRENT_DATE')
    expect(sql).toContain('pv')
    expect(sql).toContain('uv')
    expect(sql).toContain('sessions')
  })

  it('buildOverviewTrendSQL should use $1 param with ::int cast for date range', () => {
    const sql = buildOverviewTrendSQL()
    expect(sql).toContain('v1_analytics_daily_stats')
    expect(sql).toContain('$1::int')
    expect(sql).toContain('INTERVAL')
    expect(sql).toContain('pv')
    expect(sql).toContain('uv')
    expect(sql).toContain('sessions')
    expect(sql).toContain('GROUP BY date')
    expect(sql).toContain('ORDER BY date')
  })

  it('buildActiveUsersSQL should query user_daily with $1 days param', () => {
    const sql = buildActiveUsersSQL()
    expect(sql).toContain('v1_analytics_user_daily')
    expect(sql).toContain('$1::int')
    expect(sql).toContain('INTERVAL')
    expect(sql).toContain('dau')
    expect(sql).toContain('page_views')
    expect(sql).toContain('GROUP BY date')
  })

  it('buildTopPagesSQL should filter by page_view event with $1 days and $2 limit', () => {
    const sql = buildTopPagesSQL()
    expect(sql).toContain('v1_analytics_daily_stats')
    expect(sql).toContain('page_view')
    expect(sql).toContain('$1::int')
    expect(sql).toContain('$2::int')
    expect(sql).toContain('LIMIT')
    expect(sql).toContain('GROUP BY page')
  })

  it('buildEventBreakdownSQL should group by event from daily_stats with $1 days param', () => {
    const sql = buildEventBreakdownSQL()
    expect(sql).toContain('v1_analytics_daily_stats')
    expect(sql).toContain('$1::int')
    expect(sql).toContain('INTERVAL')
    expect(sql).toContain('GROUP BY event')
    expect(sql).toContain('count')
  })

  it('buildSearchKeywordsSQL should extract query from properties JSONB with $1 days and $2 limit', () => {
    const sql = buildSearchKeywordsSQL()
    expect(sql).toContain('v1_analytics_events')
    expect(sql).toContain('category = \'search\'')
    expect(sql).toContain('properties->>\'query\'')
    expect(sql).toContain('$1::int')
    expect(sql).toContain('$2::int')
    expect(sql).toContain('LIMIT')
  })

  it('buildFunnelSQL should count distinct visitors per event with $1 days param', () => {
    const sql = buildFunnelSQL()
    expect(sql).toContain('v1_analytics_events')
    expect(sql).toContain('COUNT(DISTINCT visitor_id)')
    expect(sql).toContain('$1::int')
    expect(sql).toContain('INTERVAL')
    expect(sql).toContain('GROUP BY event')
  })

  it('buildProfileDistributionSQL should return 4 SQLs for activity_level, behavior_type, value_tier, device_pref', () => {
    const sqls = buildProfileDistributionSQL()
    expect(sqls).toHaveLength(4)
    expect(sqls[0]).toContain('activity_level')
    expect(sqls[1]).toContain('behavior_type')
    expect(sqls[2]).toContain('value_tier')
    expect(sqls[3]).toContain('device_pref')
    for (const sql of sqls) {
      expect(sql).toContain('v1_analytics_user_profiles')
      expect(sql).toContain('COUNT(*)')
      expect(sql).toContain('GROUP BY')
    }
  })
})
