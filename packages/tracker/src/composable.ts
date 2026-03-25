import type { EventCategory, TrackerInstance } from './types'
import { inject } from 'vue'

const TRACKER_KEY = Symbol('gj-tracker')

export { TRACKER_KEY }

export function useTracker(): { track: (event: string, properties?: Record<string, unknown>, category?: EventCategory) => void } {
  const tracker = inject<TrackerInstance | null>(TRACKER_KEY, null)
  return {
    track(event: string, properties?: Record<string, unknown>, category?: EventCategory) {
      tracker?.track(event, properties, category)
    },
  }
}
