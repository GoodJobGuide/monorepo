<script setup lang="ts">
import { useGjSeo } from '@goodjob/ui/composables/seo'

useGjSeo({
  title: 'GoodJob.Guide · 职业判断社区',
  description: 'GoodJob.Guide 是一个面向现代职场人的职业判断社区，关注地区、行业、公司与真实经历。',
  canonicalUrl: 'https://www.goodjob.guide',
  siteName: 'GoodJob.Guide',
  jsonLd: [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      'name': 'GoodJob.Guide',
      'url': 'https://www.goodjob.guide',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      'name': 'GoodJob.Guide',
      'url': 'https://www.goodjob.guide',
      'logo': 'https://www.goodjob.guide/logo.svg',
    },
  ],
})

useScrollReveal()

const runtimeConfig = useRuntimeConfig()
const communityBase = computed(() => (runtimeConfig.public.communityBase as string) || '#')
const policyBase = computed(() => (runtimeConfig.public.policyBase as string) || '#')

const { t, locale, setLocale, supportedLocales } = useLocale()
const { isDark, toggleTheme } = useTheme()

const isScrolled = ref(false)
const langOpen = ref(false)
const mobileMenuOpen = ref(false)

const currentLocaleLabel = computed(() => {
  const found = supportedLocales.find(l => l.code === locale.value)
  return found?.label ?? locale.value
})

function selectLocale(code: typeof locale.value) {
  setLocale(code)
  langOpen.value = false
  mobileMenuOpen.value = false
}

function toggleMobileMenu() {
  mobileMenuOpen.value = !mobileMenuOpen.value
  if (!mobileMenuOpen.value) {
    langOpen.value = false
  }
}

// Principles data
const principles = computed(() => [
  { title: t('s05.p1.title'), desc: t('s05.p1.desc') },
  { title: t('s05.p2.title'), desc: t('s05.p2.desc') },
  { title: t('s05.p3.title'), desc: t('s05.p3.desc') },
  { title: t('s05.p4.title'), desc: t('s05.p4.desc') },
  { title: t('s05.p5.title'), desc: t('s05.p5.desc') },
  { title: t('s05.p6.title'), desc: t('s05.p6.desc') },
])

// Audience data
const audiences = computed(() => [
  { tag: t('s06.a1.tag'), desc: t('s06.a1.desc') },
  { tag: t('s06.a2.tag'), desc: t('s06.a2.desc') },
  { tag: t('s06.a3.tag'), desc: t('s06.a3.desc') },
  { tag: t('s06.a4.tag'), desc: t('s06.a4.desc') },
  { tag: t('s06.a5.tag'), desc: t('s06.a5.desc') },
])

// Capabilities data
const capabilities = computed(() => [
  { title: t('s07.c1.title'), desc: t('s07.c1.desc') },
  { title: t('s07.c2.title'), desc: t('s07.c2.desc') },
  { title: t('s07.c3.title'), desc: t('s07.c3.desc') },
  { title: t('s07.c4.title'), desc: t('s07.c4.desc') },
  { title: t('s07.c5.title'), desc: t('s07.c5.desc') },
  { title: t('s07.c6.title'), desc: t('s07.c6.desc') },
])

// Differences data
const differences = computed(() => [
  { title: t('s08.d1.title'), desc: t('s08.d1.desc') },
  { title: t('s08.d2.title'), desc: t('s08.d2.desc') },
  { title: t('s08.d3.title'), desc: t('s08.d3.desc') },
  { title: t('s08.d4.title'), desc: t('s08.d4.desc') },
])

// Voice tags
const voiceTags = computed(() => [
  t('s09.v1'),
  t('s09.v2'),
  t('s09.v3'),
  t('s09.v4'),
  t('s09.v5'),
])

// Contact data (emails are not translated)
const contacts = computed(() => [
  { label: t('s15.support'), email: 'support@goodjob.guide' },
  { label: t('s15.business'), email: 'business@goodjob.guide' },
  { label: t('s15.press'), email: 'press@goodjob.guide' },
  { label: t('s15.legal'), email: 'legal@goodjob.guide' },
  { label: t('s15.copyright'), email: 'copyright@goodjob.guide' },
  { label: t('s15.security'), email: 'security@goodjob.guide' },
])

// FAQ data
const faqs = computed(() => [
  { q: t('faq.q1'), a: t('faq.a1') },
  { q: t('faq.q2'), a: t('faq.a2') },
  { q: t('faq.q3'), a: t('faq.a3') },
])

// Color swatches (not translated)
const colorSwatches = [
  { name: 'Primary', hex: '#089a4b' },
  { name: 'Primary Strong', hex: '#0ac05e' },
  { name: 'Dark BG', hex: '#060d0a' },
  { name: 'Text Light', hex: '#d7ebe2' },
]

onMounted(() => {
  const onScroll = () => {
    isScrolled.value = window.scrollY > 80
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  onUnmounted(() => window.removeEventListener('scroll', onScroll))

  // Close dropdown when clicking outside
  const onClickOutside = (e: MouseEvent) => {
    const target = e.target as HTMLElement
    if (!target.closest('.lang-switcher')) {
      langOpen.value = false
    }
  }
  document.addEventListener('click', onClickOutside)
  onUnmounted(() => document.removeEventListener('click', onClickOutside))
})
</script>

<template>
  <div class="brand-page">
    <!-- Nav -->
    <nav class="brand-nav" :class="{ 'is-scrolled': isScrolled }">
      <a href="/" class="brand-nav__logo">
        <img src="/logo.svg" alt="GoodJob.Guide">
        <span class="gj-brand-en">GoodJob.Guide</span>
      </a>

      <!-- Desktop controls -->
      <div class="nav-controls">
        <!-- Theme toggle -->
        <button
          class="nav-icon-btn"
          :title="t('theme.toggle')"
          @click="toggleTheme"
        >
          <!-- Sun icon (shown when dark, click to go light) -->
          <svg v-if="isDark" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="5" />
            <line x1="12" y1="1" x2="12" y2="3" />
            <line x1="12" y1="21" x2="12" y2="23" />
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
            <line x1="1" y1="12" x2="3" y2="12" />
            <line x1="21" y1="12" x2="23" y2="12" />
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
          </svg>
          <!-- Moon icon (shown when light, click to go dark) -->
          <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        </button>

        <!-- Language switcher -->
        <div class="lang-switcher">
          <button class="lang-switcher__trigger" @click.stop="langOpen = !langOpen">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
            <span class="lang-switcher__label">{{ currentLocaleLabel }}</span>
            <svg class="lang-switcher__arrow" :class="{ 'is-open': langOpen }" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
          <Transition name="dropdown">
            <div v-if="langOpen" class="lang-switcher__dropdown">
              <button
                v-for="l in supportedLocales"
                :key="l.code"
                class="lang-switcher__option"
                :class="{ 'is-active': l.code === locale }"
                @click="selectLocale(l.code)"
              >
                {{ l.label }}
              </button>
            </div>
          </Transition>
        </div>

        <!-- Enter community button -->
        <a :href="communityBase" class="btn-primary btn-primary--sm">{{ t('nav.enter') }}</a>
      </div>

      <!-- Mobile hamburger -->
      <button class="mobile-menu-btn" @click="toggleMobileMenu">
        <svg v-if="!mobileMenuOpen" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
        <svg v-else width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </nav>

    <!-- Mobile menu overlay -->
    <Transition name="mobile-drawer">
      <div v-if="mobileMenuOpen" class="mobile-overlay" @click.self="mobileMenuOpen = false">
        <div class="mobile-menu">
          <div class="mobile-menu__section">
            <div class="mobile-menu__label">
              {{ t('theme.toggle') }}
            </div>
            <button class="mobile-menu__row" @click="toggleTheme">
              <svg v-if="isDark" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
              <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
              <span>{{ isDark ? 'Dark' : 'Light' }}</span>
            </button>
          </div>
          <div class="mobile-menu__section">
            <div class="mobile-menu__label">
              Language
            </div>
            <button
              v-for="l in supportedLocales"
              :key="l.code"
              class="mobile-menu__row"
              :class="{ 'is-active': l.code === locale }"
              @click="selectLocale(l.code)"
            >
              {{ l.label }}
            </button>
          </div>
          <div class="mobile-menu__section">
            <a :href="communityBase" class="btn-primary" style="width:100%;text-align:center">{{ t('nav.enter') }}</a>
          </div>
        </div>
      </div>
    </Transition>

    <!-- 1. Hero -->
    <section class="hero">
      <div class="hero-bg-pattern" />
      <div class="hero-fade hero-fade-1">
        <img src="/logo.svg" alt="" class="hero__logo">
      </div>
      <h1 class="hero-fade hero-fade-2 hero__title">
        <template v-for="(line, i) in t('hero.title').split('\n')" :key="i">
          <br v-if="i > 0">{{ line }}
        </template>
      </h1>
      <span class="accent-line" />
      <p class="hero-fade hero-fade-3 hero__subtitle">
        <template v-for="(line, i) in t('hero.subtitle').split('\n')" :key="i">
          <br v-if="i > 0">{{ line }}
        </template>
      </p>
      <div class="hero-fade hero-fade-4 hero__actions">
        <a :href="communityBase" class="btn-primary">{{ t('hero.cta') }}</a>
        <a href="#assets" class="btn-outline">{{ t('hero.brand') }}</a>
      </div>
      <div class="hero-fade hero-fade-5 hero__tags">
        <span>{{ t('hero.tag1') }}</span>
        <span class="dot">&middot;</span>
        <span>{{ t('hero.tag2') }}</span>
      </div>
      <div class="scroll-hint">
        <svg fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" /></svg>
      </div>
    </section>

    <!-- 2. What We Are -->
    <section class="brand-section">
      <div class="brand-container">
        <div data-reveal class="section-num">
          01
        </div>
        <div data-reveal class="accent-line-short" />
        <h2 data-reveal class="section-heading">
          <template v-for="(part, i) in t('s01.title').split('{brand}')" :key="i">
            <span v-if="i > 0" class="gj-brand-en">GoodJob.Guide</span>{{ part }}
          </template>
        </h2>
        <div data-reveal class="section-body">
          <p>
            <template v-for="(part, i) in t('s01.p1').split('{brand}')" :key="i">
              <span v-if="i > 0" class="gj-brand-en">GoodJob.Guide</span>{{ part }}
            </template>
          </p>
          <p>{{ t('s01.p2') }}</p>
        </div>
      </div>
    </section>

    <!-- 3. Why We Exist -->
    <section class="brand-section brand-section-alt">
      <div class="brand-container">
        <div data-reveal class="section-num">
          02
        </div>
        <div data-reveal class="accent-line-short" />
        <h2 data-reveal class="section-heading">
          <template v-for="(part, i) in t('s02.title').split('{brand}')" :key="i">
            <span v-if="i > 0" class="gj-brand-en">GoodJob.Guide</span>{{ part }}
          </template>
        </h2>
        <div data-reveal class="section-body">
          <p>{{ t('s02.p1') }}</p>
          <p>{{ t('s02.p2') }}</p>
          <p>
            <template v-for="(part, i) in t('s02.p3').split('{brand}')" :key="i">
              <span v-if="i > 0" class="gj-brand-en">GoodJob.Guide</span>{{ part }}
            </template>
          </p>
        </div>
      </div>
    </section>

    <!-- 4. Mission & Vision -->
    <section class="brand-section">
      <div class="brand-container">
        <div data-reveal class="section-num">
          03
        </div>
        <div data-reveal class="accent-line-short" />
        <h2 data-reveal class="section-heading">
          {{ t('s03.title') }}
        </h2>
        <div data-reveal class="section-body">
          <p>{{ t('s03.p1') }}</p>
        </div>

        <div data-reveal class="section-num section-divider">
          04
        </div>
        <div data-reveal class="accent-line-short" />
        <h2 data-reveal class="section-heading">
          {{ t('s04.title') }}
        </h2>
        <div data-reveal class="section-body">
          <p>
            <template v-for="(part, i) in t('s04.p1').split('{brand}')" :key="i">
              <span v-if="i > 0" class="gj-brand-en">GoodJob.Guide</span>{{ part }}
            </template>
          </p>
        </div>
      </div>
    </section>

    <!-- 5. Principles -->
    <section class="brand-section brand-section-alt">
      <div class="brand-container-wide">
        <div data-reveal class="section-num">
          05
        </div>
        <div data-reveal class="accent-line-short" />
        <h2 data-reveal class="section-heading">
          {{ t('s05.title') }}
        </h2>

        <div class="principles-grid">
          <div v-for="(p, i) in principles" :key="i" data-reveal :data-reveal-d="i + 1" class="principle-card">
            <div class="principle-num">
              {{ String(i + 1).padStart(2, '0') }}
            </div>
            <div class="principle-title">
              {{ p.title }}
            </div>
            <div class="principle-desc">
              {{ p.desc }}
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 6. Who It's For -->
    <section class="brand-section">
      <div class="brand-container">
        <div data-reveal class="section-num">
          06
        </div>
        <div data-reveal class="accent-line-short" />
        <h2 data-reveal class="section-heading">
          <template v-for="(part, i) in t('s06.title').split('{brand}')" :key="i">
            <span v-if="i > 0" class="gj-brand-en">GoodJob.Guide</span>{{ part }}
          </template>
        </h2>

        <div class="audience-list">
          <div v-for="(a, i) in audiences" :key="i" data-reveal :data-reveal-d="i + 1" class="audience-item">
            <span class="audience-tag">{{ a.tag }}</span>
            <span class="audience-desc">{{ a.desc }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 7. Capabilities -->
    <section class="brand-section brand-section-alt">
      <div class="brand-container">
        <div data-reveal class="section-num">
          07
        </div>
        <div data-reveal class="accent-line-short" />
        <h2 data-reveal class="section-heading">
          <template v-for="(part, i) in t('s07.title').split('{brand}')" :key="i">
            <span v-if="i > 0" class="gj-brand-en">GoodJob.Guide</span>{{ part }}
          </template>
        </h2>

        <div class="cap-list">
          <div v-for="(c, i) in capabilities" :key="i" data-reveal :data-reveal-d="i + 1" class="cap-card">
            <div class="cap-num">
              {{ String(i + 1).padStart(2, '0') }}
            </div>
            <div class="cap-title">
              {{ c.title }}
            </div>
            <div class="cap-desc">
              {{ c.desc }}
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 8. What Makes Us Different -->
    <section class="brand-section">
      <div class="brand-container">
        <div data-reveal class="section-num">
          08
        </div>
        <div data-reveal class="accent-line-short" />
        <h2 data-reveal class="section-heading">
          <template v-for="(part, i) in t('s08.title').split('{brand}')" :key="i">
            <span v-if="i > 0" class="gj-brand-en">GoodJob.Guide</span>{{ part }}
          </template>
        </h2>

        <div class="diff-list">
          <div v-for="(d, i) in differences" :key="i" data-reveal :data-reveal-d="i + 1" class="diff-block">
            <div class="diff-title">
              {{ d.title }}
            </div>
            <div class="diff-desc">
              {{ d.desc }}
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 9. Our Voice -->
    <section class="brand-section brand-section-alt">
      <div class="brand-container">
        <div data-reveal class="section-num">
          09
        </div>
        <div data-reveal class="accent-line-short" />
        <h2 data-reveal class="section-heading">
          {{ t('s09.title') }}
        </h2>

        <div data-reveal class="voice-tags">
          <span v-for="tag in voiceTags" :key="tag" class="voice-tag">
            {{ tag }}
          </span>
        </div>

        <div data-reveal class="section-body section-body--mt">
          <p>
            <template v-for="(part, i) in t('s09.body').split('{brand}')" :key="i">
              <span v-if="i > 0" class="gj-brand-en">GoodJob.Guide</span>{{ part }}
            </template>
          </p>
        </div>
      </div>
    </section>

    <!-- 10. Brand Story -->
    <section class="brand-section">
      <div class="brand-container">
        <div data-reveal class="section-num">
          10
        </div>
        <div data-reveal class="accent-line-short" />
        <h2 data-reveal class="section-heading">
          <template v-for="(part, i) in t('s10.title').split('{brand}')" :key="i">
            <span v-if="i > 0" class="gj-brand-en">GoodJob.Guide</span>{{ part }}
          </template>
        </h2>
        <div data-reveal class="section-body">
          <p>{{ t('s10.p1') }}</p>
          <p>{{ t('s10.p2') }}</p>
          <p>
            <template v-for="(part, i) in t('s10.p3').split('{brand}')" :key="i">
              <span v-if="i > 0" class="gj-brand-en">GoodJob.Guide</span>{{ part }}
            </template>
          </p>
          <p>{{ t('s10.p4') }}</p>
        </div>
      </div>
    </section>

    <!-- 11. Local Context -->
    <section class="brand-section brand-section-alt">
      <div class="brand-container">
        <div data-reveal class="section-num">
          11
        </div>
        <div data-reveal class="accent-line-short" />
        <h2 data-reveal class="section-heading">
          {{ t('s11.title') }}
        </h2>
        <div data-reveal class="section-body">
          <p>{{ t('s11.p1') }}</p>
          <p>
            <template v-for="(part, i) in t('s11.p2').split('{brand}')" :key="i">
              <span v-if="i > 0" class="gj-brand-en">GoodJob.Guide</span>{{ part }}
            </template>
          </p>
        </div>
      </div>
    </section>

    <!-- 12. Trust & Governance -->
    <section class="brand-section">
      <div class="brand-container">
        <div data-reveal class="section-num">
          12
        </div>
        <div data-reveal class="accent-line-short" />
        <h2 data-reveal class="section-heading">
          {{ t('s12.title') }}
        </h2>
        <div data-reveal class="section-body">
          <p>{{ t('s12.p1') }}</p>
          <p>
            <template v-for="(part, i) in t('s12.p2').split('{brand}')" :key="i">
              <span v-if="i > 0" class="gj-brand-en">GoodJob.Guide</span>{{ part }}
            </template>
          </p>
          <p>{{ t('s12.p3') }}</p>
        </div>

        <div data-reveal class="policy-links">
          <a :href="`${policyBase}/community-rules`" class="btn-outline btn-outline--sm">{{ t('s12.rules') }}</a>
          <a :href="`${policyBase}/content-policy`" class="btn-outline btn-outline--sm">{{ t('s12.content') }}</a>
          <a :href="`${policyBase}/appeals`" class="btn-outline btn-outline--sm">{{ t('s12.appeals') }}</a>
        </div>
      </div>
    </section>

    <!-- 13. Brand Assets -->
    <section id="assets" class="brand-section brand-section-alt">
      <div class="brand-container">
        <div data-reveal class="section-num">
          13
        </div>
        <div data-reveal class="accent-line-short" />
        <h2 data-reveal class="section-heading">
          {{ t('s13.title') }}
        </h2>
        <div data-reveal class="section-body">
          <p>
            <template v-for="(part, i) in t('s13.body').split('{brand}')" :key="i">
              <span v-if="i > 0" class="gj-brand-en">GoodJob.Guide</span>{{ part }}
            </template>
          </p>
        </div>

        <!-- Brand color swatches -->
        <div data-reveal class="color-swatches">
          <div v-for="c in colorSwatches" :key="c.hex" class="swatch">
            <div class="swatch__color" :style="{ background: c.hex }" />
            <div class="swatch__info">
              <div class="swatch__name">
                {{ c.name }}
              </div>
              <div class="swatch__hex">
                {{ c.hex }}
              </div>
            </div>
          </div>
        </div>

        <div data-reveal class="logo-preview">
          <img src="/logo.svg" alt="Logo">
          <div>
            <div class="logo-preview__name">
              GoodJob.Guide
            </div>
            <div class="logo-preview__desc">
              {{ t('s13.logo.desc') }}
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 14. Boilerplate -->
    <section class="brand-section">
      <div class="brand-container">
        <div data-reveal class="section-num">
          14
        </div>
        <div data-reveal class="accent-line-short" />
        <h2 data-reveal class="section-heading">
          {{ t('s14.title') }}
        </h2>

        <div data-reveal class="bp-block">
          <div class="bp-label">
            {{ t('s14.short.label') }}
          </div>
          <div class="bp-text">
            <template v-for="(part, i) in t('s14.short.text').split('{brand}')" :key="i">
              <span v-if="i > 0" class="gj-brand-en">GoodJob.Guide</span>{{ part }}
            </template>
          </div>
        </div>

        <div data-reveal class="bp-block">
          <div class="bp-label">
            {{ t('s14.standard.label') }}
          </div>
          <div class="bp-text">
            <template v-for="(part, i) in t('s14.standard.text').split('{brand}')" :key="i">
              <span v-if="i > 0" class="gj-brand-en">GoodJob.Guide</span>{{ part }}
            </template>
          </div>
        </div>

        <div data-reveal class="bp-block">
          <div class="bp-label">
            {{ t('s14.media.label') }}
          </div>
          <div class="bp-text">
            <template v-for="(part, i) in t('s14.media.text').split('{brand}')" :key="i">
              <span v-if="i > 0" class="gj-brand-en">GoodJob.Guide</span>{{ part }}
            </template>
          </div>
        </div>
      </div>
    </section>

    <!-- 15. Contact -->
    <section class="brand-section brand-section-alt">
      <div class="brand-container">
        <div data-reveal class="section-num">
          15
        </div>
        <div data-reveal class="accent-line-short" />
        <h2 data-reveal class="section-heading">
          <template v-for="(part, i) in t('s15.title').split('{brand}')" :key="i">
            <span v-if="i > 0" class="gj-brand-en">GoodJob.Guide</span>{{ part }}
          </template>
        </h2>
        <div data-reveal class="section-body section-body--mb">
          <p>{{ t('s15.body') }}</p>
        </div>

        <div data-reveal class="contact-list">
          <div v-for="item in contacts" :key="item.email" class="contact-row">
            <span class="contact-label">{{ item.label }}</span>
            <a :href="`mailto:${item.email}`" class="contact-email">{{ item.email }}</a>
          </div>
        </div>
      </div>
    </section>

    <!-- 16. Final CTA -->
    <section class="brand-section cta-section">
      <div class="brand-container cta-inner">
        <h2 data-reveal class="cta-title">
          <template v-for="(line, i) in t('cta.title').split('\n')" :key="i">
            <br v-if="i > 0">{{ line }}
          </template>
        </h2>
        <p data-reveal class="cta-desc">
          <template v-for="(part, i) in t('cta.desc').split('{brand}')" :key="i">
            <span v-if="i > 0" class="gj-brand-en">GoodJob.Guide</span>{{ part }}
          </template>
        </p>
        <div data-reveal class="cta-actions">
          <a :href="communityBase" class="btn-primary">{{ t('cta.enter') }}</a>
          <a href="#assets" class="btn-outline">{{ t('cta.brand') }}</a>
          <a :href="`${policyBase}/community-rules`" class="btn-outline">{{ t('cta.rules') }}</a>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section class="brand-section brand-section-alt">
      <div class="brand-container">
        <div data-reveal class="section-num">
          FAQ
        </div>
        <div data-reveal class="accent-line-short" />
        <h2 data-reveal class="section-heading">
          {{ t('faq.title') }}
        </h2>

        <div class="faq-list">
          <div v-for="(q, i) in faqs" :key="i" data-reveal :data-reveal-d="i + 1" class="faq-item">
            <div class="faq-q">
              {{ q.q }}
            </div>
            <div class="faq-a">
              {{ q.a }}
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="brand-footer">
      <div class="footer-logo">
        <img src="/logo.svg" alt="">
        <span class="gj-brand-en">GoodJob.Guide</span>
      </div>
      <div class="footer-links">
        <a :href="`${policyBase}/terms`" rel="terms-of-service">{{ t('footer.terms') }}</a>
        <a :href="`${policyBase}/privacy`" rel="privacy-policy">{{ t('footer.privacy') }}</a>
        <a :href="`${policyBase}/community-rules`">{{ t('footer.rules') }}</a>
      </div>
      <div class="footer-social">
        <a href="https://xhslink.com/m/18vbl8RCeIK" target="_blank" rel="noopener" aria-label="小红书">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2Zm4.08 13.537c-.263.4-.7.637-1.204.637h-1.08l-.372.9a.834.834 0 0 1-.772.518.834.834 0 0 1-.772-.518l-.372-.9H10.1c-.474 0-.883-.2-1.152-.55a1.42 1.42 0 0 1-.215-1.238l.346-1.282H8.07a.75.75 0 0 1-.728-.57.75.75 0 0 1 .358-.838l1.1-.66-.36-1.33a.75.75 0 0 1 .272-.797.75.75 0 0 1 .84-.04l1.1.66 1.1-.66a.75.75 0 0 1 .84.04.75.75 0 0 1 .272.797l-.36 1.33 1.1.66a.75.75 0 0 1 .358.838.75.75 0 0 1-.728.57h-1.01l.347 1.282a1.42 1.42 0 0 1-.215 1.238 1.393 1.393 0 0 1-.474.38h2.794Z" /></svg>
        </a>
        <a href="https://x.com/goodjobguide?s=21" target="_blank" rel="noopener" aria-label="X (Twitter)">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
        </a>
      </div>
      <div class="footer-copy">
        <span class="gj-brand-en">GoodJob.Guide</span> &copy; {{ new Date().getFullYear() }} All rights reserved.
      </div>
    </footer>
  </div>
</template>
