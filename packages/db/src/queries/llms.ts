import type { DatabaseClient } from '../client'

import { and, count, desc, eq, isNull } from 'drizzle-orm'
import { v1PostCompanies, v1Posts } from '../schema/content'
import { v1Users } from '../schema/identity'
import { v1Boards, v1Circles, v1Companies, v1Industries, v1Regions } from '../schema/taxonomy'

export interface LlmsBoard {
  name: string
  slug: string
  description: string | null
}

export interface LlmsCompany {
  name: string
  slug: string
  postCount: number
}

export interface LlmsPost {
  id: string
  title: string | null
}

export interface LlmsUser {
  username: string
  nickname: string
}

export interface LlmsTaxonomyItem {
  name: string
  slug: string
}

export async function getLlmsBoards(db: DatabaseClient): Promise<LlmsBoard[]> {
  return db.select({
    name: v1Boards.name,
    slug: v1Boards.slug,
    description: v1Boards.description,
  }).from(v1Boards).where(eq(v1Boards.status, 'active'))
}

export async function getLlmsTopCompanies(db: DatabaseClient, limit = 50): Promise<LlmsCompany[]> {
  return db.select({
    name: v1Companies.name,
    slug: v1Companies.slug,
    postCount: count(v1PostCompanies.postId).as('post_count'),
  })
    .from(v1Companies)
    .leftJoin(v1PostCompanies, eq(v1PostCompanies.companyId, v1Companies.id))
    .where(eq(v1Companies.isActive, true))
    .groupBy(v1Companies.id, v1Companies.name, v1Companies.slug)
    .orderBy(desc(count(v1PostCompanies.postId)))
    .limit(limit)
}

export async function getLlmsRecentPosts(db: DatabaseClient, limit = 100): Promise<LlmsPost[]> {
  return db.select({
    id: v1Posts.id,
    title: v1Posts.title,
  })
    .from(v1Posts)
    .where(eq(v1Posts.status, 'published'))
    .orderBy(desc(v1Posts.publishedAt))
    .limit(limit)
}

export async function getLlmsTopUsers(db: DatabaseClient, limit = 50): Promise<LlmsUser[]> {
  return db.select({
    username: v1Users.username,
    nickname: v1Users.nickname,
  })
    .from(v1Users)
    .where(and(eq(v1Users.isBanned, false), isNull(v1Users.deletedAt)))
    .limit(limit)
}

export async function getLlmsRegions(db: DatabaseClient): Promise<LlmsTaxonomyItem[]> {
  return db.select({
    name: v1Regions.name,
    slug: v1Regions.slug,
  }).from(v1Regions).where(eq(v1Regions.isActive, true))
}

export async function getLlmsIndustries(db: DatabaseClient): Promise<LlmsTaxonomyItem[]> {
  return db.select({
    name: v1Industries.name,
    slug: v1Industries.slug,
  }).from(v1Industries).where(eq(v1Industries.isActive, true))
}

export async function getLlmsCircles(db: DatabaseClient): Promise<LlmsTaxonomyItem[]> {
  return db.select({
    name: v1Circles.name,
    slug: v1Circles.slug,
  }).from(v1Circles).where(eq(v1Circles.status, 'active'))
}
