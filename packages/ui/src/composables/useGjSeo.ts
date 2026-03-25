import { useHead, useSeoMeta } from '@unhead/vue'

export interface JsonLdObject {
  '@context'?: string
  '@type': string
  [key: string]: unknown
}

export interface GjSeoOptions {
  title: string
  description: string
  canonicalUrl: string
  siteName: string
  image?: string
  type?: 'website' | 'article' | 'profile'
  locale?: string
  robots?: string
  jsonLd?: JsonLdObject | JsonLdObject[]
  article?: {
    publishedTime?: string
    modifiedTime?: string
    author?: string
    tags?: string[]
  }
}

export function useGjSeo(options: GjSeoOptions): void {
  const image = options.image ?? '/logo.svg'

  const meta: Record<string, unknown> = {
    title: options.title,
    description: options.description,
    ogTitle: options.title,
    ogDescription: options.description,
    ogUrl: options.canonicalUrl,
    ogImage: image,
    ogType: options.type ?? 'website',
    ogSiteName: options.siteName,
    ogLocale: options.locale ?? 'zh_CN',
    twitterCard: 'summary' as const,
    twitterTitle: options.title,
    twitterDescription: options.description,
    twitterImage: image,
  }

  if (options.robots) {
    meta.robots = options.robots
  }

  if (options.article) {
    if (options.article.publishedTime)
      meta.articlePublishedTime = options.article.publishedTime
    if (options.article.modifiedTime)
      meta.articleModifiedTime = options.article.modifiedTime
    if (options.article.author)
      meta.articleAuthor = options.article.author
    if (options.article.tags)
      meta.articleTag = options.article.tags
  }

  useSeoMeta(meta)

  const head: Record<string, unknown> = {
    link: [{ rel: 'canonical', href: options.canonicalUrl }],
  }

  if (options.jsonLd) {
    head.script = [{ type: 'application/ld+json', innerHTML: JSON.stringify(options.jsonLd) }]
  }

  useHead(head)
}
