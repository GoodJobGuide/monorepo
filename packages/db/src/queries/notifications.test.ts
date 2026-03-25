import type { CreateNotificationInput, NotificationType } from './notifications'

import { describe, expect, it } from 'vitest'

describe('notificationType', () => {
  it('should match database enum values', () => {
    const types: NotificationType[] = [
      'reply',
      'mention',
      'like',
      'favorite',
      'system',
      'review_result',
      'board_application_result',
      'feedback_result',
    ]

    expect(types).toHaveLength(8)
    expect(types).toContain('reply')
    expect(types).toContain('system')
  })
})

describe('createNotificationInput', () => {
  it('should construct a valid notification input', () => {
    const input: CreateNotificationInput = {
      userId: BigInt(1),
      type: 'reply',
      title: '有人回复了你的帖子',
      relatedPostId: 'uuid-post-id',
      metadata: { actorUserId: '2' },
    }

    expect(input.userId).toBe(BigInt(1))
    expect(input.type).toBe('reply')
    expect(input.title).toBe('有人回复了你的帖子')
    expect(input.relatedPostId).toBe('uuid-post-id')
    expect(input.body).toBeUndefined()
  })

  it('should support all optional fields', () => {
    const input: CreateNotificationInput = {
      userId: BigInt(1),
      type: 'system',
      title: '系统通知',
      body: '这是通知正文',
      relatedPostId: 'post-uuid',
      relatedCommentId: 'comment-uuid',
      metadata: { key: 'value' },
    }

    expect(input.body).toBe('这是通知正文')
    expect(input.relatedCommentId).toBe('comment-uuid')
    expect(input.metadata).toEqual({ key: 'value' })
  })
})
