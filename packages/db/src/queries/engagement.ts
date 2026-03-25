import type { DatabaseClient } from '../client'
import { and, asc, desc, eq, inArray, or, sql } from 'drizzle-orm'

import {
  v1CircleChannels,
  v1CircleMembers,
  v1CircleRegions,
  v1Circles,
  v1CircleThemes,
  v1CommentReactions,
  v1PostComments,
  v1PostFavorites,
  v1PostReactions,
  v1Posts,
  v1Reports,
  v1UserFollows,
} from '../schema'

// ──────────────── 匿名/登录身份统一类型 ────────────────

export interface ActorIdentity {
  userId?: bigint
  anonymousIdentityId?: string
}

function actorCondition(
  table: typeof v1PostReactions | typeof v1CommentReactions | typeof v1PostFavorites | typeof v1UserFollows,
  actor: ActorIdentity,
) {
  if (actor.anonymousIdentityId) {
    return sql`${table.anonymousIdentityId} = ${actor.anonymousIdentityId}`
  }
  return sql`${table.userId} = ${actor.userId!}`
}

function actorValues(actor: ActorIdentity): { userId?: bigint, anonymousIdentityId?: string } {
  if (actor.anonymousIdentityId) {
    return { anonymousIdentityId: actor.anonymousIdentityId }
  }
  return { userId: actor.userId! }
}

// ──────────────── 帖子反应（赞同/反对等） ────────────────

export async function togglePostReaction(
  db: DatabaseClient,
  actor: ActorIdentity,
  postId: string,
  reactionType: string = 'like',
) {
  // 1. 检查是否已有相同反应
  const existing = await db
    .select()
    .from(v1PostReactions)
    .where(
      and(
        eq(v1PostReactions.postId, postId),
        actorCondition(v1PostReactions, actor),
        eq(v1PostReactions.reactionType, reactionType),
      ),
    )
    .limit(1)

  let reacted: boolean

  if (existing.length > 0) {
    // 取消当前反应
    await db
      .delete(v1PostReactions)
      .where(
        and(
          eq(v1PostReactions.postId, postId),
          actorCondition(v1PostReactions, actor),
          eq(v1PostReactions.reactionType, reactionType),
        ),
      )
    reacted = false
  }
  else {
    // 互斥：添加新反应前，删除对立反应
    const oppositeType = reactionType === 'like' ? 'dislike' : 'like'
    await db
      .delete(v1PostReactions)
      .where(
        and(
          eq(v1PostReactions.postId, postId),
          actorCondition(v1PostReactions, actor),
          eq(v1PostReactions.reactionType, oppositeType),
        ),
      )

    await db
      .insert(v1PostReactions)
      .values({ postId, ...actorValues(actor), reactionType })
    reacted = true
  }

  // 2. 从 reactions 表 COUNT 真实数量，同步回 posts 表
  const [likeResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(v1PostReactions)
    .where(and(eq(v1PostReactions.postId, postId), eq(v1PostReactions.reactionType, 'like')))

  const [dislikeResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(v1PostReactions)
    .where(and(eq(v1PostReactions.postId, postId), eq(v1PostReactions.reactionType, 'dislike')))

  const likeCount = likeResult?.count ?? 0
  const dislikeCount = dislikeResult?.count ?? 0

  await db
    .update(v1Posts)
    .set({ reactionCount: likeCount, dislikeCount })
    .where(eq(v1Posts.id, postId))

  return { reacted, reactionType, likeCount, dislikeCount }
}

// ──────────────── 评论反应（赞同/反对等） ────────────────

export async function toggleCommentReaction(
  db: DatabaseClient,
  actor: ActorIdentity,
  commentId: string,
  reactionType: string = 'like',
) {
  // 1. 检查是否已有相同反应
  const existing = await db
    .select()
    .from(v1CommentReactions)
    .where(
      and(
        eq(v1CommentReactions.commentId, commentId),
        actorCondition(v1CommentReactions, actor),
        eq(v1CommentReactions.reactionType, reactionType),
      ),
    )
    .limit(1)

  let reacted: boolean

  if (existing.length > 0) {
    // 取消当前反应
    await db
      .delete(v1CommentReactions)
      .where(
        and(
          eq(v1CommentReactions.commentId, commentId),
          actorCondition(v1CommentReactions, actor),
          eq(v1CommentReactions.reactionType, reactionType),
        ),
      )
    reacted = false
  }
  else {
    // 互斥：添加新反应前，删除对立反应
    const oppositeType = reactionType === 'like' ? 'dislike' : 'like'
    await db
      .delete(v1CommentReactions)
      .where(
        and(
          eq(v1CommentReactions.commentId, commentId),
          actorCondition(v1CommentReactions, actor),
          eq(v1CommentReactions.reactionType, oppositeType),
        ),
      )

    await db
      .insert(v1CommentReactions)
      .values({ commentId, ...actorValues(actor), reactionType })
    reacted = true
  }

  // 2. 从 comment_reactions 表 COUNT 真实数量，同步回 comments 表
  const [likeResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(v1CommentReactions)
    .where(and(eq(v1CommentReactions.commentId, commentId), eq(v1CommentReactions.reactionType, 'like')))

  const [dislikeResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(v1CommentReactions)
    .where(and(eq(v1CommentReactions.commentId, commentId), eq(v1CommentReactions.reactionType, 'dislike')))

  const likeCount = likeResult?.count ?? 0
  const dislikeCount = dislikeResult?.count ?? 0

  await db
    .update(v1PostComments)
    .set({ reactionCount: likeCount, dislikeCount })
    .where(eq(v1PostComments.id, commentId))

  return { reacted, reactionType, likeCount, dislikeCount }
}

export async function getCommentInfo(
  db: DatabaseClient,
  commentId: string,
) {
  const [row] = await db
    .select({
      authorUserId: v1PostComments.authorUserId,
      parentCommentId: v1PostComments.parentCommentId,
      postId: v1PostComments.postId,
    })
    .from(v1PostComments)
    .where(eq(v1PostComments.id, commentId))
    .limit(1)

  return row ?? null
}

// ──────────────── 帖子收藏 ────────────────

export async function togglePostFavorite(
  db: DatabaseClient,
  actor: ActorIdentity,
  postId: string,
) {
  const existing = await db
    .select()
    .from(v1PostFavorites)
    .where(
      and(
        eq(v1PostFavorites.postId, postId),
        actorCondition(v1PostFavorites, actor),
      ),
    )
    .limit(1)

  if (existing.length > 0) {
    await db
      .delete(v1PostFavorites)
      .where(
        and(
          eq(v1PostFavorites.postId, postId),
          actorCondition(v1PostFavorites, actor),
        ),
      )

    // 减少帖子收藏计数
    await db
      .update(v1Posts)
      .set({ favoriteCount: sql`GREATEST(${v1Posts.favoriteCount} - 1, 0)` })
      .where(eq(v1Posts.id, postId))

    return { favorited: false }
  }

  await db
    .insert(v1PostFavorites)
    .values({ postId, ...actorValues(actor) })

  // 增加帖子收藏计数
  await db
    .update(v1Posts)
    .set({ favoriteCount: sql`${v1Posts.favoriteCount} + 1` })
    .where(eq(v1Posts.id, postId))

  return { favorited: true }
}

// ──────────────── 用户收藏列表 ────────────────

export async function getUserFavorites(
  db: DatabaseClient,
  actor: ActorIdentity,
  page: number,
  pageSize: number,
) {
  const offset = (page - 1) * pageSize

  const favorites = await db
    .select({
      postId: v1PostFavorites.postId,
      createdAt: v1PostFavorites.createdAt,
      postTitle: v1Posts.title,
      postExcerpt: v1Posts.excerpt,
      postStatus: v1Posts.status,
      postCommentCount: v1Posts.commentCount,
      postReactionCount: v1Posts.reactionCount,
      postCreatedAt: v1Posts.createdAt,
    })
    .from(v1PostFavorites)
    .innerJoin(v1Posts, eq(v1PostFavorites.postId, v1Posts.id))
    .where(actorCondition(v1PostFavorites, actor))
    .orderBy(desc(v1PostFavorites.createdAt))
    .limit(pageSize)
    .offset(offset)

  const [countResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(v1PostFavorites)
    .where(actorCondition(v1PostFavorites, actor))

  return {
    items: favorites,
    total: countResult?.count ?? 0,
    page,
    pageSize,
  }
}

// ──────────────── 用户关注/取消关注 ────────────────

export type FollowTargetType = 'user' | 'board' | 'circle' | 'channel' | 'company' | 'region' | 'industry' | 'post' | 'post_hide'

export async function toggleFollow(
  db: DatabaseClient,
  actor: ActorIdentity,
  targetType: FollowTargetType,
  targetId: string,
) {
  // 不能关注自己
  if (targetType === 'user' && actor.userId && targetId === String(actor.userId)) {
    return { followed: false, error: 'CANNOT_FOLLOW_SELF' }
  }

  const existing = await db
    .select()
    .from(v1UserFollows)
    .where(
      and(
        actorCondition(v1UserFollows, actor),
        eq(v1UserFollows.targetType, targetType),
        eq(v1UserFollows.targetId, targetId),
      ),
    )
    .limit(1)

  if (existing.length > 0) {
    await db
      .delete(v1UserFollows)
      .where(
        and(
          actorCondition(v1UserFollows, actor),
          eq(v1UserFollows.targetType, targetType),
          eq(v1UserFollows.targetId, targetId),
        ),
      )
    return { followed: false }
  }

  await db
    .insert(v1UserFollows)
    .values({ ...actorValues(actor), targetType, targetId })

  return { followed: true }
}

// ──────────────── 查询用户关注列表 ────────────────

export async function getUserFollows(
  db: DatabaseClient,
  actor: ActorIdentity,
  targetType: FollowTargetType,
  page: number,
  pageSize: number,
) {
  const offset = (page - 1) * pageSize

  const follows = await db
    .select()
    .from(v1UserFollows)
    .where(
      and(
        actorCondition(v1UserFollows, actor),
        eq(v1UserFollows.targetType, targetType),
      ),
    )
    .orderBy(desc(v1UserFollows.createdAt))
    .limit(pageSize)
    .offset(offset)

  const [countResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(v1UserFollows)
    .where(
      and(
        actorCondition(v1UserFollows, actor),
        eq(v1UserFollows.targetType, targetType),
      ),
    )

  return {
    items: follows,
    total: countResult?.count ?? 0,
    page,
    pageSize,
  }
}

// ──────────────── 查询帖子互动状态（当前用户） ────────────────

export async function getPostInteractionStatus(
  db: DatabaseClient,
  actor: ActorIdentity,
  postId: string,
) {
  const reactions = await db
    .select({ reactionType: v1PostReactions.reactionType })
    .from(v1PostReactions)
    .where(
      and(
        eq(v1PostReactions.postId, postId),
        actorCondition(v1PostReactions, actor),
      ),
    )

  const [favorite] = await db
    .select()
    .from(v1PostFavorites)
    .where(
      and(
        eq(v1PostFavorites.postId, postId),
        actorCondition(v1PostFavorites, actor),
      ),
    )
    .limit(1)

  const [follow] = await db
    .select()
    .from(v1UserFollows)
    .where(
      and(
        actorCondition(v1UserFollows, actor),
        eq(v1UserFollows.targetType, 'post'),
        eq(v1UserFollows.targetId, postId),
      ),
    )
    .limit(1)

  const [postHide] = await db
    .select()
    .from(v1UserFollows)
    .where(
      and(
        actorCondition(v1UserFollows, actor),
        eq(v1UserFollows.targetType, 'post_hide'),
        eq(v1UserFollows.targetId, postId),
      ),
    )
    .limit(1)

  // Check if current user is the post author (public or anonymous)
  const [postOwner] = await db
    .select({
      anonymousIdentityId: v1Posts.anonymousIdentityId,
      authorUserId: v1Posts.authorUserId,
      speakingMode: v1Posts.speakingMode,
    })
    .from(v1Posts)
    .where(eq(v1Posts.id, postId))
    .limit(1)

  const isAuthor = !!postOwner && (
    postOwner.speakingMode === 'anonymous'
      ? (!!actor.anonymousIdentityId && postOwner.anonymousIdentityId === actor.anonymousIdentityId)
      : (!!actor.userId && postOwner.authorUserId === actor.userId)
  )

  // Check which comments under this post are authored by current user (public + anonymous)
  const ownedComments = (actor.userId || actor.anonymousIdentityId)
    ? await db
        .select({ id: v1PostComments.id })
        .from(v1PostComments)
        .where(and(
          eq(v1PostComments.postId, postId),
          eq(v1PostComments.status, 'published'),
          actor.userId && actor.anonymousIdentityId
            ? or(
                eq(v1PostComments.authorUserId, actor.userId),
                eq(v1PostComments.anonymousIdentityId, actor.anonymousIdentityId),
              )
            : actor.userId
              ? eq(v1PostComments.authorUserId, actor.userId)
              : eq(v1PostComments.anonymousIdentityId, actor.anonymousIdentityId!),
        ))
    : []

  const reactionTypes = new Set(reactions.map(r => r.reactionType))

  return {
    disliked: reactionTypes.has('dislike'),
    favorited: !!favorite,
    followed: !!follow,
    hidden: !!postHide,
    isAuthor,
    liked: reactionTypes.has('like'),
    ownedCommentIds: ownedComments.map(c => c.id),
  }
}

// ──────────────── 批量查询帖子互动状态 ────────────────

export async function getPostsInteractionStatus(
  db: DatabaseClient,
  actor: ActorIdentity,
  postIds: string[],
) {
  if (postIds.length === 0)
    return {}

  const reactions = await db
    .select({
      postId: v1PostReactions.postId,
      reactionType: v1PostReactions.reactionType,
    })
    .from(v1PostReactions)
    .where(
      and(
        inArray(v1PostReactions.postId, postIds),
        actorCondition(v1PostReactions, actor),
      ),
    )

  const favorites = await db
    .select({ postId: v1PostFavorites.postId })
    .from(v1PostFavorites)
    .where(
      and(
        inArray(v1PostFavorites.postId, postIds),
        actorCondition(v1PostFavorites, actor),
      ),
    )

  const follows = await db
    .select({ targetId: v1UserFollows.targetId })
    .from(v1UserFollows)
    .where(
      and(
        actorCondition(v1UserFollows, actor),
        eq(v1UserFollows.targetType, 'post'),
        inArray(v1UserFollows.targetId, postIds),
      ),
    )

  const postHides = await db
    .select({ targetId: v1UserFollows.targetId })
    .from(v1UserFollows)
    .where(
      and(
        actorCondition(v1UserFollows, actor),
        eq(v1UserFollows.targetType, 'post_hide'),
        inArray(v1UserFollows.targetId, postIds),
      ),
    )

  const likedSet = new Set<string>()
  const dislikedSet = new Set<string>()
  for (const r of reactions) {
    if (r.reactionType === 'like') {
      likedSet.add(r.postId)
    }
    else if (r.reactionType === 'dislike') {
      dislikedSet.add(r.postId)
    }
  }
  const favoritedSet = new Set(favorites.map(f => f.postId))
  const followedSet = new Set(follows.map(f => f.targetId))
  const hiddenSet = new Set(postHides.map(h => h.targetId))

  const result: Record<string, { disliked: boolean, liked: boolean, favorited: boolean, followed: boolean, hidden: boolean }> = {}
  for (const postId of postIds) {
    result[postId] = {
      disliked: dislikedSet.has(postId),
      liked: likedSet.has(postId),
      favorited: favoritedSet.has(postId),
      followed: followedSet.has(postId),
      hidden: hiddenSet.has(postId),
    }
  }

  return result
}

// ──────────────── 批量查询评论互动状态 ────────────────

export async function getCommentsReactionStatus(
  db: DatabaseClient,
  actor: ActorIdentity,
  commentIds: string[],
) {
  if (commentIds.length === 0)
    return {}

  const reactions = await db
    .select({
      commentId: v1CommentReactions.commentId,
      reactionType: v1CommentReactions.reactionType,
    })
    .from(v1CommentReactions)
    .where(
      and(
        inArray(v1CommentReactions.commentId, commentIds),
        actorCondition(v1CommentReactions, actor),
      ),
    )

  const likedSet = new Set<string>()
  const dislikedSet = new Set<string>()
  for (const r of reactions) {
    if (r.reactionType === 'like') {
      likedSet.add(r.commentId)
    }
    else if (r.reactionType === 'dislike') {
      dislikedSet.add(r.commentId)
    }
  }

  const result: Record<string, { liked: boolean, disliked: boolean }> = {}
  for (const commentId of commentIds) {
    result[commentId] = {
      liked: likedSet.has(commentId),
      disliked: dislikedSet.has(commentId),
    }
  }

  return result
}

// ──────────────── 内容举报 ────────────────

export type ReportTargetType = 'post' | 'comment' | 'user' | 'company' | 'circle' | 'channel'

export interface CreateReportInput {
  reporterUserId: bigint
  targetType: ReportTargetType
  targetId: string
  reason: string
}

export async function createReport(db: DatabaseClient, input: CreateReportInput) {
  const [report] = await db
    .insert(v1Reports)
    .values({
      reporterUserId: input.reporterUserId,
      targetType: input.targetType,
      targetId: input.targetId,
      reason: input.reason,
    })
    .returning()

  return report!
}

// ──────────────── 圈子成员管理 ────────────────

export async function getCircleMemberStatus(
  db: DatabaseClient,
  circleId: bigint,
  userId: bigint,
) {
  const [member] = await db
    .select({
      role: v1CircleMembers.role,
      status: v1CircleMembers.status,
      joinedAt: v1CircleMembers.joinedAt,
    })
    .from(v1CircleMembers)
    .where(
      and(
        eq(v1CircleMembers.circleId, circleId),
        eq(v1CircleMembers.userId, userId),
      ),
    )
    .limit(1)

  return member ?? null
}

export async function joinCircle(
  db: DatabaseClient,
  circleId: bigint,
  userId: bigint,
) {
  // 查询圈子信息
  const [circle] = await db
    .select({
      id: v1Circles.id,
      joinPolicy: v1Circles.joinPolicy,
      status: v1Circles.status,
    })
    .from(v1Circles)
    .where(eq(v1Circles.id, circleId))
    .limit(1)

  if (!circle || circle.status !== 'active') {
    return { joined: false, error: 'CIRCLE_NOT_FOUND' as const }
  }

  // 检查是否已是成员
  const existing = await getCircleMemberStatus(db, circleId, userId)
  if (existing) {
    if (existing.status === 'active') {
      return { joined: true, error: 'ALREADY_MEMBER' as const }
    }
    if (existing.status === 'pending') {
      return { joined: false, error: 'PENDING_APPROVAL' as const }
    }
    if (existing.status === 'banned') {
      return { joined: false, error: 'BANNED' as const }
    }
    // left or rejected — allow re-join
    const status = circle.joinPolicy === 'open' ? 'active' : 'pending'
    await db
      .update(v1CircleMembers)
      .set({ status, joinedAt: status === 'active' ? new Date() : undefined, updatedAt: new Date() })
      .where(and(eq(v1CircleMembers.circleId, circleId), eq(v1CircleMembers.userId, userId)))

    return { joined: status === 'active', pending: status === 'pending' }
  }

  const status = circle.joinPolicy === 'open' ? 'active' : 'pending'
  await db
    .insert(v1CircleMembers)
    .values({ circleId, userId, status, role: 'member' })

  return { joined: status === 'active', pending: status === 'pending' }
}

export async function leaveCircle(
  db: DatabaseClient,
  circleId: bigint,
  userId: bigint,
) {
  const existing = await getCircleMemberStatus(db, circleId, userId)
  if (!existing || existing.status === 'left') {
    return { left: false, error: 'NOT_MEMBER' as const }
  }
  if (existing.role === 'owner') {
    return { left: false, error: 'OWNER_CANNOT_LEAVE' as const }
  }

  await db
    .update(v1CircleMembers)
    .set({ status: 'left', updatedAt: new Date() })
    .where(and(eq(v1CircleMembers.circleId, circleId), eq(v1CircleMembers.userId, userId)))

  return { left: true }
}

export async function getCircleBySlug(db: DatabaseClient, slug: string) {
  const [circle] = await db
    .select({ id: v1Circles.id, name: v1Circles.name, slug: v1Circles.slug, status: v1Circles.status, joinPolicy: v1Circles.joinPolicy })
    .from(v1Circles)
    .where(eq(v1Circles.slug, slug))
    .limit(1)

  return circle ?? null
}

// ──────────────── 我的圈子 ────────────────

export async function getUserCircles(db: DatabaseClient, userId: bigint) {
  const rows = await db
    .select({
      circleId: v1Circles.id,
      circleName: v1Circles.name,
      circleSlug: v1Circles.slug,
      circleIcon: v1Circles.icon,
      circleColor: v1Circles.color,
      role: v1CircleMembers.role,
    })
    .from(v1CircleMembers)
    .innerJoin(v1Circles, eq(v1Circles.id, v1CircleMembers.circleId))
    .where(and(
      eq(v1CircleMembers.userId, userId),
      eq(v1CircleMembers.status, 'active'),
      eq(v1Circles.status, 'active'),
    ))
    .orderBy(desc(v1CircleMembers.joinedAt))

  return rows.map(row => ({
    color: row.circleColor,
    icon: row.circleIcon,
    id: row.circleId.toString(),
    name: row.circleName,
    role: row.role,
    slug: row.circleSlug,
  }))
}

// ──────────────── 圈子主题列表 ────────────────

export async function listCircleThemes(db: DatabaseClient) {
  const rows = await db
    .select({
      id: v1CircleThemes.id,
      name: v1CircleThemes.name,
      slug: v1CircleThemes.slug,
      icon: v1CircleThemes.icon,
    })
    .from(v1CircleThemes)
    .where(eq(v1CircleThemes.isActive, true))
    .orderBy(asc(v1CircleThemes.sortOrder))

  return rows.map(row => ({
    icon: row.icon,
    id: row.id.toString(),
    name: row.name,
    slug: row.slug,
  }))
}

// ──────────────── 创建圈子 ────────────────

export interface CreateCircleInput {
  description?: string | undefined
  icon?: string | undefined
  name: string
  regionIds?: bigint[] | undefined
  themeId: bigint
  userId: bigint
}

export async function createCircle(db: DatabaseClient, input: CreateCircleInput) {
  const slug = `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`

  const [circle] = await db
    .insert(v1Circles)
    .values({
      name: input.name,
      slug,
      description: input.description ?? null,
      themeId: input.themeId,
      icon: input.icon ?? null,
      status: 'active',
      visibility: 'public',
      joinPolicy: 'open',
      ownerUserId: input.userId,
      createdBy: input.userId,
    })
    .returning({ id: v1Circles.id, slug: v1Circles.slug, name: v1Circles.name })

  // 创建者自动成为 owner
  await db.insert(v1CircleMembers).values({
    circleId: circle!.id,
    userId: input.userId,
    role: 'owner',
    status: 'active',
  })

  // 绑定相关地区
  const regionIds = input.regionIds?.slice(0, 3) ?? []
  if (regionIds.length > 0) {
    await db.insert(v1CircleRegions).values(
      regionIds.map(regionId => ({
        circleId: circle!.id,
        regionId,
        relation: 'primary' as const,
      })),
    )
  }

  // 自动创建默认聊天频道
  await db.insert(v1CircleChannels).values({
    circleId: circle!.id,
    name: '聊天室',
    slug: 'general',
    description: null,
    status: 'active',
    visibility: 'public',
    joinPolicy: 'open',
    createdBy: input.userId,
  })

  return { id: circle!.id.toString(), slug: circle!.slug, name: circle!.name }
}

export async function dissolveCircle(
  db: DatabaseClient,
  circleId: bigint,
  userId: bigint,
) {
  const [circle] = await db
    .select({ ownerUserId: v1Circles.ownerUserId, status: v1Circles.status })
    .from(v1Circles)
    .where(eq(v1Circles.id, circleId))
    .limit(1)

  if (!circle) {
    return { dissolved: false, error: 'NOT_FOUND' as const }
  }
  if (circle.ownerUserId !== userId) {
    return { dissolved: false, error: 'NOT_OWNER' as const }
  }
  if (circle.status === 'archived') {
    return { dissolved: false, error: 'ALREADY_DISSOLVED' as const }
  }

  await db
    .update(v1Circles)
    .set({ status: 'archived', updatedAt: new Date() })
    .where(eq(v1Circles.id, circleId))

  return { dissolved: true }
}
