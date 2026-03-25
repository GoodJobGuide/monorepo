import type { TrackEvent } from '../common/tracker-types'

const VALID_CATEGORIES = new Set(['auto', 'interaction', 'content', 'search'])
const MAX_BATCH_SIZE = 100
const MAX_FUTURE_MS = 60_000 // 允许 1 分钟时钟偏差
const MAX_PAST_MS = 7 * 24 * 60 * 60 * 1000 // 7 天

export function validateEvent(event: Partial<TrackEvent>): boolean {
  if (!event.event || typeof event.event !== 'string')
    return false
  if (!event.page || typeof event.page !== 'string')
    return false
  if (!event.category || !VALID_CATEGORIES.has(event.category))
    return false

  if (typeof event.timestamp === 'number') {
    const now = Date.now()
    if (event.timestamp > now + MAX_FUTURE_MS)
      return false
    if (event.timestamp < now - MAX_PAST_MS)
      return false
  }

  return true
}

export function validateEventBatch(events: Partial<TrackEvent>[]): Partial<TrackEvent>[] {
  return events.filter(validateEvent).slice(0, MAX_BATCH_SIZE)
}
