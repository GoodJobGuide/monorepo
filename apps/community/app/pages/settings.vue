<script setup lang="ts">
import { GjToggle } from '@goodjob/ui'
import { useGjSeo } from '@goodjob/ui/composables/seo'

import { computed, onMounted, reactive, ref } from 'vue'
import {
  fetchCommunityBootstrap,
  fetchMySettings,
} from '../utils/community-api'

useGjSeo({
  title: '设置 · GoodJob.Guide',
  description: 'GoodJob.Guide 职场社区设置',
  canonicalUrl: 'https://community.goodjob.guide/settings',
  siteName: 'GoodJob.Guide · 职场社区',
  robots: 'noindex,nofollow',
})

definePageMeta({
  layout: 'default',
  middleware: 'auth',
})

const auth = useCommunityAuth()
const preferenceState = useCommunityPreferences()
const runtimeConfig = useRuntimeConfig()
const { t } = useCommunityI18n()

const loading = ref(true)
const pageReady = ref(false)
const saving = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const preferenceForm = reactive({
  industrySlugs: [] as string[],
  protectionModeEnabled: false,
  regionSlugs: [] as string[],
})

const preferenceLimit = ref({ industries: 20, regions: 10 })

const { data: bootstrap } = await useAsyncData('settings-bootstrap', () => fetchCommunityBootstrap(runtimeConfig.public.gatewayApiBase))

const regions = computed(() => bootstrap.value?.regions ?? [])
const industries = computed(() => bootstrap.value?.industries ?? [])

const regionSearch = ref('')

const flatFilteredRegions = computed(() => {
  const q = regionSearch.value.trim().toLowerCase()
  if (!q)
    return []

  return regions.value.filter(r => r.name.toLowerCase().includes(q))
})

async function loadSettings() {
  loading.value = true
  errorMessage.value = ''
  try {
    const payload = await fetchMySettings(runtimeConfig.public.gatewayApiBase)
    preferenceForm.regionSlugs = [...payload.preferences.regionSlugs]
    preferenceForm.industrySlugs = [...payload.preferences.industrySlugs]
    preferenceForm.protectionModeEnabled = payload.preferences.protectionModeEnabled
    preferenceLimit.value = payload.preferences.limits ?? { industries: 20, regions: 10 }
  }
  catch (error) {
    errorMessage.value = error instanceof Error ? error.message : t('common.loadFailed')
  }
  finally {
    loading.value = false
  }
}

function togglePreference(target: 'industrySlugs' | 'regionSlugs', slug: string) {
  const list = preferenceForm[target]
  const exists = list.includes(slug)
  const limit = target === 'regionSlugs' ? preferenceLimit.value.regions : preferenceLimit.value.industries

  if (exists) {
    preferenceForm[target] = list.filter(item => item !== slug)
    return
  }
  if (list.length >= limit) {
    errorMessage.value = target === 'regionSlugs' ? t('settings.regionMaxError', { limit }) : t('settings.industryMaxError', { limit })
    return
  }
  errorMessage.value = ''
  preferenceForm[target] = [...list, slug]
}

async function savePreferences() {
  saving.value = true
  errorMessage.value = ''
  successMessage.value = ''
  try {
    await preferenceState.save({
      industrySlugs: [...preferenceForm.industrySlugs],
      limits: preferenceLimit.value,
      preferredLanguageCode: 'zh-CN',
      protectionModeEnabled: preferenceForm.protectionModeEnabled,
      regionSlugs: [...preferenceForm.regionSlugs],
    })
    successMessage.value = t('settings.saved')
  }
  catch (error) {
    errorMessage.value = error instanceof Error ? error.message : t('common.operationFailed')
  }
  finally {
    saving.value = false
  }
}

onMounted(async () => {
  await auth.ensureLoaded()
  if (!auth.isLoggedIn.value) {
    auth.redirectToLogin()
    return
  }
  await loadSettings()
  pageReady.value = true
})
</script>

<template>
  <section class="border-b border-[var(--gj-divider)] px-4 py-4">
    <p class="text-xs font-semibold uppercase tracking-wide text-[var(--gj-muted)]">
      Settings
    </p>
    <h1 class="mt-1 text-2xl font-bold text-[var(--gj-text)]">
      {{ t('settings.title') }}
    </h1>
  </section>

  <BrandLoading v-if="!pageReady || loading" />

  <div v-else class="space-y-4 px-4 py-4">
    <p v-if="errorMessage" class="rounded-[var(--gj-radius-md)] border border-[var(--gj-danger)]/50 bg-[var(--gj-danger-light)] px-3 py-2 text-sm text-[var(--gj-danger)]">
      {{ errorMessage }}
    </p>
    <p v-if="successMessage" class="rounded-[var(--gj-radius-md)] border border-[var(--gj-success)]/40 bg-[var(--gj-success-light)] px-3 py-2 text-sm text-[var(--gj-success-text)]">
      {{ successMessage }}
    </p>

    <section class="rounded-[var(--gj-radius-md)] shadow-[var(--gj-shadow-sm)] bg-[var(--gj-elevated)] p-4">
      <label class="flex items-center gap-2 text-sm">
        <GjToggle v-model="preferenceForm.protectionModeEnabled" />
        {{ t('settings.protectionMode') }}
      </label>
    </section>

    <!-- Region selection with grouped & searchable UI -->
    <section class="rounded-[var(--gj-radius-md)] shadow-[var(--gj-shadow-sm)] bg-[var(--gj-elevated)] p-4">
      <h2 class="text-sm font-semibold text-[var(--gj-text)]">
        {{ t('settings.regionTitle', { count: preferenceForm.regionSlugs.length, limit: preferenceLimit.regions }) }}
      </h2>

      <!-- Search input -->
      <div class="relative mt-3">
        <i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[var(--gj-muted)]" />
        <input
          v-model="regionSearch"
          type="text"
          :placeholder="t('settings.regionSearch')"
          class="w-full rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] bg-[var(--gj-panel)] py-1.5 pl-8 pr-3 text-sm text-[var(--gj-text)] outline-none transition-colors placeholder:text-[var(--gj-muted)] focus:border-[var(--gj-primary)]"
        >
      </div>

      <!-- Selected regions -->
      <div v-if="preferenceForm.regionSlugs.length > 0" class="mt-3 flex flex-wrap gap-1.5">
        <button
          v-for="slug in preferenceForm.regionSlugs"
          :key="slug"
          type="button"
          class="inline-flex items-center gap-1 rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-3 py-1 text-xs text-white"
          @click="togglePreference('regionSlugs', slug)"
        >
          {{ regions.find(r => r.slug === slug)?.name ?? slug }}
          <i class="fa-solid fa-xmark text-[10px]" />
        </button>
      </div>

      <!-- Search results (only show when searching) -->
      <div v-if="regionSearch.trim()" class="mt-2 max-h-60 overflow-y-auto rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] bg-[var(--gj-panel)]">
        <button
          v-for="item in flatFilteredRegions"
          :key="item.id"
          type="button"
          class="flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors hover:bg-[var(--gj-hover)]"
          @click="togglePreference('regionSlugs', item.slug)"
        >
          <span :class="preferenceForm.regionSlugs.includes(item.slug) ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-text)]'">{{ item.name }}</span>
          <i v-if="preferenceForm.regionSlugs.includes(item.slug)" class="fa-solid fa-check text-[10px] text-[var(--gj-primary)]" />
        </button>
        <p v-if="flatFilteredRegions.length === 0" class="py-3 text-center text-xs text-[var(--gj-muted)]">
          {{ t('settings.regionNoMatch') }}
        </p>
      </div>
    </section>

    <section class="rounded-[var(--gj-radius-md)] shadow-[var(--gj-shadow-sm)] bg-[var(--gj-elevated)] p-4">
      <h2 class="text-sm font-semibold text-[var(--gj-text)]">
        {{ t('settings.industryTitle', { count: preferenceForm.industrySlugs.length, limit: preferenceLimit.industries }) }}
      </h2>
      <div class="mt-3 flex flex-wrap gap-2">
        <button
          v-for="item in industries"
          :key="item.id"
          type="button"
          class="rounded-[var(--gj-radius-sm)] px-3 py-1 text-xs transition-colors"
          :class="preferenceForm.industrySlugs.includes(item.slug) ? 'bg-[var(--gj-primary)] text-white' : 'bg-[var(--gj-chip)] text-[var(--gj-text)] hover:bg-[var(--gj-hover)]'"
          @click="togglePreference('industrySlugs', item.slug)"
        >
          {{ item.name }}
        </button>
      </div>
    </section>

    <div class="flex justify-end">
      <button
        type="button"
        class="rounded-[var(--gj-radius-md)] bg-[var(--gj-primary)] px-6 py-2.5 text-sm font-semibold text-white transition-opacity disabled:opacity-60"
        :disabled="saving"
        @click="savePreferences"
      >
        {{ saving ? t('settings.saving') : t('settings.save') }}
      </button>
    </div>
  </div>
</template>
