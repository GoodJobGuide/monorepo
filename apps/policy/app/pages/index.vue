<script setup lang="ts">
import { useGjSeo } from '@goodjob/ui/composables/seo'

const { entryCards, ui } = usePolicy()

definePageMeta({
  layout: 'default',
})

useGjSeo({
  title: '政策与条款 · GoodJob.Guide',
  description: '隐私政策、社区规则、举报申诉、版权与执法协助统一入口。',
  canonicalUrl: 'https://policy.goodjob.guide',
  siteName: 'GoodJob.Guide 政策与条款',
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    'name': 'GoodJob.Guide 政策与条款',
    'url': 'https://policy.goodjob.guide',
  },
})
</script>

<template>
  <div>
    <!-- Hero -->
    <div class="pb-8 pt-2">
      <h1 class="text-[28px] font-normal leading-tight text-[var(--gj-text)] sm:text-[34px]">
        {{ ui.heroPrefix }}
        <span class="gj-brand-en">GoodJob.Guide</span>
        {{ ui.heroSuffix }}
      </h1>
      <p class="mt-3 max-w-[600px] text-[15px] leading-7 text-[var(--gj-muted)]">
        {{ ui.heroDescription }}
      </p>
    </div>

    <div class="border-t border-[var(--gj-divider)]" />

    <!-- Entry cards -->
    <div class="grid gap-0 sm:grid-cols-2">
      <article
        v-for="(card, idx) in entryCards"
        :key="card.title"
        class="border-b border-[var(--gj-divider)] py-8 sm:py-10"
        :class="idx % 2 === 0 ? 'sm:border-r sm:pr-10' : 'sm:pl-10'"
      >
        <h2 class="text-base font-medium text-[var(--gj-text)]">
          {{ card.title }}
        </h2>
        <p class="mt-1.5 text-sm leading-6 text-[var(--gj-muted)]">
          {{ card.description }}
        </p>
        <div class="mt-4 flex flex-col gap-1">
          <NuxtLink
            v-for="link in card.links"
            :key="link.path"
            :to="link.path"
            class="text-sm text-[var(--gj-primary)] hover:underline"
          >
            {{ link.title }}
          </NuxtLink>
        </div>
      </article>
    </div>
  </div>
</template>
