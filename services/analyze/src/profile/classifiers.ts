// ── 活跃度分级 ──
export type ActivityLevel = 'silent' | 'low' | 'medium' | 'high' | 'core'

interface ActivityInput {
  totalPageViews: number
  totalInteractions: number
  activeDays: number
}

export function classifyActivityLevel(input: ActivityInput): ActivityLevel {
  const { totalPageViews } = input
  if (totalPageViews === 0)
    return 'silent'
  if (totalPageViews < 30)
    return 'low'
  if (totalPageViews < 150)
    return 'medium'
  if (totalPageViews < 500)
    return 'high'
  return 'core'
}

// ── 行为类型判定 ──
export type BehaviorType = 'creator' | 'interactor' | 'lurker' | 'commenter'

interface BehaviorInput {
  posts: number
  comments: number
  interactions: number
  pageViews: number
}

export function classifyBehaviorType(input: BehaviorInput): BehaviorType {
  const { posts, comments, interactions, pageViews } = input
  if (posts >= 3)
    return 'creator'
  if (comments >= 5 && comments > posts)
    return 'commenter'
  if (pageViews > 0 && interactions / pageViews > 0.3)
    return 'interactor'
  return 'lurker'
}

// ── 价值分层（RFM 简化版）──
export type ValueTier = 'high' | 'growing' | 'at_risk' | 'dormant'

interface ValueInput {
  daysSinceLastActive: number
  activeDays: number
  contentContributions: number
}

export function classifyValueTier(input: ValueInput): ValueTier {
  const { daysSinceLastActive, activeDays, contentContributions } = input
  if (daysSinceLastActive > 14)
    return 'dormant'
  if (daysSinceLastActive > 7 || activeDays < 7)
    return 'at_risk'
  if (activeDays >= 15 && contentContributions >= 5)
    return 'high'
  return 'growing'
}

// ── 设备偏好 ──
export type DevicePreference = 'desktop' | 'mobile' | 'mixed'

interface DeviceInput {
  desktop: number
  mobile: number
  tablet: number
}

export function classifyDevicePreference(input: DeviceInput): DevicePreference {
  const total = input.desktop + input.mobile + input.tablet
  if (total === 0)
    return 'desktop'
  const desktopRatio = input.desktop / total
  const mobileRatio = (input.mobile + input.tablet) / total
  if (desktopRatio >= 0.7)
    return 'desktop'
  if (mobileRatio >= 0.7)
    return 'mobile'
  return 'mixed'
}
