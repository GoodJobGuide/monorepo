import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TrackerCore } from './core'

const ENDPOINT = 'https://api.example.com/track'
const APP = 'test-app'

function makeCore(overrides: Record<string, unknown> = {}) {
  return new TrackerCore({
    endpoint: ENDPOINT,
    app: APP,
    batchSize: 3,
    flushInterval: 5000,
    ...overrides,
  })
}

function makeRaw(event = 'click', category = 'interaction' as const) {
  return { event, category, properties: {}, page: '/test' }
}

describe('trackerCore', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true }))
    // Minimal browser globals for enrichment
    vi.stubGlobal('navigator', {
      userAgent: 'test-ua',
      sendBeacon: vi.fn().mockReturnValue(true),
    })
    vi.stubGlobal('screen', { width: 1920, height: 1080 })
    vi.stubGlobal('document', { referrer: 'https://ref.example.com' })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('should buffer events until batchSize is reached', async () => {
    const core = makeCore({ batchSize: 3 })
    core.push(makeRaw('e1'))
    core.push(makeRaw('e2'))
    expect(fetch).not.toHaveBeenCalled()
    core.push(makeRaw('e3')) // hits batchSize
    // flush is async — allow microtasks to settle
    await Promise.resolve()
    expect(fetch).toHaveBeenCalledTimes(1)
    core.destroy()
  })

  it('should flush on timer interval', async () => {
    const core = makeCore({ batchSize: 100, flushInterval: 5000 })
    core.push(makeRaw('e1'))
    expect(fetch).not.toHaveBeenCalled()
    vi.advanceTimersByTime(5000)
    await Promise.resolve()
    expect(fetch).toHaveBeenCalledTimes(1)
    core.destroy()
  })

  it('should send immediately for events in the immediate list', async () => {
    const core = makeCore({ batchSize: 100, immediate: ['page_view'] })
    core.push({ event: 'page_view', category: 'auto', properties: {}, page: '/' })
    await Promise.resolve()
    expect(fetch).toHaveBeenCalledTimes(1)
    core.destroy()
  })

  it('should send correct payload format (POST with { events: [...] } body)', async () => {
    const core = makeCore({ batchSize: 1 })
    core.setIdentityProvider(() => ({
      visitorId: 'visitor-1',
      sessionId: 'session-1',
      userId: 'user-1',
    }))
    core.push(makeRaw('btn_click', 'interaction'))
    await Promise.resolve()

    expect(fetch).toHaveBeenCalledWith(
      ENDPOINT,
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
        keepalive: true,
      }),
    )

    const callArgs = vi.mocked(fetch).mock.calls[0]
    const body = JSON.parse((callArgs![1] as RequestInit).body as string)
    expect(body).toHaveProperty('events')
    expect(Array.isArray(body.events)).toBe(true)
    expect(body.events).toHaveLength(1)

    const evt = body.events[0]
    expect(evt).toMatchObject({
      event: 'btn_click',
      category: 'interaction',
      page: '/test',
      app: APP,
      visitorId: 'visitor-1',
      sessionId: 'session-1',
      userId: 'user-1',
    })
    expect(typeof evt.timestamp).toBe('number')
    expect(evt.screen).toBe('1920x1080')
    expect(evt.userAgent).toBe('test-ua')
    core.destroy()
  })

  it('should push events back to queue on fetch failure (max 100)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network error')))
    const core = makeCore({ batchSize: 1 })
    core.push(makeRaw('fail_event'))
    await Promise.resolve()
    await Promise.resolve() // allow rejection to propagate
    // The event should be re-queued; we can verify by flushing again and checking fetch is called
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true }))
    await core.flush()
    const calls = vi.mocked(fetch).mock.calls
    const body = JSON.parse((calls[0]![1] as RequestInit).body as string)
    expect(body.events[0].event).toBe('fail_event')
    core.destroy()
  })

  it('should not exceed 100 items when re-queuing on failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockImplementation(() => {
      return Promise.reject(new Error('network'))
    }))
    const core = makeCore({ batchSize: 1 })
    // Push 110 events one by one (each triggers immediate flush via batchSize=1)
    // Reset to batchSize=200 so we can control flushing manually
    const core2 = makeCore({ batchSize: 200, flushInterval: 9999999 })
    for (let i = 0; i < 110; i++) {
      core2.push(makeRaw(`e${i}`))
    }
    await core2.flush()
    await Promise.resolve()
    await Promise.resolve()
    // Internal queue should be capped at 100
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true }))
    await core2.flush()
    const body = JSON.parse((vi.mocked(fetch).mock.calls[0]![1] as RequestInit).body as string)
    expect(body.events.length).toBeLessThanOrEqual(100)
    core.destroy()
    core2.destroy()
  })
})
