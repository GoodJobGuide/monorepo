import type { EventCategory, TrackerInstance, TrackerOptions } from './types'
import { createClickCollector, createPageLeaveCollector, createPageViewCollector, createScrollCollector, createSessionCollector } from './collectors'
import { TrackerCore } from './core'
import { IdentityManager } from './identity'

export { TrackerCore } from './core'
export { IdentityManager } from './identity'
export type { EventCategory, TrackerInstance, TrackerOptions, TrackEvent } from './types'

export function createTracker(options: TrackerOptions): TrackerInstance {
  const identity = new IdentityManager()
  const core = new TrackerCore(options)
  core.setIdentityProvider(() => identity.getIdentity())

  const collectors = [
    createPageViewCollector(),
    createPageLeaveCollector(),
    createScrollCollector(),
    createClickCollector(),
    createSessionCollector(),
  ]
  for (const collector of collectors) {
    collector.install(core)
  }

  return {
    track(event: string, properties: Record<string, unknown> = {}, category: EventCategory = 'interaction') {
      core.push({
        event,
        category,
        properties,
        page: typeof location !== 'undefined' ? location.pathname + location.search : '',
      })
    },
    identify(userId: string) {
      identity.identify(userId)
    },
    destroy() {
      for (const collector of collectors) {
        collector.uninstall()
      }
      core.destroy()
    },
  }
}
