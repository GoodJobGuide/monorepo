import { describe, expect, it } from 'vitest'
import { buildDailyStatsUpsertSQL, buildUserDailyUpsertSQL } from './aggregation.service'

describe('aggregation SQL builders', () => {
  it('should generate daily stats upsert SQL with date parameter', () => {
    const sql = buildDailyStatsUpsertSQL()
    expect(sql).toContain('INSERT INTO v1_analytics_daily_stats')
    expect(sql).toContain('ON CONFLICT')
    expect(sql).toContain('$1')
  })

  it('should generate user daily upsert SQL', () => {
    const sql = buildUserDailyUpsertSQL()
    expect(sql).toContain('INSERT INTO v1_analytics_user_daily')
    expect(sql).toContain('ON CONFLICT')
    expect(sql).toContain('$1')
  })
})
