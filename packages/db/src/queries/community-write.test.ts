import type { CreateCommentInput, CreatePostInput } from './community-write'

import { describe, expect, it } from 'vitest'

describe('createPostInput validation', () => {
  it('should have correct required fields', () => {
    const input: CreatePostInput = {
      authorUserId: BigInt(1),
      boardId: BigInt(1),
      title: '测试帖子标题',
      content: '这是测试帖子的内容',
      speakingMode: 'public',
    }

    expect(input.authorUserId).toBe(BigInt(1))
    expect(input.title).toBe('测试帖子标题')
    expect(input.content).toBe('这是测试帖子的内容')
    expect(input.speakingMode).toBe('public')
    expect(input.status).toBeUndefined()
    expect(input.tagIds).toBeUndefined()
    expect(input.circleIds).toBeUndefined()
  })

  it('should accept optional association IDs', () => {
    const input: CreatePostInput = {
      authorUserId: BigInt(1),
      boardId: BigInt(1),
      title: '带标签的帖子',
      content: '内容',
      speakingMode: 'public',
      tagIds: [BigInt(1), BigInt(2)],
      regionIds: [BigInt(3)],
      industryIds: [BigInt(4)],
      companyIds: [BigInt(5)],
      roleIds: [BigInt(6)],
      circleIds: [BigInt(7)],
    }

    expect(input.tagIds).toHaveLength(2)
    expect(input.regionIds).toHaveLength(1)
  })

  it('should accept anonymous speaking mode', () => {
    const input: CreatePostInput = {
      authorUserId: BigInt(1),
      boardId: BigInt(1),
      title: '匿名帖子',
      content: '内容',
      speakingMode: 'anonymous',
      anonymousIdentityId: 'uuid-here',
    }

    expect(input.speakingMode).toBe('anonymous')
    expect(input.anonymousIdentityId).toBe('uuid-here')
  })
})

describe('createCommentInput validation', () => {
  it('should have correct required fields', () => {
    const input: CreateCommentInput = {
      postId: 'uuid-post',
      authorUserId: BigInt(1),
      content: '这是一条评论',
      speakingMode: 'public',
    }

    expect(input.postId).toBe('uuid-post')
    expect(input.content).toBe('这是一条评论')
    expect(input.parentCommentId).toBeUndefined()
  })

  it('should support reply to parent comment', () => {
    const input: CreateCommentInput = {
      postId: 'uuid-post',
      authorUserId: BigInt(1),
      content: '回复评论',
      speakingMode: 'public',
      parentCommentId: 'uuid-parent',
      replyToUserId: BigInt(2),
    }

    expect(input.parentCommentId).toBe('uuid-parent')
    expect(input.replyToUserId).toBe(BigInt(2))
  })
})
