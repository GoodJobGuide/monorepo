import type { DatabaseClient } from '../client'
import { and, eq, sql } from 'drizzle-orm'

import {
  v1PollOptions,
  v1PollVotes,
  v1PostCircles,
  v1PostComments,
  v1PostCompanies,
  v1PostIndustries,
  v1PostPageVisits,
  v1PostPolls,
  v1PostRegions,
  v1PostRoles,
  v1Posts,
  v1PostTags,
  v1Tags,
} from '../schema'

const HTML_TAG_RE = /<[^>]*>/g
const NBSP_RE = /&nbsp;/g

function stripHtmlTags(html: string) {
  return html.replace(HTML_TAG_RE, '').replace(NBSP_RE, ' ').trim()
}

// ──────────────── 帖子 CRUD ────────────────

export interface CreatePostInput {
  authorUserId?: bigint | undefined
  boardId: bigint
  title: string
  content: string
  excerpt?: string | undefined
  speakingMode: 'public' | 'anonymous'
  anonymousIdentityId?: string | undefined
  status?: 'draft' | 'pending_review' | 'published' | undefined
  metadata?: Record<string, unknown> | undefined
  tagIds?: bigint[] | undefined
  companyIds?: bigint[] | undefined
  regionIds?: bigint[] | undefined
  industryIds?: bigint[] | undefined
  roleIds?: bigint[] | undefined
  circleIds?: bigint[] | undefined
  pollOptions?: string[] | undefined
  pollAllowMultiple?: boolean | undefined
  pollDeadline?: Date | undefined
}

export async function createPost(db: DatabaseClient, input: CreatePostInput) {
  return db.transaction(async (tx) => {
    const isAnonymous = input.speakingMode === 'anonymous'
    const [post] = await tx.insert(v1Posts).values({
      authorUserId: isAnonymous ? undefined : input.authorUserId,
      boardId: input.boardId,
      title: input.title,
      content: input.content,
      excerpt: input.excerpt ?? stripHtmlTags(input.content).slice(0, 200),
      speakingMode: input.speakingMode,
      anonymousIdentityId: isAnonymous ? input.anonymousIdentityId : undefined,
      status: input.status ?? 'published',
      publishedAt: input.status === 'draft' ? null : new Date(),
      metadata: input.metadata,
    }).returning()

    const postId = post!.id

    if (input.tagIds?.length) {
      const uniqueTagIds = [...new Set(input.tagIds)]
      await tx.insert(v1PostTags).values(
        uniqueTagIds.map(tagId => ({ postId, tagId })),
      )
    }
    if (input.companyIds?.length) {
      await tx.insert(v1PostCompanies).values(
        input.companyIds.map(companyId => ({ postId, companyId })),
      )
    }
    if (input.regionIds?.length) {
      await tx.insert(v1PostRegions).values(
        input.regionIds.map(regionId => ({ postId, regionId })),
      )
    }
    if (input.industryIds?.length) {
      await tx.insert(v1PostIndustries).values(
        input.industryIds.map(industryId => ({ postId, industryId })),
      )
    }
    if (input.roleIds?.length) {
      await tx.insert(v1PostRoles).values(
        input.roleIds.map(roleId => ({ postId, roleId })),
      )
    }
    if (input.circleIds?.length) {
      await tx.insert(v1PostCircles).values(
        input.circleIds.map(circleId => ({ postId, circleId })),
      )
    }

    // 创建投票
    if (input.pollOptions?.length) {
      const [poll] = await tx.insert(v1PostPolls).values({
        postId,
        allowMultiple: input.pollAllowMultiple ?? false,
        votingDeadline: input.pollDeadline ?? null,
      }).returning()

      await tx.insert(v1PollOptions).values(
        input.pollOptions.map((text, idx) => ({
          pollId: poll!.id,
          text,
          sortOrder: idx,
        })),
      )
    }

    return post!
  })
}

/**
 * Ownership check:
 *  - Public post: authorUserId must match currentUserId.
 *  - Anonymous post: anonymousIdentityId must match currentIdentityId (from token).
 */
async function resolvePostOwnership(
  db: DatabaseClient,
  postId: string,
  params: { currentIdentityId?: string, currentUserId: bigint },
) {
  const [row] = await db
    .select({
      id: v1Posts.id,
      authorUserId: v1Posts.authorUserId,
      anonymousIdentityId: v1Posts.anonymousIdentityId,
      speakingMode: v1Posts.speakingMode,
    })
    .from(v1Posts)
    .where(eq(v1Posts.id, postId))
    .limit(1)

  if (!row)
    return false
  if (row.speakingMode === 'anonymous') {
    return !!params.currentIdentityId && row.anonymousIdentityId === params.currentIdentityId
  }
  return !!row.authorUserId && row.authorUserId === params.currentUserId
}

export async function updatePost(
  db: DatabaseClient,
  postId: string,
  params: { currentIdentityId?: string, currentUserId: bigint },
  updates: Partial<Pick<CreatePostInput, 'title' | 'content' | 'excerpt'>> & { metadata?: Record<string, unknown>, status?: 'draft' | 'pending_review' | 'published' | 'rejected' | 'hidden' | 'archived' },
) {
  const owns = await resolvePostOwnership(db, postId, params)
  if (!owns)
    return null

  // 内容变化时自动重新生成 excerpt（除非显式提供了 excerpt）
  if (updates.content && !updates.excerpt) {
    updates.excerpt = stripHtmlTags(updates.content).slice(0, 200)
  }

  const [post] = await db
    .update(v1Posts)
    .set({ ...updates, updatedAt: new Date() })
    .where(eq(v1Posts.id, postId))
    .returning()
  return post ?? null
}

export async function softDeletePost(
  db: DatabaseClient,
  postId: string,
  params: { currentIdentityId?: string, currentUserId: bigint },
) {
  const owns = await resolvePostOwnership(db, postId, params)
  if (!owns)
    return null

  const [post] = await db
    .update(v1Posts)
    .set({ status: 'archived', updatedAt: new Date() })
    .where(eq(v1Posts.id, postId))
    .returning()
  return post ?? null
}

// ──────────────── 评论 CRUD ────────────────

export interface CreateCommentInput {
  postId: string
  authorUserId?: bigint | undefined
  content: string
  parentCommentId?: string | undefined
  replyToUserId?: bigint | undefined
  speakingMode: 'public' | 'anonymous'
  anonymousIdentityId?: string | undefined
  status?: 'published' | 'pending_review' | undefined
  metadata?: Record<string, unknown> | undefined
}

export async function createComment(db: DatabaseClient, input: CreateCommentInput) {
  const isAnonymous = input.speakingMode === 'anonymous'
  const [comment] = await db.insert(v1PostComments).values({
    postId: input.postId,
    authorUserId: isAnonymous ? undefined : input.authorUserId,
    content: input.content,
    parentCommentId: input.parentCommentId,
    replyToUserId: isAnonymous ? undefined : input.replyToUserId,
    speakingMode: input.speakingMode,
    anonymousIdentityId: isAnonymous ? input.anonymousIdentityId : undefined,
    status: input.status ?? 'published',
    metadata: input.metadata,
  }).returning()

  // 更新帖子评论计数和最后评论时间
  await db
    .update(v1Posts)
    .set({
      commentCount: sql`${v1Posts.commentCount} + 1`,
      lastCommentAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(v1Posts.id, input.postId))

  return comment
}

export async function softDeleteComment(
  db: DatabaseClient,
  commentId: string,
  params: { currentIdentityId?: string, currentUserId: bigint },
) {
  const [row] = await db
    .select({
      authorUserId: v1PostComments.authorUserId,
      anonymousIdentityId: v1PostComments.anonymousIdentityId,
      speakingMode: v1PostComments.speakingMode,
    })
    .from(v1PostComments)
    .where(eq(v1PostComments.id, commentId))
    .limit(1)

  if (!row)
    return null
  const isOwner = row.speakingMode === 'anonymous'
    ? (!!params.currentIdentityId && row.anonymousIdentityId === params.currentIdentityId)
    : (!!row.authorUserId && row.authorUserId === params.currentUserId)
  if (!isOwner)
    return null

  const [comment] = await db
    .update(v1PostComments)
    .set({ status: 'hidden', updatedAt: new Date() })
    .where(eq(v1PostComments.id, commentId))
    .returning()

  if (comment) {
    // 级联隐藏所有子评论
    const hiddenCount = await hideChildComments(db, commentId)

    await db
      .update(v1Posts)
      .set({
        commentCount: sql`GREATEST(${v1Posts.commentCount} - ${1 + hiddenCount}, 0)`,
        updatedAt: new Date(),
      })
      .where(eq(v1Posts.id, comment.postId))
  }

  return comment ?? null
}

/**
 * 递归隐藏指定评论的所有子评论，返回被隐藏的子评论数量
 */
async function hideChildComments(db: DatabaseClient, parentId: string): Promise<number> {
  const children = await db
    .select({ id: v1PostComments.id })
    .from(v1PostComments)
    .where(and(
      eq(v1PostComments.parentCommentId, parentId),
      eq(v1PostComments.status, 'published'),
    ))

  if (children.length === 0)
    return 0

  let count = 0
  for (const child of children) {
    await db
      .update(v1PostComments)
      .set({ status: 'hidden', updatedAt: new Date() })
      .where(eq(v1PostComments.id, child.id))
    count += 1
    count += await hideChildComments(db, child.id)
  }
  return count
}

// ──────────────── 投票 ────────────────

export async function submitPollVote(
  db: DatabaseClient,
  userId: bigint,
  postId: string,
  optionIds: string[],
  anonymousIdentityId?: string | undefined,
) {
  const polls = await db
    .select({ id: v1PostPolls.id, allowMultiple: v1PostPolls.allowMultiple, votingDeadline: v1PostPolls.votingDeadline })
    .from(v1PostPolls)
    .where(eq(v1PostPolls.postId, postId))
    .limit(1)

  const poll = polls[0]
  if (!poll) {
    return null
  }

  if (poll.votingDeadline && poll.votingDeadline < new Date()) {
    return { expired: true }
  }

  if (!poll.allowMultiple && optionIds.length > 1) {
    return { error: 'single_choice_only' }
  }

  // 确定投票身份：匿名投票使用 anonymousIdentityId，否则使用 userId
  const isAnonymousVote = !!anonymousIdentityId
  const voterCondition = isAnonymousVote
    ? eq(v1PollVotes.anonymousIdentityId, anonymousIdentityId)
    : eq(v1PollVotes.userId, userId)

  return db.transaction(async (tx) => {
    // 删除旧投票
    const oldVotes = await tx
      .select({ optionId: v1PollVotes.optionId })
      .from(v1PollVotes)
      .where(and(eq(v1PollVotes.pollId, poll.id), voterCondition))

    for (const old of oldVotes) {
      await tx
        .update(v1PollOptions)
        .set({ voteCount: sql`GREATEST(${v1PollOptions.voteCount} - 1, 0)` })
        .where(eq(v1PollOptions.id, old.optionId))
    }

    await tx
      .delete(v1PollVotes)
      .where(and(eq(v1PollVotes.pollId, poll.id), voterCondition))

    // 插入新投票
    if (optionIds.length > 0) {
      const voteValues = isAnonymousVote
        ? optionIds.map(optionId => ({ pollId: poll.id, optionId, anonymousIdentityId, userId }))
        : optionIds.map(optionId => ({ pollId: poll.id, optionId, userId }))

      await tx.insert(v1PollVotes).values(voteValues)

      for (const optionId of optionIds) {
        await tx
          .update(v1PollOptions)
          .set({ voteCount: sql`${v1PollOptions.voteCount} + 1` })
          .where(eq(v1PollOptions.id, optionId))
      }
    }

    // 更新总票数（计算唯一投票者，包含匿名和实名）
    const countResult = await tx
      .select({
        count: sql<number>`(
          count(DISTINCT ${v1PollVotes.userId})
          + count(DISTINCT ${v1PollVotes.anonymousIdentityId})
          - count(DISTINCT CASE WHEN ${v1PollVotes.anonymousIdentityId} IS NOT NULL AND ${v1PollVotes.userId} IS NOT NULL THEN ${v1PollVotes.userId} END)
        )::int`,
      })
      .from(v1PollVotes)
      .where(eq(v1PollVotes.pollId, poll.id))

    const totalVotes = countResult[0]?.count ?? 0
    await tx
      .update(v1PostPolls)
      .set({ totalVotes, updatedAt: new Date() })
      .where(eq(v1PostPolls.id, poll.id))

    return { voted: true, totalVotes }
  })
}

export async function getPostPollData(
  db: DatabaseClient,
  postId: string,
  userId?: bigint | undefined,
  anonymousIdentityId?: string | undefined,
) {
  const polls = await db
    .select()
    .from(v1PostPolls)
    .where(eq(v1PostPolls.postId, postId))
    .limit(1)

  const poll = polls[0]
  if (!poll) {
    return null
  }

  const options = await db
    .select()
    .from(v1PollOptions)
    .where(eq(v1PollOptions.pollId, poll.id))
    .orderBy(v1PollOptions.sortOrder)

  let votedOptionIds: string[] = []
  // 查询当前用户或匿名身份的已投票选项
  const voterCondition = anonymousIdentityId
    ? eq(v1PollVotes.anonymousIdentityId, anonymousIdentityId)
    : userId
      ? eq(v1PollVotes.userId, userId)
      : null

  if (voterCondition) {
    const votes = await db
      .select({ optionId: v1PollVotes.optionId })
      .from(v1PollVotes)
      .where(and(eq(v1PollVotes.pollId, poll.id), voterCondition))
    votedOptionIds = votes.map(v => v.optionId)
  }

  return {
    id: poll.id,
    allowMultiple: poll.allowMultiple,
    votingDeadline: poll.votingDeadline?.toISOString() ?? null,
    totalVotes: poll.totalVotes,
    isExpired: poll.votingDeadline ? poll.votingDeadline < new Date() : false,
    options: options.map(o => ({
      id: o.id,
      text: o.text,
      voteCount: o.voteCount,
      sortOrder: o.sortOrder,
    })),
    votedOptionIds,
  }
}

// ──────────────── 浏览记录 ────────────────

export async function recordPostPageVisit(
  db: DatabaseClient,
  postId: string,
  visitorId: string,
  isAnonymous: boolean = false,
) {
  const today = new Date().toISOString().slice(0, 10)
  await db
    .insert(v1PostPageVisits)
    .values({ postId, visitorId, isAnonymous, visitDate: today })
    .onConflictDoNothing()

  // Increment view count
  await db
    .update(v1Posts)
    .set({ viewCount: sql`${v1Posts.viewCount} + 1` })
    .where(eq(v1Posts.id, postId))
}

// ──────────────── 标签创建 ────────────────

const SLUG_WHITESPACE_RE = /\s+/g
const SLUG_INVALID_CHARS_RE = /[^a-z0-9\u4E00-\u9FFF-]/g

export async function createTag(db: DatabaseClient, name: string) {
  const slug = name.toLowerCase().replace(SLUG_WHITESPACE_RE, '-').replace(SLUG_INVALID_CHARS_RE, '')
  const existing = await db
    .select({ id: v1Tags.id, name: v1Tags.name, slug: v1Tags.slug })
    .from(v1Tags)
    .where(eq(v1Tags.slug, slug))
    .limit(1)

  if (existing[0]) {
    return { id: existing[0].id.toString(), name: existing[0].name, slug: existing[0].slug, created: false }
  }

  const [tag] = await db.insert(v1Tags).values({ name, slug }).returning()
  return { id: tag!.id.toString(), name: tag!.name, slug: tag!.slug, created: true }
}
