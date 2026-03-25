import { describe, expect, it } from 'vitest'
import {
  classifyActivityLevel,
  classifyBehaviorType,
  classifyDevicePreference,
  classifyValueTier,
} from './classifiers'

describe('classifyActivityLevel', () => {
  it('should return "silent" for 0 page views', () => {
    expect(classifyActivityLevel({ totalPageViews: 0, totalInteractions: 0, activeDays: 0 })).toBe('silent')
  })

  it('should return "low" for < 30 page views in 30d', () => {
    expect(classifyActivityLevel({ totalPageViews: 15, totalInteractions: 2, activeDays: 3 })).toBe('low')
  })

  it('should return "medium" for 30-150 page views', () => {
    expect(classifyActivityLevel({ totalPageViews: 80, totalInteractions: 10, activeDays: 10 })).toBe('medium')
  })

  it('should return "high" for 150-500 page views', () => {
    expect(classifyActivityLevel({ totalPageViews: 300, totalInteractions: 50, activeDays: 20 })).toBe('high')
  })

  it('should return "core" for > 500 page views', () => {
    expect(classifyActivityLevel({ totalPageViews: 600, totalInteractions: 100, activeDays: 28 })).toBe('core')
  })
})

describe('classifyBehaviorType', () => {
  it('should return "lurker" when mostly viewing', () => {
    expect(classifyBehaviorType({ posts: 0, comments: 0, interactions: 5, pageViews: 100 })).toBe('lurker')
  })

  it('should return "creator" when has posts', () => {
    expect(classifyBehaviorType({ posts: 5, comments: 2, interactions: 20, pageViews: 100 })).toBe('creator')
  })

  it('should return "commenter" when comments > posts', () => {
    expect(classifyBehaviorType({ posts: 0, comments: 10, interactions: 20, pageViews: 100 })).toBe('commenter')
  })

  it('should return "interactor" when high interaction ratio', () => {
    expect(classifyBehaviorType({ posts: 0, comments: 0, interactions: 50, pageViews: 100 })).toBe('interactor')
  })
})

describe('classifyValueTier', () => {
  it('should return "dormant" for no recent activity', () => {
    expect(classifyValueTier({ daysSinceLastActive: 30, activeDays: 0, contentContributions: 0 })).toBe('dormant')
  })

  it('should return "at_risk" for declining activity', () => {
    expect(classifyValueTier({ daysSinceLastActive: 10, activeDays: 5, contentContributions: 2 })).toBe('at_risk')
  })

  it('should return "growing" for recent and increasing', () => {
    expect(classifyValueTier({ daysSinceLastActive: 1, activeDays: 10, contentContributions: 0 })).toBe('growing')
  })

  it('should return "high" for frequent active contributor', () => {
    expect(classifyValueTier({ daysSinceLastActive: 0, activeDays: 20, contentContributions: 10 })).toBe('high')
  })
})

describe('classifyDevicePreference', () => {
  it('should return "desktop" when mostly desktop', () => {
    expect(classifyDevicePreference({ desktop: 80, mobile: 15, tablet: 5 })).toBe('desktop')
  })

  it('should return "mobile" when mostly mobile', () => {
    expect(classifyDevicePreference({ desktop: 10, mobile: 85, tablet: 5 })).toBe('mobile')
  })

  it('should return "mixed" when no clear preference', () => {
    expect(classifyDevicePreference({ desktop: 45, mobile: 40, tablet: 15 })).toBe('mixed')
  })

  it('should default to "desktop" when no data', () => {
    expect(classifyDevicePreference({ desktop: 0, mobile: 0, tablet: 0 })).toBe('desktop')
  })
})
