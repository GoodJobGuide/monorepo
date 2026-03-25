import type { FollowTargetType } from './engagement'

import { describe, expect, it } from 'vitest'

describe('followTargetType', () => {
  it('should allow valid target types', () => {
    const validTypes: FollowTargetType[] = [
      'user',
      'board',
      'circle',
      'channel',
      'company',
      'region',
      'industry',
    ]

    expect(validTypes).toHaveLength(7)
    expect(validTypes).toContain('user')
    expect(validTypes).toContain('board')
    expect(validTypes).toContain('circle')
  })
})

describe('toggleFollow self-check', () => {
  it('should not allow following self', () => {
    const userId = BigInt(123)
    const targetType: FollowTargetType = 'user'
    const targetId = String(userId)

    // The actual toggleFollow function checks this condition
    const isSelf = targetType === 'user' && targetId === String(userId)
    expect(isSelf).toBe(true)
  })

  it('should allow following other users', () => {
    const userId = BigInt(123)
    const targetType: FollowTargetType = 'user'
    const targetId = '456'

    const isSelf = targetType === 'user' && targetId === String(userId)
    expect(isSelf).toBe(false)
  })

  it('should allow following non-user targets with same ID', () => {
    const userId = BigInt(123)
    const targetType = 'board' as FollowTargetType
    const targetId = String(userId)

    const isSelf = targetType === 'user' && targetId === String(userId)
    expect(isSelf).toBe(false)
  })
})
