import { describe, expect, it } from 'vitest'
import { validateEvent, validateEventBatch } from './validators'

describe('validateEvent', () => {
  const base = {
    visitorId: 'abc-123',
    sessionId: 'def-456',
    event: 'page_view',
    category: 'auto' as const,
    properties: {},
    page: '/',
    timestamp: Date.now(),
    screen: '1920x1080',
    locale: 'zh-CN',
    userAgent: 'Mozilla/5.0',
    app: 'community',
  }

  it('should accept valid event', () => {
    expect(validateEvent(base)).toBe(true)
  })

  it('should reject missing event name', () => {
    expect(validateEvent({ ...base, event: '' })).toBe(false)
  })

  it('should reject missing page', () => {
    expect(validateEvent({ ...base, page: '' })).toBe(false)
  })

  it('should reject invalid category', () => {
    expect(validateEvent({ ...base, category: 'invalid' as any })).toBe(false)
  })

  it('should reject timestamp too far in future', () => {
    expect(validateEvent({ ...base, timestamp: Date.now() + 86_400_000 })).toBe(false)
  })

  it('should reject timestamp too far in past (>7 days)', () => {
    expect(validateEvent({ ...base, timestamp: Date.now() - 8 * 86_400_000 })).toBe(false)
  })
})

describe('validateEventBatch', () => {
  it('should filter out invalid events', () => {
    const events = [
      { visitorId: 'a', sessionId: 'b', event: 'ok', category: 'auto' as const, properties: {}, page: '/', timestamp: Date.now(), screen: '', locale: '', userAgent: '', app: 'community' },
      { visitorId: 'a', sessionId: 'b', event: '', category: 'auto' as const, properties: {}, page: '/', timestamp: Date.now(), screen: '', locale: '', userAgent: '', app: 'community' },
    ]
    const valid = validateEventBatch(events)
    expect(valid).toHaveLength(1)
  })

  it('should cap at 100 events', () => {
    const events = Array.from({ length: 150 }, (_, i) => ({
      visitorId: 'a',
      sessionId: 'b',
      event: `e${i}`,
      category: 'auto' as const,
      properties: {},
      page: '/',
      timestamp: Date.now(),
      screen: '',
      locale: '',
      userAgent: '',
      app: 'community',
    }))
    const valid = validateEventBatch(events)
    expect(valid).toHaveLength(100)
  })
})
