import { describe, expect, it } from 'vitest'
import { getMigrationStatements, getTimescaleStatements } from './migrations'

describe('getMigrationStatements', () => {
  it('returns an array of strings', () => {
    const statements = getMigrationStatements()
    expect(Array.isArray(statements)).toBe(true)
    expect(statements.length).toBeGreaterThan(0)
    for (const stmt of statements) {
      expect(typeof stmt).toBe('string')
      expect(stmt.trim().length).toBeGreaterThan(0)
    }
  })

  it('creates v1_analytics_events table', () => {
    const statements = getMigrationStatements()
    const eventsTable = statements.find(s => s.includes('v1_analytics_events') && s.includes('CREATE TABLE'))
    expect(eventsTable).toBeDefined()
    expect(eventsTable).toContain('visitor_id')
    expect(eventsTable).toContain('user_id')
    expect(eventsTable).toContain('session_id')
    expect(eventsTable).toContain('event')
    expect(eventsTable).toContain('category')
    expect(eventsTable).toContain('properties')
    expect(eventsTable).toContain('JSONB')
    expect(eventsTable).toContain('page')
    expect(eventsTable).toContain('referrer')
    expect(eventsTable).toContain('country')
    expect(eventsTable).toContain('device_type')
    expect(eventsTable).toContain('browser')
    expect(eventsTable).toContain('os')
    expect(eventsTable).toContain('screen')
    expect(eventsTable).toContain('locale')
    expect(eventsTable).toContain('client_ts')
    expect(eventsTable).toContain('TIMESTAMPTZ')
    expect(eventsTable).toContain('server_ts')
    expect(eventsTable).toContain('app')
  })

  it('creates v1_analytics_daily_stats table', () => {
    const statements = getMigrationStatements()
    const dailyStats = statements.find(s => s.includes('v1_analytics_daily_stats') && s.includes('CREATE TABLE'))
    expect(dailyStats).toBeDefined()
    expect(dailyStats).toContain('date')
    expect(dailyStats).toContain('app')
    expect(dailyStats).toContain('event')
    expect(dailyStats).toContain('page')
    expect(dailyStats).toContain('pv')
    expect(dailyStats).toContain('uv')
    expect(dailyStats).toContain('sessions')
    expect(dailyStats).toContain('avg_duration_ms')
    expect(dailyStats).toContain('PRIMARY KEY')
  })

  it('creates v1_analytics_user_daily table', () => {
    const statements = getMigrationStatements()
    const userDaily = statements.find(s => s.includes('v1_analytics_user_daily') && s.includes('CREATE TABLE'))
    expect(userDaily).toBeDefined()
    expect(userDaily).toContain('date')
    expect(userDaily).toContain('user_id')
    expect(userDaily).toContain('page_views')
    expect(userDaily).toContain('interactions')
    expect(userDaily).toContain('posts')
    expect(userDaily).toContain('comments')
    expect(userDaily).toContain('searches')
    expect(userDaily).toContain('duration_ms')
    expect(userDaily).toContain('PRIMARY KEY')
  })

  it('includes indexes on v1_analytics_events', () => {
    const statements = getMigrationStatements()
    const indexStatements = statements.filter(s => s.includes('CREATE INDEX') && s.includes('v1_analytics_events'))
    expect(indexStatements.length).toBeGreaterThanOrEqual(3)
    const indexTargets = indexStatements.join(' ')
    expect(indexTargets).toContain('visitor_id')
    expect(indexTargets).toContain('server_ts')
    expect(indexTargets).toContain('session_id')
  })

  it('should create v1_analytics_user_profiles table', () => {
    const stmts = getMigrationStatements()
    const createProfiles = stmts.find(s => s.includes('v1_analytics_user_profiles'))
    expect(createProfiles).toBeDefined()
    expect(createProfiles).toContain('user_id')
    expect(createProfiles).toContain('activity_level')
    expect(createProfiles).toContain('behavior_type')
    expect(createProfiles).toContain('value_tier')
    expect(createProfiles).toContain('preferred_boards')
    expect(createProfiles).toContain('active_hours')
    expect(createProfiles).toContain('PRIMARY KEY')
  })
})

describe('getTimescaleStatements', () => {
  it('returns an array of strings', () => {
    const statements = getTimescaleStatements()
    expect(Array.isArray(statements)).toBe(true)
    expect(statements.length).toBeGreaterThan(0)
    for (const stmt of statements) {
      expect(typeof stmt).toBe('string')
    }
  })

  it('calls create_hypertable on v1_analytics_events', () => {
    const statements = getTimescaleStatements()
    const hypertable = statements.find(s => s.includes('create_hypertable') && s.includes('v1_analytics_events'))
    expect(hypertable).toBeDefined()
    expect(hypertable).toContain('server_ts')
  })
})
