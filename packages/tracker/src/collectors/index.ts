import type { TrackerCore } from '../core'

export interface Collector {
  install: (core: TrackerCore) => void
  uninstall: () => void
}

export { createClickCollector } from './click'
export { createPageLeaveCollector } from './page-leave'
export { createPageViewCollector } from './page-view'
export { createScrollCollector } from './scroll'
export { createSessionCollector } from './session'
