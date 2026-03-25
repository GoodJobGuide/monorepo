import type { EventCategory, TrackerOptions, TrackEvent } from './types'

export interface RawEvent {
  event: string
  category: EventCategory
  properties: Record<string, unknown>
  page: string
}

export interface IdentitySnapshot {
  visitorId: string
  sessionId: string
  userId?: string
}

type IdentityProvider = () => IdentitySnapshot

const MAX_QUEUE_SIZE = 100

export class TrackerCore {
  private readonly endpoint: string
  private readonly app: string
  private readonly batchSize: number
  private readonly flushInterval: number
  private readonly immediate: Set<string>
  private readonly debug: boolean

  private queue: TrackEvent[] = []
  private identityProvider: IdentityProvider | undefined
  private timer: ReturnType<typeof setInterval> | undefined

  constructor(options: TrackerOptions) {
    this.endpoint = options.endpoint
    this.app = options.app
    this.batchSize = options.batchSize ?? 20
    this.flushInterval = options.flushInterval ?? 10_000
    this.immediate = new Set(options.immediate ?? [])
    this.debug = options.debug ?? false

    this.timer = setInterval(() => {
      void this.flush()
    }, this.flushInterval)
  }

  setIdentityProvider(fn: IdentityProvider): void {
    this.identityProvider = fn
  }

  push(raw: RawEvent): void {
    const identity = this.identityProvider?.() ?? {
      visitorId: 'anonymous',
      sessionId: 'unknown',
    }

    const screen
      = typeof globalThis.screen !== 'undefined'
        ? `${globalThis.screen.width}x${globalThis.screen.height}`
        : ''

    const locale
      = typeof navigator !== 'undefined' && 'language' in navigator
        ? (navigator as { language: string }).language
        : ''

    const userAgent
      = typeof navigator !== 'undefined' ? navigator.userAgent : ''

    const referrer
      = typeof document !== 'undefined' ? document.referrer : ''

    const event: TrackEvent = {
      event: raw.event,
      category: raw.category,
      properties: raw.properties,
      page: raw.page,
      app: this.app,
      timestamp: Date.now(),
      visitorId: identity.visitorId,
      sessionId: identity.sessionId,
      ...(identity.userId !== undefined ? { userId: identity.userId } : {}),
      screen,
      locale,
      userAgent,
      ...(referrer ? { referrer } : {}),
    }

    if (this.immediate.has(raw.event)) {
      void this.sendEvents([event])
      return
    }

    this.queue.push(event)

    if (this.queue.length >= this.batchSize) {
      void this.flush()
    }
  }

  async flush(): Promise<void> {
    if (this.queue.length === 0)
      return

    const batch = this.queue.splice(0, this.queue.length)
    await this.sendEvents(batch)
  }

  private async sendEvents(events: TrackEvent[]): Promise<void> {
    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ events }),
        keepalive: true,
      })

      if (!response.ok && this.debug) {
        console.warn('[tracker] non-ok response', response.status)
      }
    }
    catch (err) {
      if (this.debug) {
        console.error('[tracker] flush failed', err)
      }
      // Re-queue events, capped at MAX_QUEUE_SIZE
      const available = MAX_QUEUE_SIZE - this.queue.length
      if (available > 0) {
        this.queue.push(...events.slice(0, available))
      }
    }
  }

  flushBeacon(): void {
    if (this.queue.length === 0)
      return
    if (typeof navigator === 'undefined' || typeof navigator.sendBeacon !== 'function')
      return

    const batch = this.queue.splice(0, this.queue.length)
    const payload = JSON.stringify({ events: batch })
    const blob = new Blob([payload], { type: 'application/json' })
    navigator.sendBeacon(this.endpoint, blob)
  }

  destroy(): void {
    if (this.timer !== undefined) {
      clearInterval(this.timer)
      this.timer = undefined
    }
    this.flushBeacon()
  }
}
