import { describe, expect, it } from 'vitest'
import {
  buildActiveHoursSQL,
  buildActivitySQL,
  buildBehaviorSQL,
  buildDeviceSQL,
  buildPreferredBoardsSQL,
  buildUpsertProfileSQL,
} from './profile.service'

describe('profile SQL builders', () => {
  it('should build activity aggregation SQL with 30d window', () => {
    const sql = buildActivitySQL()
    expect(sql).toContain('v1_analytics_user_daily')
    expect(sql).toContain('30')
    expect(sql).toContain('user_id')
    expect(sql).toContain('page_views')
  })

  it('should build behavior aggregation SQL', () => {
    const sql = buildBehaviorSQL()
    expect(sql).toContain('v1_analytics_user_daily')
    expect(sql).toContain('posts')
    expect(sql).toContain('comments')
    expect(sql).toContain('interactions')
  })

  it('should build device preference SQL from events', () => {
    const sql = buildDeviceSQL()
    expect(sql).toContain('v1_analytics_events')
    expect(sql).toContain('device_type')
    expect(sql).toContain('user_id')
  })

  it('should build active hours SQL', () => {
    const sql = buildActiveHoursSQL()
    expect(sql).toContain('v1_analytics_events')
    expect(sql).toContain('EXTRACT')
    expect(sql).toContain('client_ts')
  })

  it('should build preferred boards SQL from page paths', () => {
    const sql = buildPreferredBoardsSQL()
    expect(sql).toContain('v1_analytics_events')
    expect(sql).toContain('page')
    expect(sql).toContain('\'/s/\'')
  })

  it('should build upsert profile SQL preserving first_seen_at on update', () => {
    const sql = buildUpsertProfileSQL()
    expect(sql).toContain('v1_analytics_user_profiles')
    expect(sql).toContain('ON CONFLICT')
    expect(sql).toContain('user_id')
    expect(sql).toContain('activity_level')
    expect(sql).toContain('behavior_type')
    expect(sql).toContain('value_tier')
    // first_seen_at should use COALESCE to preserve existing value
    const updatePart = sql.split('DO UPDATE SET')[1]!
    expect(updatePart).toContain('COALESCE(v1_analytics_user_profiles.first_seen_at, EXCLUDED.first_seen_at)')
  })
})
