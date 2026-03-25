import type { DatabaseClient } from '../client'

import { and, eq, isNull } from 'drizzle-orm'
import { v1Posts } from '../schema/content'
import { v1Users } from '../schema/identity'
import { v1Boards, v1Circles, v1Companies, v1Industries, v1Regions } from '../schema/taxonomy'

export interface SitemapUrl {
  loc: string
  lastmod?: string
}

export async function getSitemapPosts(db: DatabaseClient, baseUrl: string): Promise<SitemapUrl[]> {
  const rows = await db.select({
    id: v1Posts.id,
    updatedAt: v1Posts.updatedAt,
  }).from(v1Posts).where(eq(v1Posts.status, 'published'))

  return rows.map(row => ({
    loc: `${baseUrl}/p/${row.id}`,
    lastmod: row.updatedAt.toISOString(),
  }))
}

export async function getSitemapUsers(db: DatabaseClient, baseUrl: string): Promise<SitemapUrl[]> {
  const rows = await db.select({
    username: v1Users.username,
    updatedAt: v1Users.updatedAt,
  }).from(v1Users).where(
    and(
      eq(v1Users.isBanned, false),
      isNull(v1Users.deletedAt),
    ),
  )

  return rows.map(row => ({
    loc: `${baseUrl}/u/${row.username}`,
    lastmod: row.updatedAt.toISOString(),
  }))
}

export async function getSitemapCompanies(db: DatabaseClient, baseUrl: string): Promise<SitemapUrl[]> {
  const rows = await db.select({
    slug: v1Companies.slug,
    updatedAt: v1Companies.updatedAt,
  }).from(v1Companies).where(eq(v1Companies.isActive, true))

  return rows.map(row => ({
    loc: `${baseUrl}/bc/${row.slug}`,
    lastmod: row.updatedAt.toISOString(),
  }))
}

export async function getSitemapTaxonomy(db: DatabaseClient, baseUrl: string): Promise<SitemapUrl[]> {
  const [regions, industries, boards, circles] = await Promise.all([
    db.select({
      slug: v1Regions.slug,
      updatedAt: v1Regions.updatedAt,
    }).from(v1Regions).where(eq(v1Regions.isActive, true)),

    db.select({
      slug: v1Industries.slug,
      updatedAt: v1Industries.updatedAt,
    }).from(v1Industries).where(eq(v1Industries.isActive, true)),

    db.select({
      slug: v1Boards.slug,
      updatedAt: v1Boards.updatedAt,
    }).from(v1Boards).where(eq(v1Boards.status, 'active')),

    db.select({
      slug: v1Circles.slug,
      updatedAt: v1Circles.updatedAt,
    }).from(v1Circles).where(eq(v1Circles.status, 'active')),
  ])

  const urls: SitemapUrl[] = []

  for (const row of regions) {
    urls.push({ loc: `${baseUrl}/r/${row.slug}`, lastmod: row.updatedAt.toISOString() })
  }

  for (const row of industries) {
    urls.push({ loc: `${baseUrl}/b/${row.slug}`, lastmod: row.updatedAt.toISOString() })
  }

  for (const row of boards) {
    urls.push({ loc: `${baseUrl}/s/${row.slug}`, lastmod: row.updatedAt.toISOString() })
  }

  for (const row of circles) {
    urls.push({ loc: `${baseUrl}/c/${row.slug}`, lastmod: row.updatedAt.toISOString() })
  }

  return urls
}
