export type EventCategory = 'auto' | 'interaction' | 'content' | 'search'

export interface TrackEvent {
  visitorId: string
  userId?: string
  sessionId: string
  event: string
  category: EventCategory
  properties: Record<string, unknown>
  page: string
  referrer?: string
  timestamp: number
  screen: string
  locale: string
  userAgent: string
  app: string
}

export interface TrackerOptions {
  endpoint: string
  app: string
  batchSize?: number
  flushInterval?: number
  immediate?: string[]
  debug?: boolean
}

export interface TrackerInstance {
  track: (event: string, properties?: Record<string, unknown>, category?: EventCategory) => void
  identify: (userId: string) => void
  destroy: () => void
}
