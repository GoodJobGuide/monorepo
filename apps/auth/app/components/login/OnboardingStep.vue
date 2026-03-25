<script setup lang="ts">
import type { OnboardingCircleItem, OnboardingTaxonomyItem } from '../../utils/auth-api'

const props = defineProps<{
  circles: OnboardingCircleItem[]
  circlesLoading: boolean
  industries: OnboardingTaxonomyItem[]
  joinedSlugs: Set<string>
  joiningSlugs: Set<string>
  loading: boolean
  regions: OnboardingTaxonomyItem[]
  selectedIndustries: Set<string>
  selectedRegions: Set<string>
  step: 'circles' | 'interests'
}>()

const emit = defineEmits<{
  joinCircle: [slug: string]
  saveAndFinish: []
  skip: []
  submitInterests: []
  toggleIndustry: [slug: string]
  toggleRegion: [slug: string]
}>()

const { t } = useLocale()

const TOTAL_STEPS = 4

const HOT_CITY_SLUGS = [
  'beijing',
  'shanghai',
  'guangzhou',
  'shenzhen',
  'hangzhou',
  'chengdu',
  'nanjing',
  'wuhan',
  'xian',
  'suzhou',
]

const regionSearch = ref('')

const currentStepIndex = computed(() => {
  return props.step === 'interests' ? 3 : 4
})

const currentStepName = computed(() => {
  return props.step === 'interests'
    ? t('onboarding.stepInterests')
    : t('onboarding.stepCircles')
})

const hotCities = computed(() => {
  const slugSet = new Set(HOT_CITY_SLUGS)
  const matched = props.regions.filter(r => slugSet.has(r.slug))
  if (matched.length > 0) {
    return matched
  }
  return props.regions.slice(0, HOT_CITY_SLUGS.length)
})

const filteredRegions = computed(() => {
  const query = regionSearch.value.trim().toLowerCase()
  if (!query) {
    return []
  }
  return props.regions.filter(r => r.name.toLowerCase().includes(query))
})

const isSearching = computed(() => {
  return regionSearch.value.trim().length > 0
})
</script>

<template>
  <!-- Step indicator -->
  <div class="mb-5 mt-2">
    <div class="flex gap-1">
      <div
        v-for="i in TOTAL_STEPS"
        :key="i"
        class="h-[3px] flex-1 rounded-full"
        :class="
          i < currentStepIndex
            ? 'bg-[var(--gj-primary)]'
            : i === currentStepIndex
              ? 'bg-[var(--gj-primary)] opacity-50'
              : 'bg-[var(--gj-chip)]'
        "
      />
    </div>
    <div class="mt-2 text-center">
      <div class="text-sm font-semibold text-[var(--gj-text)]">
        {{ currentStepName }}
      </div>
      <div class="text-xs text-[var(--gj-muted)]">
        {{ t('onboarding.stepOf', { current: currentStepIndex, total: TOTAL_STEPS }) }}
      </div>
    </div>
  </div>

  <!-- Interests step -->
  <template v-if="step === 'interests'">
    <p class="mt-2.5 text-center text-sm text-[var(--gj-muted)]">
      {{ t('onboarding.interestsDesc') }}
    </p>

    <div v-if="loading" class="flex flex-col items-center gap-3 py-10">
      <svg class="h-6 w-6 animate-spin text-[var(--gj-primary)]" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" />
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 0 1 4 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
      </svg>
      <p class="text-sm text-[var(--gj-muted)]">
        {{ t('onboarding.loading') }}
      </p>
    </div>

    <template v-else>
      <div v-if="industries.length > 0" class="mt-5">
        <h3 class="mb-2 text-xs font-semibold text-[var(--gj-muted)]">
          {{ t('onboarding.industryTitle') }}
        </h3>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="item in industries"
            :key="item.id"
            type="button"
            class="onboarding-chip"
            :class="{ 'onboarding-chip--active': selectedIndustries.has(item.slug) }"
            @click="emit('toggleIndustry', item.slug)"
          >
            {{ item.name }}
          </button>
        </div>
      </div>

      <div v-if="regions.length > 0" class="mt-5">
        <h3 class="mb-2 text-xs font-semibold text-[var(--gj-muted)]">
          {{ t('onboarding.regionTitle') }}
        </h3>

        <!-- Search input -->
        <div class="mb-3 flex items-center gap-2 rounded-[var(--gj-radius-md)] bg-[var(--gj-elevated)] px-3 py-2">
          <i class="fa-solid fa-magnifying-glass text-xs text-[var(--gj-muted)]" />
          <input
            v-model="regionSearch"
            type="text"
            class="w-full border-none bg-transparent text-base text-[var(--gj-text)] outline-none placeholder:text-[var(--gj-muted)]"
            :placeholder="t('onboarding.searchRegionPlaceholder')"
          >
        </div>

        <!-- Selected regions tags -->
        <div v-if="selectedRegions.size > 0" class="mb-3 flex flex-wrap gap-1.5">
          <span
            v-for="item in regions.filter(r => selectedRegions.has(r.slug))"
            :key="item.id"
            class="inline-flex items-center gap-1 rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary-lighter)] px-2.5 py-1 text-xs text-[var(--gj-primary-dark)]"
          >
            {{ item.name }}
            <button
              type="button"
              class="ml-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full text-[var(--gj-primary-dark)] opacity-60 hover:opacity-100"
              @click="emit('toggleRegion', item.slug)"
            >
              <i class="fa-solid fa-xmark text-[10px]" />
            </button>
          </span>
        </div>

        <!-- Hot cities (default) or search results -->
        <template v-if="isSearching">
          <div class="flex flex-wrap gap-2">
            <button
              v-for="item in filteredRegions"
              :key="item.id"
              type="button"
              class="onboarding-chip"
              :class="{ 'onboarding-chip--active': selectedRegions.has(item.slug) }"
              @click="emit('toggleRegion', item.slug)"
            >
              {{ item.name }}
            </button>
          </div>
        </template>
        <template v-else>
          <div class="mb-1.5 text-xs text-[var(--gj-muted)]">
            {{ t('onboarding.hotCities') }}
          </div>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="item in hotCities"
              :key="item.id"
              type="button"
              class="onboarding-chip"
              :class="{ 'onboarding-chip--active': selectedRegions.has(item.slug) }"
              @click="emit('toggleRegion', item.slug)"
            >
              {{ item.name }}
            </button>
          </div>
        </template>
      </div>

      <div class="mt-6 space-y-3">
        <button
          type="button"
          class="login-submit-btn"
          :disabled="selectedIndustries.size === 0 && selectedRegions.size === 0"
          @click="emit('submitInterests')"
        >
          {{ t('onboarding.nextBtn') }}
        </button>
        <button
          type="button"
          class="w-full py-2 text-center text-sm text-[var(--gj-muted)] hover:text-[var(--gj-text)]"
          @click="emit('skip')"
        >
          {{ t('onboarding.skipBtn') }}
        </button>
      </div>
    </template>
  </template>

  <!-- Circles step -->
  <template v-else-if="step === 'circles'">
    <p class="mt-2.5 text-center text-sm text-[var(--gj-muted)]">
      {{ t('onboarding.circlesDesc') }}
    </p>

    <div v-if="circlesLoading" class="flex flex-col items-center gap-3 py-10">
      <svg class="h-6 w-6 animate-spin text-[var(--gj-primary)]" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" />
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 0 1 4 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
      </svg>
      <p class="text-sm text-[var(--gj-muted)]">
        {{ t('onboarding.loading') }}
      </p>
    </div>

    <template v-else>
      <div class="mt-5 space-y-2">
        <div
          v-for="circle in circles"
          :key="circle.id"
          class="onboarding-circle-card"
        >
          <img
            :src="circle.icon && (circle.icon.startsWith('/') || circle.icon.startsWith('http')) ? circle.icon : '/momo.svg'"
            :alt="circle.name"
            class="h-10 w-10 shrink-0 rounded-full bg-[var(--gj-chip)] object-cover"
          >
          <div class="min-w-0 flex-1">
            <div class="truncate text-sm font-medium text-[var(--gj-text)]">
              {{ circle.name }}
            </div>
            <div class="truncate text-xs text-[var(--gj-muted)]">
              {{ t('onboarding.memberCount', { count: circle.memberCount }) }}{{ circle.summary ? ` · ${circle.summary}` : '' }}
            </div>
          </div>
          <button
            type="button"
            class="onboarding-join-btn"
            :class="{ 'onboarding-join-btn--joined': joinedSlugs.has(circle.slug) }"
            :disabled="joiningSlugs.has(circle.slug) || joinedSlugs.has(circle.slug)"
            @click="emit('joinCircle', circle.slug)"
          >
            {{ joinedSlugs.has(circle.slug) ? t('onboarding.joined') : joiningSlugs.has(circle.slug) ? t('onboarding.joining') : t('onboarding.join') }}
          </button>
        </div>
      </div>

      <div class="mt-6 space-y-3">
        <button
          type="button"
          class="login-submit-btn"
          @click="emit('saveAndFinish')"
        >
          {{ t('onboarding.finishBtn') }}
        </button>
        <button
          type="button"
          class="w-full py-2 text-center text-sm text-[var(--gj-muted)] hover:text-[var(--gj-text)]"
          @click="emit('saveAndFinish')"
        >
          {{ t('onboarding.skipBtn') }}
        </button>
      </div>
    </template>
  </template>
</template>
