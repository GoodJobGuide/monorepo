<script setup lang="ts">
import type { PolicyDocumentSlug } from '../utils/policy-center'

const props = defineProps<{
  slug: PolicyDocumentSlug
}>()

const { documents, ui } = usePolicy()

const documentItem = computed(() => documents.value.find(d => d.slug === props.slug) ?? null)

if (!documentItem.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Policy document not found',
  })
}

const updatedDateLabel = computed(() => {
  const item = documentItem.value
  if (!item) {
    return ''
  }
  const { locale } = useLocale()
  const localeMap: Record<string, string> = {
    'zh-CN': 'zh-CN',
    'zh-TW': 'zh-TW',
    'zh-HK': 'zh-HK',
    'ja-JP': 'ja-JP',
    'en-US': 'en-US',
  }
  return new Date(`${item.updatedAt}T00:00:00+08:00`).toLocaleDateString(localeMap[locale.value] ?? 'zh-CN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
})

const relatedDocuments = computed(() => {
  const item = documentItem.value
  if (!item) {
    return []
  }
  return documents.value
    .filter(entry => entry.slug !== item.slug && entry.category === item.category)
    .slice(0, 3)
})

const seoTitle = computed(() => documentItem.value ? `${documentItem.value.title} – GoodJob.Guide` : 'GoodJob.Guide 政策与条款')
const seoDescription = computed(() => documentItem.value?.summary ?? '')

useSeoMeta({
  title: () => seoTitle.value,
  description: () => seoDescription.value,
  ogTitle: () => seoTitle.value,
  ogDescription: () => seoDescription.value,
  ogUrl: () => `https://policy.goodjob.guide/${props.slug}`,
  ogImage: '/logo.svg',
  ogType: 'website',
  ogSiteName: 'GoodJob.Guide 政策与条款',
  ogLocale: 'zh_CN',
  twitterCard: 'summary',
  twitterTitle: () => seoTitle.value,
  twitterDescription: () => seoDescription.value,
  twitterImage: '/logo.svg',
})

useHead({
  link: [{ rel: 'canonical', href: () => `https://policy.goodjob.guide/${props.slug}` }],
  script: [{
    type: 'application/ld+json',
    innerHTML: () => JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      'name': seoTitle.value,
      'url': `https://policy.goodjob.guide/${props.slug}`,
    }),
  }],
})

// Valid internal paths for auto-linking
const validPaths = ['/privacy', '/terms', '/community-rules', '/content-policy', '/appeals', '/copyright', '/data-rights', '/reporting', '/ai-policy', '/law-enforcement', '/anonymous-policy']

const RE_INTERNAL_PATH = /[（(](\/[a-z-]+)[)）]/gu
const RE_EMAIL = /([\w.%+-]+@goodjob\.guide)/gu
const RE_AMP = /&/gu
const RE_LT = /</gu
const RE_GT = />/gu
const RE_QUOT = /"/gu

function linkifyText(text: string): string {
  let result = escapeHtml(text)

  // Link internal paths: （/slug）or (/slug) or standalone /slug after Chinese quotes or spaces
  result = result.replace(
    RE_INTERNAL_PATH,
    (match, path) => {
      if (validPaths.includes(path)) {
        const doc = documents.value.find(d => d.path === path)
        const label = doc ? doc.title : path
        return `(<a href="${path}" class="text-[var(--gj-primary)] hover:underline">${label}</a>)`
      }
      return match
    },
  )

  // Link email addresses
  result = result.replace(
    RE_EMAIL,
    '<a href="mailto:$1" class="text-[var(--gj-primary)] hover:underline">$1</a>',
  )

  return result
}

function escapeHtml(text: string): string {
  return text
    .replace(RE_AMP, '&amp;')
    .replace(RE_LT, '&lt;')
    .replace(RE_GT, '&gt;')
    .replace(RE_QUOT, '&quot;')
}
</script>

<template>
  <div>
    <!-- Document header -->
    <div class="pb-6 pt-2">
      <p class="text-xs text-[var(--gj-muted)]">
        {{ ui.effectiveDatePrefix }}{{ updatedDateLabel }}
      </p>
      <h1 class="mt-2 text-[28px] font-normal leading-tight text-[var(--gj-text)] sm:text-[34px]">
        {{ documentItem?.title }}
      </h1>
      <p class="mt-3 text-[15px] leading-7 text-[var(--gj-muted)]">
        {{ documentItem?.summary }}
      </p>
    </div>

    <div class="border-t border-[var(--gj-divider)]" />

    <!-- Sections -->
    <div class="divide-y divide-[var(--gj-border)]">
      <section
        v-for="(section, idx) in documentItem?.sections ?? []"
        :id="`section-${idx}`"
        :key="section.title"
        class="scroll-mt-[120px] py-8"
      >
        <h2 class="text-[20px] font-medium text-[var(--gj-text)]">
          {{ section.title }}
        </h2>
        <p
          v-for="paragraph in section.paragraphs"
          :key="paragraph"
          class="mt-3 text-[14px] leading-7 text-[var(--gj-text)]"
          v-html="linkifyText(paragraph)"
        />
        <ul
          v-if="(section.bullets ?? []).length > 0"
          class="mt-4 space-y-2 pl-5"
        >
          <li
            v-for="bullet in section.bullets ?? []"
            :key="bullet"
            class="list-disc text-[14px] leading-7 text-[var(--gj-text)] marker:text-[var(--gj-muted)]"
            v-html="linkifyText(bullet)"
          />
        </ul>
      </section>
    </div>

    <!-- Related documents -->
    <div v-if="relatedDocuments.length > 0" class="border-t border-[var(--gj-divider)] py-8">
      <h3 class="text-sm font-medium text-[var(--gj-muted)]">
        {{ ui.relatedPolicies }}
      </h3>
      <div class="mt-4 flex flex-col gap-1">
        <NuxtLink
          v-for="entry in relatedDocuments"
          :key="entry.slug"
          :to="entry.path"
          class="inline-flex items-center gap-1 py-1 text-sm text-[var(--gj-primary)] hover:underline"
        >
          {{ entry.title }}
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
