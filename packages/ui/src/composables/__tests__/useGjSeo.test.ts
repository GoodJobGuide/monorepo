import { describe, expect, it, vi } from 'vitest'

const useSeoMeta = vi.fn()
const useHead = vi.fn()

vi.mock('@unhead/vue', () => ({
  useSeoMeta,
  useHead,
}))

const { useGjSeo } = await import('../useGjSeo')

describe('useGjSeo', () => {
  it('calls useSeoMeta with correct meta tags', () => {
    useGjSeo({
      title: 'Test Page · GoodJob.Guide',
      description: 'Test description',
      canonicalUrl: 'https://example.com/test',
      siteName: 'GoodJob.Guide',
    })

    expect(useSeoMeta).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Test Page · GoodJob.Guide',
        description: 'Test description',
        ogTitle: 'Test Page · GoodJob.Guide',
        ogDescription: 'Test description',
        ogUrl: 'https://example.com/test',
        ogSiteName: 'GoodJob.Guide',
        ogType: 'website',
        ogLocale: 'zh_CN',
        twitterCard: 'summary',
        twitterTitle: 'Test Page · GoodJob.Guide',
        twitterDescription: 'Test description',
      }),
    )
  })

  it('calls useHead with canonical link', () => {
    useGjSeo({
      title: 'Test',
      description: 'Desc',
      canonicalUrl: 'https://example.com/test',
      siteName: 'GoodJob.Guide',
    })

    expect(useHead).toHaveBeenCalledWith(
      expect.objectContaining({
        link: [{ rel: 'canonical', href: 'https://example.com/test' }],
      }),
    )
  })

  it('includes JSON-LD script when jsonLd provided', () => {
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      'name': 'GoodJob.Guide',
    }

    useGjSeo({
      title: 'Test',
      description: 'Desc',
      canonicalUrl: 'https://example.com',
      siteName: 'GoodJob.Guide',
      jsonLd,
    })

    expect(useHead).toHaveBeenCalledWith(
      expect.objectContaining({
        script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(jsonLd) }],
      }),
    )
  })

  it('uses default image /logo.svg when image not provided', () => {
    useGjSeo({
      title: 'Test',
      description: 'Desc',
      canonicalUrl: 'https://example.com',
      siteName: 'GoodJob.Guide',
    })

    expect(useSeoMeta).toHaveBeenCalledWith(
      expect.objectContaining({
        ogImage: '/logo.svg',
        twitterImage: '/logo.svg',
      }),
    )
  })

  it('uses custom image when provided', () => {
    useGjSeo({
      title: 'Test',
      description: 'Desc',
      canonicalUrl: 'https://example.com',
      siteName: 'GoodJob.Guide',
      image: 'https://example.com/og.png',
    })

    expect(useSeoMeta).toHaveBeenCalledWith(
      expect.objectContaining({
        ogImage: 'https://example.com/og.png',
        twitterImage: 'https://example.com/og.png',
      }),
    )
  })

  it('sets robots meta when provided', () => {
    useGjSeo({
      title: 'Test',
      description: 'Desc',
      canonicalUrl: 'https://example.com',
      siteName: 'GoodJob.Guide',
      robots: 'noindex,nofollow',
    })

    expect(useSeoMeta).toHaveBeenCalledWith(
      expect.objectContaining({
        robots: 'noindex,nofollow',
      }),
    )
  })

  it('sets article meta when type is article', () => {
    useGjSeo({
      title: 'Post Title',
      description: 'Desc',
      canonicalUrl: 'https://example.com/post',
      siteName: 'GoodJob.Guide',
      type: 'article',
      article: {
        publishedTime: '2026-03-16T00:00:00Z',
        author: 'Test Author',
        tags: ['tag1', 'tag2'],
      },
    })

    expect(useSeoMeta).toHaveBeenCalledWith(
      expect.objectContaining({
        ogType: 'article',
        articlePublishedTime: '2026-03-16T00:00:00Z',
        articleAuthor: 'Test Author',
        articleTag: ['tag1', 'tag2'],
      }),
    )
  })
})
