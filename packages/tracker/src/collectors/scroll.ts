import type { TrackerCore } from '../core'
import type { Collector } from './index'

const MILESTONES = [25, 50, 75, 100] as const
const CHECK_INTERVAL = 2000

export function createScrollCollector(): Collector {
  let timer: ReturnType<typeof setInterval> | undefined
  let reportedMilestones = new Set<number>()
  let maxPercent = 0

  function getScrollPercent(): number {
    if (typeof document === 'undefined' || typeof window === 'undefined')
      return 0
    const scrollTop = window.scrollY || document.documentElement.scrollTop
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight
    if (docHeight <= 0)
      return 100
    return Math.min(100, Math.round((scrollTop / docHeight) * 100))
  }

  return {
    install(core: TrackerCore) {
      reportedMilestones = new Set<number>()
      maxPercent = 0

      timer = setInterval(() => {
        const current = getScrollPercent()
        if (current > maxPercent) {
          maxPercent = current
        }

        for (const milestone of MILESTONES) {
          if (maxPercent >= milestone && !reportedMilestones.has(milestone)) {
            reportedMilestones.add(milestone)
            core.push({
              event: 'scroll_depth',
              category: 'auto',
              properties: { maxPercent: milestone },
              page: typeof location !== 'undefined' ? location.pathname + location.search : '',
            })
          }
        }
      }, CHECK_INTERVAL)
    },

    uninstall() {
      if (timer !== undefined) {
        clearInterval(timer)
        timer = undefined
      }
    },
  }
}
