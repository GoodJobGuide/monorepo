/**
 * Local copy of TrackEvent from @goodjob/tracker/types.
 * Duplicated here because the tracker package is browser-only (DOM lib)
 * and cannot be resolved by the analyze service's Node-targeted tsc build.
 */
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
