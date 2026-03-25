<script setup lang="ts">
import type { CircleThemeItem, CommunitySearchSuggestItem, CommunityTaxonomyItem, DiscoveryCircleListItem } from '../utils/community'
import { storeToRefs } from 'pinia'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { useCommunityUiStore } from '../stores/ui'
import {
  createCircle,
  fetchCircleThemes,
  fetchCommunityBootstrap,
  fetchCommunitySearchHot,
  fetchCommunitySearchSuggest,
  fetchDiscoveryCircles,
  fetchMyCircles,
  uploadFiles,
} from '../utils/community-api'

const runtimeConfig = useRuntimeConfig()
const route = useRoute()
const auth = useCommunityAuth()
const language = useCommunityLanguage()
const ui = useCommunityUiStore()
const { themeMode } = storeToRefs(ui)
const mobileSidebarOpen = ref(false)
const mobileBoardsExpanded = ref(true)
const mobileMyCirclesExpanded = ref(false)
const sidebarMyCircles = ref<Array<{ id: string, slug: string, name: string, icon?: string, color?: string, role: string }>>([])

async function loadSidebarMyCircles() {
  if (!auth.isLoggedIn.value) {
    sidebarMyCircles.value = []
    return
  }
  try {
    const circles = await fetchMyCircles(runtimeConfig.public.gatewayApiBase)
    sidebarMyCircles.value = circles.slice(0, 5).map(c => ({
      ...c,
      icon: c.icon ?? undefined,
      color: c.color ?? undefined,
    }))
  }
  catch {
    // ignore
  }
}
const desktopSearchExpanded = ref(false)
const searchKeyword = ref('')
const logoutSubmitting = ref(false)
const searchBoxRef = ref<HTMLElement | null>(null)
const searchInputRef = ref<HTMLInputElement | null>(null)
const mainContentRef = ref<HTMLElement | null>(null)
const desktopSidebarRef = ref<HTMLElement | null>(null)
const searchSuggestPending = ref(false)
const searchSuggestItems = ref<CommunitySearchSuggestItem[]>([])
const searchActiveIndex = ref(-1)
const searchSuggestVersion = ref(0)
const mainScrollTop = ref(0)
let boundMainScrollElement: HTMLElement | null = null
let searchSuggestTimer: ReturnType<typeof setTimeout> | null = null
const siteBrand = 'GoodJob.Guide'
const searchHistory = useCommunitySearchHistory()
const rightSidebarUser = useRightSidebarUserProfile()
const circlesDiscovery = useRightSidebarCirclesDiscovery()
const _rightSidebarCircleDetail = useRightSidebarCircleDetail()
const { t } = useCommunityI18n()

// ── Create circle wizard ──
const ccStep = ref(1)
const ccThemes = ref<CircleThemeItem[]>([])
const ccRegions = ref<CommunityTaxonomyItem[]>([])
const ccThemeId = ref('')
const ccRegionIds = ref<Set<string>>(new Set())
const ccRegionSearch = ref('')
const ccName = ref('')
const ccDescription = ref('')
const ccIcon = ref('')
const ccIconUploading = ref(false)
const ccIconFileRef = ref<HTMLInputElement | null>(null)
const ccSubmitting = ref(false)
const ccError = ref('')

const ccFilteredRegions = computed(() => {
  const kw = ccRegionSearch.value.trim().toLowerCase()
  if (!kw)
    return ccRegions.value.slice(0, 40)
  return ccRegions.value.filter(r => r.name.toLowerCase().includes(kw)).slice(0, 40)
})

function ccRegionName(id: string) {
  return ccRegions.value.find(r => r.id === id)?.name ?? id
}

function ccToggleRegion(id: string) {
  const s = new Set(ccRegionIds.value)
  if (s.has(id))
    s.delete(id)
  else if (s.size < 3)
    s.add(id)
  ccRegionIds.value = s
}

function ccNext() {
  ccError.value = ''
  if (ccStep.value === 1 && !ccThemeId.value) {
    ccError.value = t('layout.createCircle.errSelectTheme')
    return
  }
  if (ccStep.value === 3) {
    const n = ccName.value.trim()
    if (n.length < 2 || n.length > 10) {
      ccError.value = t('layout.createCircle.errNameLength')
      return
    }
  }
  if (ccStep.value < 4)
    ccStep.value++
}

function ccPrev() {
  ccError.value = ''
  if (ccStep.value > 1)
    ccStep.value--
}

async function ccIconUpload(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file)
    return
  input.value = ''
  ccIconUploading.value = true
  try {
    const uploaded = await uploadFiles(runtimeConfig.public.gatewayApiBase, [file])
    if (uploaded[0])
      ccIcon.value = uploaded[0].url
  }
  catch { ccError.value = t('layout.createCircle.errIconUpload') }
  finally { ccIconUploading.value = false }
}

async function ccSubmit() {
  ccError.value = ''
  const n = ccName.value.trim()
  if (n.length < 2 || n.length > 10) {
    ccError.value = t('layout.createCircle.errNameLength')
    return
  }
  if (!ccThemeId.value) {
    ccError.value = t('layout.createCircle.errSelectTheme2')
    return
  }
  ccSubmitting.value = true
  try {
    const rids = [...ccRegionIds.value]
    const result = await createCircle(runtimeConfig.public.gatewayApiBase, {
      description: ccDescription.value.trim() || undefined,
      icon: ccIcon.value || undefined,
      name: n,
      regionIds: rids.length > 0 ? rids : undefined,
      themeId: ccThemeId.value,
    })
    circlesDiscovery.closeCreateDialog()
    try {
      const myCircles = await fetchMyCircles(runtimeConfig.public.gatewayApiBase)
      circlesDiscovery.updateCircles(myCircles)
    }
    catch { /* ignore */ }
    await navigateTo(`/c/${result.slug}`)
  }
  catch (err: unknown) {
    const msg = err instanceof Error ? err.message : t('layout.createCircle.errCreateFailed')
    ccError.value = typeof (err as { data?: { message?: string } })?.data?.message === 'string'
      ? (err as { data: { message: string } }).data.message
      : msg
  }
  finally { ccSubmitting.value = false }
}

const [{ data }, { data: searchHotData }, { data: homeSidebarCirclesData }] = await Promise.all([
  useAsyncData('community-bootstrap-layout', () => fetchCommunityBootstrap(runtimeConfig.public.gatewayApiBase)),
  useAsyncData('community-layout-search-hot', () => fetchCommunitySearchHot(runtimeConfig.public.gatewayApiBase).catch(() => [] as string[]), {
    default: () => [] as string[],
  }),
  useAsyncData('community-home-sidebar-circles', () => fetchDiscoveryCircles(runtimeConfig.public.gatewayApiBase, { limit: 5, sort: 'hot' }).catch(() => [] as DiscoveryCircleListItem[]), {
    default: () => [] as DiscoveryCircleListItem[],
  }),
])

const homeSidebarCircles = computed(() => homeSidebarCirclesData.value ?? [])
const homeSidebarTrending = computed(() => (searchHotData.value ?? []).slice(0, 5))

const bootstrap = computed(() => data.value ?? { boards: [], features: { boardApplicationEnabled: false, protectionModeDefault: false }, industries: [], regions: [], siteName: 'GoodJob', userPreferenceLimits: { industries: 5, regions: 5 } })

const primaryNavLinks = computed(() => [
  { href: '/', icon: '', label: t('layout.nav.home'), svg: 'logo.svg' },
  { href: '/circles', icon: 'fa-solid fa-circle-notch', label: t('layout.nav.exploreCircles') },
  // { href: '/industries', icon: 'fa-solid fa-magnifying-glass-chart', label: '行业趋势' },
  // { href: '/regions', icon: 'fa-solid fa-earth-oceania', label: '地区' },
])

watch(() => circlesDiscovery.state.value?.showCreateDialog, async (show) => {
  if (show && ccThemes.value.length === 0) {
    try {
      ccThemes.value = await fetchCircleThemes(runtimeConfig.public.gatewayApiBase)
      ccRegions.value = bootstrap.value.regions
    }
    catch { /* ignore */ }
  }
  if (show) {
    ccStep.value = 1
    ccThemeId.value = ''
    ccRegionIds.value = new Set()
    ccRegionSearch.value = ''
    ccName.value = ''
    ccDescription.value = ''
    ccIcon.value = ''
    ccError.value = ''
  }
})

const allBoards = computed(() => bootstrap.value.boards)

const BOARD_ICON_MAP: Record<string, string> = {
  'community-official': 'fa-solid fa-comments',
  'company-reviews': 'fa-solid fa-building',
  'salary-benefits': 'fa-solid fa-coins',
  'interview-experience': 'fa-solid fa-user-tie',
  'beware-alerts': 'fa-solid fa-triangle-exclamation',
  'industry-insights': 'fa-solid fa-chart-line',
  'skill-development': 'fa-solid fa-rocket',
  'qa-help': 'fa-solid fa-circle-question',
  'life-beyond-work': 'fa-solid fa-mug-hot',
  'hobbies-interests': 'fa-solid fa-heart',
  'secret-confessions': 'fa-solid fa-mask',
}

function getBoardIcon(slug: string) {
  return BOARD_ICON_MAP[slug] ?? 'fa-solid fa-clipboard'
}
const boardContext = useCurrentBoardContext()

const authCenterBase = runtimeConfig.public.authCenterBase as string
const policyCenterBase = runtimeConfig.public.policyCenterBase as string

const legalLinks = computed(() => [
  { href: `${policyCenterBase}/community-rules`, label: t('layout.legal.communityRules') },
  { href: `${policyCenterBase}/privacy`, label: t('layout.legal.privacy') },
  { href: `${policyCenterBase}/terms`, label: t('layout.legal.terms') },
  { href: `${policyCenterBase}/appeals`, label: t('layout.legal.appeals') },
  { href: `${policyCenterBase}`, label: t('layout.legal.policyCenter') },
])

const recentSearchKeywords = computed(() => searchHistory.items.value)
const normalizedSearchKeyword = computed(() => searchKeyword.value.trim())
const hasSearchKeyword = computed(() => normalizedSearchKeyword.value.length > 0)

const themeIconClass = computed(() => {
  if (themeMode.value === 'dark') {
    return 'fa-solid fa-moon'
  }

  return 'fa-solid fa-sun'
})

const themeLabel = computed(() => {
  if (themeMode.value === 'dark') {
    return t('layout.theme.dark')
  }
  return t('layout.theme.light')
})
const languageLabelByCode: Record<string, string> = {
  'zh-CN': '简体中文',
  'zh-TW': '繁體中文（台灣）',
  'zh-HK': '繁體中文（香港）',
  'ja-JP': '日本語',
  'en-US': 'English',
}
const languageAbbrByCode: Record<string, string> = {
  'zh-CN': 'CN',
  'zh-HK': 'HK',
  'zh-TW': 'TW',
  'ja-JP': 'JP',
  'en-US': 'EN',
}
const currentLanguageAbbr = computed(() => languageAbbrByCode[language.languageCode.value] ?? 'CN')
const languageSelectValue = computed(() => language.isManual.value ? language.languageCode.value : '__auto__')
const canShowBackToTop = computed(() => route.path !== '/' && mainScrollTop.value > 560)

const currentUser = computed(() => auth.user.value)
const isLoggedIn = computed(() => auth.isLoggedIn.value)
const userAvatarUrl = computed(() => currentUser.value?.avatarUrl ?? null)
function buildAuthCenterLoginUrl(mode?: string) {
  const communityOrigin = import.meta.client ? window.location.origin : ''
  const redirectUrl = `${communityOrigin}${route.fullPath}`
  const url = new URL('/login', authCenterBase)
  url.searchParams.set('redirect', redirectUrl)
  if (mode) {
    url.searchParams.set('mode', mode)
  }
  return url.toString()
}

const authLoginLink = computed(() => buildAuthCenterLoginUrl())
const authRegisterLink = computed(() => buildAuthCenterLoginUrl('register'))
const settingsLink = computed(() => `${authCenterBase}/settings`)

function cycleThemeMode() {
  ui.cycleThemeMode()
}

function cycleLanguage() {
  const codes = language.options.map(o => o.code)
  const currentIdx = codes.indexOf(language.languageCode.value)
  const nextCode = codes[(currentIdx + 1) % codes.length]
  if (nextCode) {
    language.setManualLanguage(nextCode)
  }
}

function isPrimaryNavActive(href: string) {
  if (href === '/') {
    return route.path === '/'
  }
  return route.path === href || route.path.startsWith(`${href}/`)
}

let _scrollLockTouchY = 0
function _scrollLockHandler(e: TouchEvent) {
  const target = e.target as HTMLElement
  const sidebar = target.closest('.gj-mobile-sidebar')
  if (!sidebar) {
    e.preventDefault()
    return
  }
  const { scrollTop, scrollHeight, clientHeight } = sidebar
  if (scrollHeight <= clientHeight) {
    e.preventDefault()
    return
  }
  const touchY = e.touches[0]!.clientY
  const deltaY = touchY - _scrollLockTouchY
  const atTop = scrollTop <= 0
  const atBottom = scrollTop + clientHeight >= scrollHeight - 1
  if ((atTop && deltaY > 0) || (atBottom && deltaY < 0)) {
    e.preventDefault()
  }
}
function _scrollLockTouchStart(e: TouchEvent) {
  _scrollLockTouchY = e.touches[0]!.clientY
}

function lockBodyScroll(lock: boolean) {
  if (!import.meta.client)
    return
  const main = document.getElementById('gj-main-scroll-container')
  if (lock) {
    document.body.style.position = 'fixed'
    document.body.style.width = '100%'
    document.body.style.height = '100%'
    document.body.style.overflow = 'hidden'
    document.body.style.overscrollBehavior = 'none'
    if (main) {
      main.style.overflow = 'hidden'
      main.style.touchAction = 'none'
      main.style.pointerEvents = 'none'
    }
    document.addEventListener('touchstart', _scrollLockTouchStart, { passive: true })
    document.addEventListener('touchmove', _scrollLockHandler, { passive: false })
  }
  else {
    document.body.style.position = ''
    document.body.style.width = ''
    document.body.style.height = ''
    document.body.style.overflow = ''
    document.body.style.overscrollBehavior = ''
    if (main) {
      main.style.overflow = ''
      main.style.touchAction = ''
      main.style.pointerEvents = ''
    }
    document.removeEventListener('touchstart', _scrollLockTouchStart)
    document.removeEventListener('touchmove', _scrollLockHandler)
  }
}

function toggleMobileSidebar() {
  mobileSidebarOpen.value = !mobileSidebarOpen.value
  lockBodyScroll(mobileSidebarOpen.value)
}

function closeMobileSidebar() {
  mobileSidebarOpen.value = false
  lockBodyScroll(false)
}

function openSearchPanel() {
  desktopSearchExpanded.value = true
  if (hasSearchKeyword.value) {
    void loadSearchSuggestions(normalizedSearchKeyword.value)
  }
}

function closeSearchPanelAfterBlur() {
  if (!import.meta.client) {
    return
  }

  window.setTimeout(() => {
    if (!searchBoxRef.value?.contains(document.activeElement)) {
      desktopSearchExpanded.value = false
      searchActiveIndex.value = -1
    }
  }, 0)
}

function getSearchSuggestionTypeLabel(type: CommunitySearchSuggestItem['type']) {
  if (type === 'keyword')
    return t('layout.search.typeKeyword')
  if (type === 'posts')
    return t('layout.search.typePosts')
  if (type === 'companies')
    return t('layout.search.typeCompanies')
  if (type === 'circles')
    return t('layout.search.typeCircles')
  return t('layout.search.typeUsers')
}

function getSearchSuggestionIcon(type: CommunitySearchSuggestItem['type']) {
  if (type === 'keyword')
    return 'fa-solid fa-magnifying-glass'
  if (type === 'posts')
    return 'fa-regular fa-file-lines'
  if (type === 'companies')
    return 'fa-regular fa-building'
  if (type === 'circles')
    return 'fa-solid fa-users'
  return 'fa-regular fa-user'
}

async function loadSearchSuggestions(keyword: string) {
  const normalized = keyword.trim()
  if (!normalized) {
    searchSuggestItems.value = []
    searchSuggestPending.value = false
    return
  }

  const currentVersion = ++searchSuggestVersion.value
  searchSuggestPending.value = true
  try {
    const response = await fetchCommunitySearchSuggest(runtimeConfig.public.gatewayApiBase, {
      limit: 12,
      q: normalized,
    })
    if (currentVersion !== searchSuggestVersion.value) {
      return
    }
    searchSuggestItems.value = response.items
  }
  finally {
    if (currentVersion === searchSuggestVersion.value) {
      searchSuggestPending.value = false
    }
  }
}

async function submitSearch(rawKeyword = searchKeyword.value) {
  const keyword = rawKeyword.trim()
  desktopSearchExpanded.value = false
  searchActiveIndex.value = -1

  // Blur the search input to dismiss mobile keyboard
  searchInputRef.value?.blur()

  if (!keyword) {
    return
  }

  searchHistory.add(keyword)
  await navigateTo({
    path: '/search',
    query: {
      q: keyword,
    },
  })
}

async function handleSearchSuggestionSelect(item: CommunitySearchSuggestItem) {
  desktopSearchExpanded.value = false
  searchActiveIndex.value = -1

  if (item.type === 'keyword') {
    await submitSearch(item.label)
    return
  }

  await navigateTo(item.href)
}

function removeRecentSearchKeyword(keyword: string) {
  searchHistory.remove(keyword)
}

function clearRecentSearchKeywords() {
  searchHistory.clear()
}

function triggerSearchWithKeyword(keyword: string) {
  void submitSearch(keyword)
}

function handleSearchInputKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    desktopSearchExpanded.value = false
    searchActiveIndex.value = -1
    searchInputRef.value?.blur()
    return
  }

  if (!desktopSearchExpanded.value) {
    return
  }

  const canSelectSuggestion = hasSearchKeyword.value && searchSuggestItems.value.length > 0
  if (!canSelectSuggestion) {
    if (event.key === 'Enter') {
      event.preventDefault()
      void submitSearch()
    }
    return
  }

  if (event.key === 'ArrowDown') {
    event.preventDefault()
    searchActiveIndex.value = (searchActiveIndex.value + 1) % searchSuggestItems.value.length
    return
  }

  if (event.key === 'ArrowUp') {
    event.preventDefault()
    const nextIndex = searchActiveIndex.value - 1
    searchActiveIndex.value = nextIndex >= 0 ? nextIndex : searchSuggestItems.value.length - 1
    return
  }

  if (event.key === 'Enter') {
    event.preventDefault()
    if (searchActiveIndex.value >= 0) {
      const target = searchSuggestItems.value[searchActiveIndex.value]
      if (target) {
        void handleSearchSuggestionSelect(target)
        return
      }
    }
    void submitSearch()
  }
}

function syncMainScrollTop() {
  mainScrollTop.value = mainContentRef.value?.scrollTop ?? 0
}

function bindMainScrollListener() {
  const main = mainContentRef.value
  if (!main) {
    return
  }
  if (boundMainScrollElement === main) {
    return
  }

  if (boundMainScrollElement) {
    boundMainScrollElement.removeEventListener('scroll', syncMainScrollTop)
  }

  boundMainScrollElement = main
  boundMainScrollElement.addEventListener('scroll', syncMainScrollTop, { passive: true })
  syncMainScrollTop()
}

function scrollMainToTop() {
  const main = mainContentRef.value
  if (!main) {
    return
  }
  main.scrollTo({
    behavior: 'smooth',
    top: 0,
  })
}

async function handleLogout() {
  if (logoutSubmitting.value) {
    return
  }

  logoutSubmitting.value = true
  try {
    await auth.logout()
    // 清除本地浏览记录
    if (import.meta.client) {
      localStorage.removeItem('gj-community-recent-visits-v1')
    }
    auth.redirectToLogin('/')
  }
  finally {
    logoutSubmitting.value = false
  }
}

async function applyLanguageSelection(value: string) {
  if (value === '__auto__') {
    await language.clearManualLanguage()
  }
  else {
    language.setManualLanguage(value)
  }
  await refreshNuxtData()
}

watch(searchKeyword, (value) => {
  searchActiveIndex.value = -1
  if (searchSuggestTimer) {
    clearTimeout(searchSuggestTimer)
  }

  if (!desktopSearchExpanded.value) {
    return
  }

  searchSuggestTimer = setTimeout(() => {
    void loadSearchSuggestions(value)
  }, 180)
})

watch(
  () => [route.path, route.query.q] as const,
  ([path, query]) => {
    if (path === '/search') {
      searchKeyword.value = typeof query === 'string' ? query : ''
    }
  },
  {
    immediate: true,
  },
)

watch(() => route.fullPath, () => {
  mobileSidebarOpen.value = false
  lockBodyScroll(false)
  // 路由切换时滚动到顶部（各页面可在 onMounted 中自行恢复滚动位置）
  const main = mainContentRef.value
  if (main) {
    main.scrollTop = 0
  }
  requestAnimationFrame(() => {
    syncMainScrollTop()
  })
})

onMounted(async () => {
  ui.initialize()
  void auth.ensureLoaded().then(() => loadSidebarMyCircles())
  await language.initialize()
  if (language.source.value !== 'default') {
    await refreshNuxtData()
  }
  searchHistory.ensureLoaded()

  void nextTick(() => {
    bindMainScrollListener()
  })
})

onBeforeUnmount(() => {
  if (boundMainScrollElement) {
    boundMainScrollElement.removeEventListener('scroll', syncMainScrollTop)
    boundMainScrollElement = null
  }

  if (searchSuggestTimer) {
    clearTimeout(searchSuggestTimer)
    searchSuggestTimer = null
  }
})

function navigateToNewPost() {
  let boardId = ''

  // Try context board (set by current page, e.g. post detail, board detail)
  if (boardContext.boardSlug.value) {
    const board = allBoards.value.find(b => b.slug === boardContext.boardSlug.value)
    if (board)
      boardId = board.id
  }

  // Fallback: first board
  if (!boardId && allBoards.value.length > 0) {
    boardId = allBoards.value[0]!.id
  }

  if (boardId) {
    navigateTo(`/new-post?board=${boardId}`)
  }
}

// ── Mobile chat overlay ──
const showMobileChatOverlay = ref(false)
const { totalUnread: chatTotalUnread } = useChatUnread()
</script>

<template>
  <div
    class="gj-page-shell flex h-[100dvh] flex-col bg-[var(--gj-bg)] text-[var(--gj-text)]"
  >
    <header class="shrink-0 z-50 border-b border-[var(--gj-divider)] bg-[var(--gj-panel)]">
      <div class="flex h-[52px] items-center justify-between gap-3 px-4">
        <div class="flex min-w-0 items-center gap-2 lg:min-w-[200px] lg:w-[200px]">
          <button
            type="button"
            class="flex h-9 w-9 items-center justify-center rounded-[var(--gj-radius-sm)] text-[15px] text-[var(--gj-text)] transition-colors hover:bg-[var(--gj-hover)] xl:hidden"
            :aria-label="t('layout.nav.openNav')" @click="toggleMobileSidebar"
          >
            <i class="fa-solid fa-bars" />
          </button>

          <NuxtLink to="/" class="flex items-center gap-2">
            <span class="gj-brand-en text-[1.125rem] leading-none tracking-tight">{{ siteBrand }}</span>
          </NuxtLink>
        </div>

        <div
          ref="searchBoxRef" class="relative mx-2 hidden w-full max-w-[480px] flex-1 md:block lg:mx-4"
          @focusin="openSearchPanel" @focusout="closeSearchPanelAfterBlur"
        >
          <form @submit.prevent="submitSearch()">
            <label
              class="flex items-center rounded-[var(--gj-radius-md)] bg-[var(--gj-elevated)] px-3.5 py-[7px] text-[13px] transition-colors"
            >
              <i class="fa-solid fa-magnifying-glass mr-2 text-xs text-[var(--gj-muted)]" />
              <input
                ref="searchInputRef" v-model="searchKeyword" type="text"
                class="gj-no-ring w-full border-none bg-transparent text-[13px] text-[var(--gj-text)] outline-none placeholder:text-[var(--gj-muted)]"
                :placeholder="t('layout.search.placeholder')" @keydown="handleSearchInputKeydown"
              >
            </label>
          </form>

          <div
            v-if="desktopSearchExpanded && (hasSearchKeyword || recentSearchKeywords.length > 0)"
            class="gj-search-pop absolute left-0 right-0 top-[44px] rounded-[var(--gj-radius-md)] p-3 shadow-[var(--gj-shadow-lg)]"
          >
            <template v-if="!hasSearchKeyword">
              <div v-if="recentSearchKeywords.length > 0" class="mb-3">
                <div class="mb-1.5 flex items-center justify-between">
                  <p class="text-xs text-[var(--gj-muted)]">
                    {{ t('layout.search.recentSearch') }}
                  </p>
                  <button
                    type="button" class="text-xs text-[var(--gj-primary)] hover:underline"
                    @click="clearRecentSearchKeywords"
                  >
                    {{ t('layout.search.clearHistory') }}
                  </button>
                </div>
                <ul class="space-y-1">
                  <li v-for="keyword in recentSearchKeywords" :key="`recent-${keyword}`">
                    <div class="flex items-center gap-2">
                      <button
                        type="button"
                        class="flex min-w-0 flex-1 items-center gap-3 rounded-[var(--gj-radius-md)] px-3 py-2 text-left text-sm transition-colors hover:bg-[var(--gj-hover)]"
                        @mousedown.prevent @click="triggerSearchWithKeyword(keyword)"
                      >
                        <i class="fa-regular fa-clock text-xs text-[var(--gj-muted)]" />
                        <span class="truncate">{{ keyword }}</span>
                      </button>
                      <button
                        type="button"
                        class="h-7 w-7 rounded-full text-xs text-[var(--gj-muted)] hover:bg-[var(--gj-hover)]"
                        @mousedown.prevent @click="removeRecentSearchKeyword(keyword)"
                      >
                        <i class="fa-solid fa-xmark" />
                      </button>
                    </div>
                  </li>
                </ul>
              </div>
            </template>

            <template v-else>
              <p class="mb-1.5 text-xs text-[var(--gj-muted)]">
                {{ t('layout.search.suggestions') }}
              </p>
              <p v-if="searchSuggestPending" class="px-2 py-4 text-xs text-[var(--gj-muted)]">
                {{ t('layout.search.searching') }}
              </p>
              <ul v-else-if="searchSuggestItems.length > 0" class="space-y-1">
                <li v-for="(item, index) in searchSuggestItems" :key="`${item.type}-${item.href}-${index}`">
                  <button
                    type="button"
                    class="flex w-full items-center gap-3 rounded-[var(--gj-radius-md)] px-3 py-2 text-left text-sm transition-colors hover:bg-[var(--gj-hover)]"
                    :class="searchActiveIndex === index ? 'bg-[var(--gj-hover)]' : ''" @mousedown.prevent
                    @click="handleSearchSuggestionSelect(item)"
                  >
                    <i
                      class="w-4 text-center text-xs text-[var(--gj-muted)]"
                      :class="[getSearchSuggestionIcon(item.type)]"
                    />
                    <div class="min-w-0 flex-1">
                      <div class="truncate">
                        {{ item.label }}
                      </div>
                      <div class="truncate text-[11px] text-[var(--gj-muted)]">
                        {{ getSearchSuggestionTypeLabel(item.type) }}<span v-if="item.description"> · {{
                          item.description }}</span>
                      </div>
                    </div>
                  </button>
                </li>
              </ul>
              <div v-else class="px-2 py-4 text-xs text-[var(--gj-muted)]">
                {{ t('layout.search.noSuggestions') }}
              </div>
            </template>
          </div>
        </div>

        <div class="flex shrink-0 items-center gap-1.5 text-[var(--gj-text)]">
          <button
            v-if="isLoggedIn" type="button"
            class="hidden items-center gap-1.5 rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-4 py-[7px] text-[13px] font-semibold text-white transition-colors hover:bg-[var(--gj-primary-dark)] sm:flex"
            @click="navigateToNewPost()"
          >
            <i class="fa-solid fa-plus text-[11px]" />
            {{ t('layout.user.create') }}
          </button>
          <button
            v-if="isLoggedIn" type="button"
            class="flex h-9 w-9 items-center justify-center rounded-[var(--gj-radius-sm)] text-[15px] transition-colors hover:bg-[var(--gj-hover)] sm:hidden"
            :aria-label="t('layout.user.create')" @click="navigateToNewPost()"
          >
            <i class="fa-solid fa-plus" />
          </button>
          <NotificationBell
            v-if="isLoggedIn"
            class="flex h-9 w-9 items-center justify-center rounded-[var(--gj-radius-sm)] text-[15px] transition-colors hover:bg-[var(--gj-hover)]"
          />
          <!-- Mobile chat entry (hidden on lg+) -->
          <button
            v-if="isLoggedIn"
            type="button"
            class="relative flex h-9 w-9 items-center justify-center rounded-[var(--gj-radius-sm)] text-[15px] transition-colors hover:bg-[var(--gj-hover)] lg:hidden"
            aria-label="聊天"
            @click="showMobileChatOverlay = true"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span
              v-if="chatTotalUnread > 0"
              class="absolute -right-0.5 -top-0.5 flex min-w-[16px] items-center justify-center rounded-full bg-red-500 px-[3px] text-[9px] font-bold leading-[16px] text-white"
            >
              {{ chatTotalUnread > 99 ? '99+' : chatTotalUnread }}
            </span>
          </button>
          <button
            type="button"
            class="hidden h-9 items-center gap-1 rounded-[var(--gj-radius-sm)] px-2 text-[13px] transition-colors hover:bg-[var(--gj-hover)] lg:flex"
            :title="t('layout.nav.language')" @click="cycleLanguage"
          >
            <i class="fa-solid fa-globe" />
            <span class="text-[11px]">{{ currentLanguageAbbr }}</span>
          </button>
          <button
            type="button"
            class="flex h-9 w-9 items-center justify-center rounded-[var(--gj-radius-sm)] text-[15px] transition-colors hover:bg-[var(--gj-hover)] lg:hidden"
            :title="t('layout.theme.label', { mode: themeLabel })" @click="cycleThemeMode"
          >
            <i :class="themeIconClass" />
          </button>
          <!-- Unified avatar dropdown -->
          <div class="group relative">
            <button
              type="button"
              class="h-[30px] w-[30px]"
              :aria-label="t('layout.user.userMenu')"
            >
              <ClientOnly>
                <GjAvatar
                  v-if="isLoggedIn"
                  :src="userAvatarUrl"
                  :color="!userAvatarUrl ? 'var(--gj-primary)' : undefined"
                  size="sm"
                  class="!h-[30px] !w-[30px]"
                >
                  <template #fallback>
                    <span class="text-[12px] font-semibold text-white">{{ (currentUser?.nickname || currentUser?.username || 'U').slice(0, 1).toUpperCase() }}</span>
                  </template>
                </GjAvatar>
                <img v-else src="/guest.svg" class="h-[30px] w-[30px] rounded-full object-cover" alt="guest">
                <template #fallback>
                  <img src="/guest.svg" class="h-[30px] w-[30px] rounded-full object-cover" alt="guest">
                </template>
              </ClientOnly>
            </button>

            <div
              class="invisible absolute right-0 top-full z-30 pt-1.5 opacity-0 transition-all group-hover:visible group-hover:opacity-100"
            >
              <div
                class="min-w-[140px] overflow-hidden rounded-[var(--gj-radius-md)] bg-[var(--gj-panel)] py-1 shadow-[var(--gj-shadow-lg)]"
              >
                <!-- Logged in menu -->
                <template v-if="isLoggedIn">
                  <NuxtLink
                    :to="`/u/${currentUser?.username}`"
                    class="flex items-center gap-2 px-3 py-2 text-[12px] text-[var(--gj-text)] transition-colors hover:bg-[var(--gj-hover)]"
                  >
                    <i class="fa-regular fa-user w-3.5 text-center text-[11px] text-[var(--gj-muted)]" />
                    {{ t('layout.user.profile') }}
                  </NuxtLink>
                  <NuxtLink
                    to="/settings"
                    class="flex items-center gap-2 px-3 py-2 text-[12px] text-[var(--gj-text)] transition-colors hover:bg-[var(--gj-hover)]"
                  >
                    <i class="fa-solid fa-sliders w-3.5 text-center text-[11px] text-[var(--gj-muted)]" />
                    {{ t('layout.user.preferences') }}
                  </NuxtLink>
                  <a
                    :href="settingsLink"
                    class="flex items-center gap-2 px-3 py-2 text-[12px] text-[var(--gj-text)] transition-colors hover:bg-[var(--gj-hover)]"
                  >
                    <i class="fa-solid fa-gear w-3.5 text-center text-[11px] text-[var(--gj-muted)]" />
                    {{ t('layout.user.accountSettings') }}
                  </a>
                  <div class="my-1 border-t border-[var(--gj-divider)]" />
                  <button
                    type="button"
                    class="flex w-full items-center gap-2 px-3 py-2 text-left text-[12px] text-[var(--gj-text)] transition-colors hover:bg-[var(--gj-hover)]"
                    :disabled="logoutSubmitting" @click="handleLogout"
                  >
                    <i
                      class="fa-solid fa-arrow-right-from-bracket w-3.5 text-center text-[11px] text-[var(--gj-muted)]"
                    />
                    {{ logoutSubmitting ? t('layout.user.loggingOut') : t('layout.user.logout') }}
                  </button>
                </template>

                <!-- Guest menu -->
                <template v-else>
                  <a
                    :href="authLoginLink"
                    class="flex items-center gap-2 px-3 py-2 text-[12px] text-[var(--gj-text)] transition-colors hover:bg-[var(--gj-hover)]"
                  >
                    <i
                      class="fa-solid fa-arrow-right-to-bracket w-3.5 text-center text-[11px] text-[var(--gj-muted)]"
                    />
                    {{ t('layout.user.login') }}
                  </a>
                  <a
                    :href="authRegisterLink"
                    class="flex items-center gap-2 px-3 py-2 text-[12px] text-[var(--gj-text)] transition-colors hover:bg-[var(--gj-hover)]"
                  >
                    <i class="fa-regular fa-pen-to-square w-3.5 text-center text-[11px] text-[var(--gj-muted)]" />
                    {{ t('layout.user.register') }}
                  </a>
                </template>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="border-t border-[var(--gj-divider)] px-3 pb-2 pt-2 md:hidden">
        <form @submit.prevent="submitSearch(searchKeyword)">
          <label
            class="flex items-center rounded-[var(--gj-radius-md)] bg-[var(--gj-elevated)] px-3 py-2.5 text-[13px]"
          >
            <i class="fa-solid fa-magnifying-glass mr-2 text-xs text-[var(--gj-muted)]" />
            <input
              v-model="searchKeyword" type="text"
              class="gj-no-ring w-full border-none bg-transparent text-base text-[var(--gj-text)] outline-none placeholder:text-[var(--gj-muted)] md:text-[13px]"
              :placeholder="t('layout.search.placeholder')"
              @keydown.enter.prevent="submitSearch(searchKeyword); ($event.target as HTMLElement).blur()"
            >
          </label>
        </form>
      </div>
    </header>

    <div class="relative flex flex-1 min-h-0 overflow-hidden">
      <aside
        ref="desktopSidebarRef"
        class="hidden h-full w-[220px] shrink-0 border-r border-[var(--gj-divider)] bg-[var(--gj-panel)] xl:block"
      >
        <div
          class="gj-scrollbar gj-sidebar-scroll h-full overflow-y-auto pb-20 py-2"
        >
          <!-- Home -->
          <NuxtLink
            to="/"
            class="mb-2 flex items-center gap-2.5 px-4 pt-3 pb-1 text-[14px] transition-colors"
            :class="route.path === '/' ? 'font-semibold text-[var(--gj-text)]' : 'text-[var(--gj-text)] hover:opacity-80'"
          >
            <span class="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[4px] bg-[var(--gj-primary)] text-[10px] font-bold leading-none text-white">GJ</span>
            <span>{{ t('layout.sidebar.home') }}</span>
          </NuxtLink>

          <!-- Boards -->
          <template v-if="allBoards.length">
            <div class="mb-1 px-4 pt-3 text-[11px] font-bold uppercase tracking-[0.05em] text-[var(--gj-muted)]">
              {{ t('layout.sidebar.boards') }}
            </div>
            <ul class="mb-3 space-y-0.5 border-b border-[var(--gj-divider)] pb-3">
              <li v-for="board in allBoards" :key="board.slug">
                <NuxtLink
                  :to="`/s/${board.slug}`"
                  class="flex items-center gap-2.5 px-4 py-[8px] text-[14px] transition-colors"
                  :class="route.path === `/s/${board.slug}` ? 'bg-[var(--gj-primary-lighter)] font-semibold text-[var(--gj-primary)]' : 'hover:bg-[var(--gj-hover)]'"
                >
                  <i class="w-[18px] text-center text-[13px]" :class="[getBoardIcon(board.slug), route.path === `/s/${board.slug}` ? 'text-[var(--gj-primary)]' : 'text-[var(--gj-muted)]']" />
                  <span class="min-w-0 truncate">{{ board.name }}</span>
                </NuxtLink>
              </li>
            </ul>
          </template>

          <!-- My Circles -->
          <template v-if="isLoggedIn && sidebarMyCircles.length > 0">
            <div class="mb-1 px-4 pt-3 text-[11px] font-bold uppercase tracking-[0.05em] text-[var(--gj-muted)]">
              {{ t('layout.sidebar.myCircles') }}
            </div>
            <ul class="mb-3 space-y-0.5 pb-3">
              <li v-for="circle in sidebarMyCircles" :key="circle.id">
                <NuxtLink
                  :to="`/c/${circle.slug}`"
                  class="flex items-center gap-2.5 px-4 py-[8px] text-[14px] transition-colors hover:bg-[var(--gj-hover)]"
                >
                  <i class="fa-solid fa-users w-[18px] text-center text-[13px] text-[var(--gj-muted)]" />
                  <span class="min-w-0 truncate text-[var(--gj-text)]">{{ circle.name }}</span>
                </NuxtLink>
              </li>
              <li>
                <NuxtLink
                  to="/circles"
                  class="flex items-center gap-2.5 px-4 py-[8px] text-[13px] text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-hover)]"
                >
                  <i class="fa-solid fa-plus w-[18px] text-center text-[11px]" />
                  <span>{{ t('layout.sidebar.createOrJoinCircle') }}</span>
                </NuxtLink>
              </li>
            </ul>
          </template>

          <!-- Guest: login prompt for circles -->
          <div v-if="!isLoggedIn" class="mx-3 rounded-[var(--gj-radius-md)] bg-[var(--gj-elevated)] p-3 text-center">
            <p class="mb-2 whitespace-nowrap text-[13px] text-[var(--gj-muted)]">
              {{ t('layout.sidebar.loginToJoinCircles') }}
            </p>
            <a
              :href="authLoginLink"
              class="inline-block rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[var(--gj-primary-dark)]"
            >
              {{ t('layout.user.login') }}
            </a>
          </div>
        </div>
      </aside>

      <Transition name="mobile-drawer">
        <div v-if="mobileSidebarOpen" class="fixed inset-0 z-[90] xl:hidden">
          <button
            type="button" class="absolute inset-0 touch-none bg-[var(--gj-mask)]" :aria-label="t('layout.nav.closeNav')"
            @click="closeMobileSidebar"
          />

          <aside
            class="gj-mobile-sidebar gj-scrollbar gj-content-scroll absolute inset-y-0 left-0 w-[280px] overflow-y-auto overscroll-none border-r border-[var(--gj-divider)] bg-[var(--gj-panel)] px-3 pt-4"
          >
            <!-- Mobile user actions -->
            <div v-if="isLoggedIn" class="mb-3 border-b border-[var(--gj-divider)] pb-3">
              <div class="flex items-center gap-2.5 p-4">
                <GjAvatar
                  :src="userAvatarUrl"
                  :color="!userAvatarUrl ? 'var(--gj-primary)' : undefined"
                  size="sm"
                  class="!h-9 !w-9 shrink-0"
                >
                  <template #fallback>
                    <span class="text-[10px] font-bold text-white">{{ (currentUser?.nickname || currentUser?.username || 'U').slice(0, 1).toUpperCase() }}</span>
                  </template>
                </GjAvatar>
                <span class="min-w-0 truncate text-[14px] font-semibold text-[var(--gj-text)]">{{ currentUser?.nickname || currentUser?.username }}</span>
              </div>
              <ul class="mt-1 space-y-0.5">
                <li>
                  <NuxtLink
                    :to="`/u/${currentUser?.username}`"
                    class="flex items-center gap-3 rounded-[var(--gj-radius-md)] px-4 py-3 text-[14px] transition-colors hover:bg-[var(--gj-hover)]"
                    @click="closeMobileSidebar"
                  >
                    <i class="fa-regular fa-user w-4 text-center text-[11px] text-[var(--gj-muted)]" />
                    <span>{{ t('layout.user.profile') }}</span>
                  </NuxtLink>
                </li>
                <li>
                  <NuxtLink
                    to="/settings"
                    class="flex items-center gap-3 rounded-[var(--gj-radius-md)] px-4 py-3 text-[14px] transition-colors hover:bg-[var(--gj-hover)]"
                    @click="closeMobileSidebar"
                  >
                    <i class="fa-solid fa-sliders w-4 text-center text-[11px] text-[var(--gj-muted)]" />
                    <span>{{ t('layout.user.preferences') }}</span>
                  </NuxtLink>
                </li>
                <li>
                  <a
                    :href="settingsLink"
                    class="flex items-center gap-3 rounded-[var(--gj-radius-md)] px-4 py-3 text-[14px] transition-colors hover:bg-[var(--gj-hover)]"
                    @click="closeMobileSidebar"
                  >
                    <i class="fa-solid fa-gear w-4 text-center text-[11px] text-[var(--gj-muted)]" />
                    <span>{{ t('layout.user.accountSettings') }}</span>
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    class="flex w-full items-center gap-3 rounded-[var(--gj-radius-md)] px-4 py-3 text-left text-[14px] transition-colors hover:bg-[var(--gj-hover)]"
                    :disabled="logoutSubmitting"
                    @click="handleLogout(); closeMobileSidebar()"
                  >
                    <i class="fa-solid fa-arrow-right-from-bracket w-4 text-center text-[11px] text-[var(--gj-muted)]" />
                    <span>{{ logoutSubmitting ? t('layout.user.loggingOut') : t('layout.user.logout') }}</span>
                  </button>
                </li>
              </ul>
            </div>
            <div v-else class="mb-3 border-b border-[var(--gj-divider)] pb-3">
              <a
                :href="authLoginLink"
                class="flex items-center gap-3 rounded-[var(--gj-radius-md)] px-4 py-3 text-[14px] transition-colors hover:bg-[var(--gj-hover)]"
              >
                <i class="fa-solid fa-arrow-right-to-bracket w-4 text-center text-[11px] text-[var(--gj-muted)]" />
                <span>{{ t('layout.user.login') }}</span>
              </a>
              <a
                :href="authRegisterLink"
                class="flex items-center gap-3 rounded-[var(--gj-radius-md)] px-4 py-3 text-[14px] transition-colors hover:bg-[var(--gj-hover)]"
              >
                <i class="fa-regular fa-pen-to-square w-4 text-center text-[11px] text-[var(--gj-muted)]" />
                <span>{{ t('layout.user.register') }}</span>
              </a>
            </div>

            <!-- Primary nav -->
            <ul class="mb-3 space-y-0.5 border-b border-[var(--gj-divider)] pb-3">
              <li v-for="entry in primaryNavLinks" :key="entry.label">
                <NuxtLink
                  :to="entry.href"
                  class="flex items-center gap-3 rounded-[var(--gj-radius-md)] px-4 py-3 text-[14px] transition-colors hover:bg-[var(--gj-hover)]"
                  :class="isPrimaryNavActive(entry.href) ? 'bg-[var(--gj-primary-lighter)] font-semibold text-[var(--gj-primary)]' : ''"
                  @click="closeMobileSidebar"
                >
                  <img v-if="entry.svg" :src="`/${entry.svg}`" class="w-5 h-5" :alt="entry.label">
                  <i v-else class="w-5 text-center text-[14px]" :class="entry.icon" />
                  <span>{{ entry.label }}</span>
                </NuxtLink>
              </li>
            </ul>

            <!-- Boards -->
            <template v-if="allBoards.length">
              <button
                type="button"
                class="mb-1 flex w-full items-center justify-between px-3 text-[12px] font-bold uppercase tracking-wide text-[var(--gj-muted)] hover:text-[var(--gj-text)]"
                @click="mobileBoardsExpanded = !mobileBoardsExpanded"
              >
                {{ t('layout.sidebar.boardsMobile') }}
                <i
                  class="fa-solid text-[9px] transition-transform"
                  :class="mobileBoardsExpanded ? 'fa-chevron-down' : 'fa-chevron-right'"
                />
              </button>
              <ul v-if="mobileBoardsExpanded" class="mb-3 space-y-0.5 border-b border-[var(--gj-divider)] pb-3">
                <li v-for="board in allBoards" :key="board.slug">
                  <NuxtLink
                    :to="`/s/${board.slug}`"
                    class="flex items-center gap-2 rounded-[var(--gj-radius-md)] px-3 py-3 text-[13px] transition-colors hover:bg-[var(--gj-hover)]"
                    @click="closeMobileSidebar"
                  >
                    <span class="min-w-0 truncate text-[var(--gj-text)]">{{ board.name }}</span>
                    <span
                      v-if="board.speakingMode === 'anonymous'"
                      class="shrink-0 rounded bg-[var(--gj-chip)] px-1.5 py-0.5 text-[10px] text-[var(--gj-muted)]"
                    >
                      {{ t('common.anonymous') }}
                    </span>
                  </NuxtLink>
                </li>
              </ul>
            </template>

            <!-- My Circles -->
            <template v-if="isLoggedIn && sidebarMyCircles.length > 0">
              <button
                type="button"
                class="mb-1 flex w-full items-center justify-between px-3 text-[12px] font-bold uppercase tracking-wide text-[var(--gj-muted)] hover:text-[var(--gj-text)]"
                @click="mobileMyCirclesExpanded = !mobileMyCirclesExpanded"
              >
                {{ t('layout.sidebar.myCircles') }}
                <i
                  class="fa-solid text-[9px] transition-transform"
                  :class="mobileMyCirclesExpanded ? 'fa-chevron-down' : 'fa-chevron-right'"
                />
              </button>
              <ul v-if="mobileMyCirclesExpanded" class="mb-3 space-y-0.5 pb-3">
                <li v-for="circle in sidebarMyCircles" :key="circle.id">
                  <NuxtLink
                    :to="`/c/${circle.slug}`"
                    class="flex items-center gap-2.5 rounded-[var(--gj-radius-md)] px-3 py-3 text-[13px] transition-colors hover:bg-[var(--gj-hover)]"
                    @click="closeMobileSidebar"
                  >
                    <div
                      class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white"
                      :style="{ backgroundColor: circle.color || 'var(--gj-primary)' }"
                    >
                      <img v-if="circle.icon && circle.icon.startsWith('http')" :src="circle.icon" :alt="circle.name" class="h-full w-full rounded-full object-cover">
                      <span v-else-if="circle.icon && circle.icon.charCodeAt(0) > 127" class="text-xs leading-none">{{ circle.icon }}</span>
                      <span v-else class="text-[8px] font-bold">{{ circle.name.slice(0, 1) }}</span>
                    </div>
                    <span class="min-w-0 truncate text-[var(--gj-text)]">{{ circle.name }}</span>
                  </NuxtLink>
                </li>
              </ul>
            </template>

            <!-- Mobile footer: legal links + language/theme -->
            <div class="mt-auto space-y-3 border-t border-[var(--gj-divider)] px-4 py-3">
              <div class="flex flex-wrap gap-4 text-[12px] text-[var(--gj-muted)]">
                <a
                  v-for="entry in legalLinks" :key="entry.href" :href="entry.href" target="_blank" rel="noopener"
                  class="hover:underline" @click="closeMobileSidebar"
                >
                  {{ entry.label }}
                </a>
              </div>
              <div class="flex items-center gap-2">
                <GjSelect
                  class="flex-1" :model-value="languageSelectValue"
                  :options="[...language.options.map(o => ({ label: languageLabelByCode[o.code] ?? o.code, value: o.code }))]"
                  size="sm" @update:model-value="applyLanguageSelection($event)"
                />
                <button
                  type="button"
                  class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[15px] transition-colors hover:bg-[var(--gj-hover)]"
                  :title="t('layout.theme.label', { mode: themeLabel })" @click="cycleThemeMode"
                >
                  <i :class="themeIconClass" />
                </button>
              </div>
            </div>
          </aside>
        </div>
      </Transition>

      <div
        id="gj-main-scroll-container" ref="mainContentRef" data-main-scroll-container="1"
        class="gj-scrollbar gj-content-scroll mx-auto w-full max-w-[1480px] flex-1 min-h-0 overflow-y-auto overflow-x-hidden"
      >
        <div class="flex w-full min-w-0 justify-center gap-6 px-0 md:px-4">
          <main
            class="min-w-0 max-w-[840px] flex-1 bg-transparent"
          >
            <slot />
          </main>

          <aside class="hidden w-[280px] shrink-0 lg:block">
            <div class="gj-scrollbar sticky top-0 flex h-[100dvh] flex-col overflow-y-auto bg-[var(--gj-bg)] p-3">
              <!-- User profile panel (shown on user home page) -->
              <div
                v-if="rightSidebarUser.state.value"
                class="sticky top-[52px] overflow-hidden rounded-[var(--gj-radius-md)] bg-[var(--gj-panel)] shadow-[var(--gj-shadow-sm)]"
              >
                <div class="px-4 py-4">
                  <h3 class="truncate text-sm font-bold text-[var(--gj-text)]">
                    {{ rightSidebarUser.state.value.profile.displayName }}
                  </h3>

                  <div class="mt-4 grid grid-cols-2 text-center">
                    <div class="border-r border-[var(--gj-divider)] py-2">
                      <p class="text-base font-bold text-[var(--gj-text)]">
                        {{ rightSidebarUser.state.value.profile.stats.following ?? 0 }}
                      </p>
                      <p class="text-[11px] text-[var(--gj-muted)]">
                        {{ t('layout.sidebar.following') }}
                      </p>
                    </div>
                    <div class="py-2">
                      <p class="text-base font-bold text-[var(--gj-text)]">
                        {{ rightSidebarUser.state.value.profile.stats.followers ?? 0 }}
                      </p>
                      <p class="text-[11px] text-[var(--gj-muted)]">
                        {{ t('layout.sidebar.followers') }}
                      </p>
                    </div>
                  </div>

                  <div class="mt-2 space-y-0 divide-y divide-[var(--gj-divider)]">
                    <div class="flex items-center justify-between py-2.5 text-sm">
                      <span class="text-[var(--gj-muted)]">{{ t('common.posts') }}</span>
                      <span class="font-medium text-[var(--gj-text)]">{{
                        rightSidebarUser.state.value.profile.stats.publicPosts ?? 0 }}</span>
                    </div>
                    <div class="flex items-center justify-between py-2.5 text-sm">
                      <span class="text-[var(--gj-muted)]">{{ t('common.comments') }}</span>
                      <span class="font-medium text-[var(--gj-text)]">{{
                        rightSidebarUser.state.value.profile.stats.publicComments ?? 0 }}</span>
                    </div>
                    <div class="flex items-center justify-between py-2.5 text-sm">
                      <span class="text-[var(--gj-muted)]">{{ t('layout.sidebar.likes') }}</span>
                      <span class="font-medium text-[var(--gj-text)]">{{ rightSidebarUser.state.value.profile.stats.likes
                        ?? 0
                      }}</span>
                    </div>
                    <div class="flex items-center justify-between py-2.5 text-sm">
                      <span class="text-[var(--gj-muted)]">{{ t('layout.sidebar.favorites') }}</span>
                      <span class="font-medium text-[var(--gj-text)]">{{
                        rightSidebarUser.state.value.profile.stats.favorites
                          ?? 0 }}</span>
                    </div>
                    <div class="flex items-center justify-between py-2.5 text-sm">
                      <span class="text-[var(--gj-muted)]">{{ t('layout.sidebar.joinedAt') }}</span>
                      <span class="font-medium text-[var(--gj-text)]">{{ new
                        Date(rightSidebarUser.state.value.profile.createdAt).toLocaleDateString('zh-CN') }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Circle detail sidebar (shown on circle detail page) -->
              <!-- <div v-if="rightSidebarCircleDetail.state.value" class="sticky top-[74px] space-y-3">
              <div
                v-if="rightSidebarCircleDetail.state.value.members.length > 0"
                class="rounded-2xl border border-[var(--gj-border)] bg-[var(--gj-elevated)] p-4"
              >
                <h4 class="mb-3 text-[11px] font-bold uppercase tracking-wide text-[var(--gj-muted)]">
                  {{ t('layout.sidebar.activeMembers') }}
                </h4>
                <div class="flex flex-wrap gap-2">
                  <NuxtLink
                    v-for="member in rightSidebarCircleDetail.state.value.members.slice(0, 24)"
                    :key="member.username" :to="`/u/${member.username}`" :title="member.nickname"
                    class="group relative"
                  >
                    <img
                      v-if="member.avatarUrl" :src="member.avatarUrl" :alt="member.nickname"
                      class="h-8 w-8 rounded-full object-cover ring-2 ring-transparent transition-all group-hover:ring-[var(--gj-primary)]"
                    >
                    <div
                      v-else
                      class="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--gj-primary)] text-xs font-bold text-white ring-2 ring-transparent transition-all group-hover:ring-[var(--gj-text)]"
                    >
                      {{ member.nickname.slice(0, 1) }}
                    </div>
                    <span
                      v-if="member.role === 'owner' || member.role === 'admin'"
                      class="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[var(--gj-warning)] text-[7px] text-white"
                    >
                      <i class="fa-solid fa-crown" />
                    </span>
                  </NuxtLink>
                </div>
              </div>
            </div> -->

              <!-- Circles discovery sidebar (shown only on /circles page) -->
              <div v-if="circlesDiscovery.state.value" class="sticky top-[52px] space-y-3">
                <!-- My circles -->
                <div
                  v-if="isLoggedIn && circlesDiscovery.state.value.circles.length > 0"
                  class="overflow-hidden rounded-[var(--gj-radius-md)] bg-[var(--gj-panel)] shadow-[var(--gj-shadow-sm)]"
                >
                  <div class="px-4 pt-3.5 pb-2">
                    <h4 class="text-[13px] font-semibold text-[var(--gj-text)]">
                      <i class="fa-solid fa-users mr-1.5 text-[var(--gj-muted)]" />{{ t('layout.sidebar.myCircles') }}
                    </h4>
                  </div>
                  <ul class="px-2 pb-2">
                    <li v-for="circle in circlesDiscovery.state.value.circles.slice(0, 6)" :key="circle.id">
                      <NuxtLink
                        :to="`/c/${circle.slug}`"
                        class="flex items-center gap-2.5 rounded-[var(--gj-radius-md)] px-2 py-2 text-sm transition-colors hover:bg-[var(--gj-hover)]"
                      >
                        <div
                          class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white"
                          :style="{ backgroundColor: circle.color || 'var(--gj-primary)' }"
                        >
                          <img
                            v-if="circle.icon && circle.icon.startsWith('http')" :src="circle.icon" :alt="circle.name"
                            class="h-full w-full object-cover"
                          >
                          <span v-else-if="circle.icon && circle.icon.charCodeAt(0) > 127" class="text-base leading-none">{{ circle.icon }}</span>
                          <span v-else class="text-sm font-bold">{{ circle.name.slice(0, 1) }}</span>
                        </div>
                        <div class="min-w-0 flex-1">
                          <p class="truncate text-sm font-medium text-[var(--gj-text)]">
                            {{ circle.name }}
                          </p>
                          <p class="text-[11px] text-[var(--gj-muted)]">
                            {{ circle.role === 'owner' ? t('layout.sidebar.circleOwner') : t('layout.sidebar.circleMember') }}
                          </p>
                        </div>
                      </NuxtLink>
                    </li>
                  </ul>
                  <NuxtLink
                    v-if="circlesDiscovery.state.value.circles.length > 6"
                    :to="`/u/${currentUser?.username}?tab=circles`"
                    class="block border-t border-[var(--gj-divider)] px-4 py-2.5 text-center text-xs font-medium text-[var(--gj-primary)] transition-colors hover:bg-[var(--gj-hover)]"
                  >
                    {{ t('layout.sidebar.viewMore') }}
                  </NuxtLink>
                </div>

                <!-- Not logged in hint -->
                <div
                  v-if="!isLoggedIn"
                  class="overflow-hidden rounded-[var(--gj-radius-md)] bg-[var(--gj-panel)] p-3.5 shadow-[var(--gj-shadow-sm)]"
                >
                  <p class="mb-3 text-sm text-[var(--gj-muted)]">
                    {{ t('layout.sidebar.loginToJoinCircles') }}
                  </p>
                  <a
                    :href="authLoginLink"
                    class="block w-full rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] py-2.5 text-center text-sm font-semibold text-white transition-opacity hover:opacity-90"
                  >
                    {{ t('layout.sidebar.loginRegister') }}
                  </a>
                </div>
              </div>

              <!-- Guest Join CTA (home page, not logged in) -->
              <div
                v-if="!isLoggedIn && route.path === '/'"
                class="mb-3 rounded-[var(--gj-radius-md)] bg-[var(--gj-panel)] p-4 shadow-[var(--gj-shadow-sm)]"
              >
                <h3 class="gj-brand-en mb-1 text-lg">
                  GoodJob.Guide
                </h3>
                <p class="mb-3 text-[13px] text-[var(--gj-muted)]">
                  {{ t('layout.sidebar.joinDescription') }}
                </p>
                <div class="flex gap-2">
                  <a
                    :href="authLoginLink"
                    class="flex-1 rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] py-2 text-center text-[13px] font-semibold text-white transition-colors hover:bg-[var(--gj-primary-dark)]"
                  >
                    {{ t('layout.user.login') }}
                  </a>
                  <a
                    :href="authRegisterLink"
                    class="flex-1 rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] py-2 text-center text-[13px] text-[var(--gj-text)] transition-colors hover:bg-[var(--gj-hover)]"
                  >
                    {{ t('layout.user.register') }}
                  </a>
                </div>
              </div>

              <!-- Home page right sidebar cards (shown only on home page) -->
              <div v-if="route.path === '/' && (homeSidebarCircles.length > 0 || homeSidebarTrending.length > 0)" class="sticky top-[52px] space-y-3">
                <!-- Discover Circles card -->
                <div
                  v-if="homeSidebarCircles.length > 0"
                  class="overflow-hidden rounded-[var(--gj-radius-md)] bg-[var(--gj-panel)] p-3.5 shadow-[var(--gj-shadow-sm)]"
                >
                  <h4 class="mb-3 text-[13px] font-semibold text-[var(--gj-text)]">
                    <i class="fa-regular fa-compass mr-1.5 text-[var(--gj-muted)]" />{{ t('layout.sidebar.discoverCircles') }}
                  </h4>
                  <NuxtLink
                    v-for="circle in homeSidebarCircles"
                    :key="circle.id"
                    :to="`/c/${circle.slug}`"
                    class="flex items-center gap-2 py-1.5 text-[13px] text-[var(--gj-text)] transition-colors hover:text-[var(--gj-primary)]"
                  >
                    <i class="fa-solid fa-users text-[12px] text-[var(--gj-muted)]" />
                    <span class="min-w-0 flex-1 truncate">{{ circle.name }}</span>
                    <span class="ml-auto text-[11px] text-[var(--gj-muted)]">{{ circle.postCount }} {{ t('common.posts') }}</span>
                  </NuxtLink>
                  <NuxtLink
                    to="/circles"
                    class="mt-2 block text-center text-[12px] text-[var(--gj-primary)] transition-colors hover:underline"
                  >
                    {{ t('layout.sidebar.viewMore') }}
                  </NuxtLink>
                </div>

                <!-- Trending card -->
                <div
                  v-if="homeSidebarTrending.length > 0"
                  class="overflow-hidden rounded-[var(--gj-radius-md)] bg-[var(--gj-panel)] p-3.5 shadow-[var(--gj-shadow-sm)]"
                >
                  <h4 class="mb-3 text-[13px] font-semibold text-[var(--gj-text)]">
                    <i class="fa-solid fa-fire mr-1.5 text-[var(--gj-muted)]" />{{ t('layout.sidebar.trending') }}
                  </h4>
                  <NuxtLink
                    v-for="(keyword, idx) in homeSidebarTrending"
                    :key="keyword"
                    :to="{ path: '/search', query: { q: keyword } }"
                    class="flex items-center gap-2 py-1.5 text-[13px] text-[var(--gj-text)] transition-colors hover:text-[var(--gj-primary)]"
                  >
                    <span class="w-4 text-center text-[12px] font-medium" :class="idx < 3 ? 'text-[var(--gj-primary)]' : 'text-[var(--gj-muted)]'">{{ idx + 1 }}</span>
                    <span class="min-w-0 flex-1 truncate">{{ keyword }}</span>
                  </NuxtLink>
                </div>
              </div>

              <div class="mt-auto px-4 py-3 text-xs text-[var(--gj-muted)]">
                <div class="mb-2 flex flex-wrap gap-4">
                  <a
                    v-for="entry in legalLinks" :key="entry.href" :href="entry.href" target="_blank" rel="noopener"
                    class="hover:underline"
                  >
                    {{ entry.label }}
                  </a>
                </div>
                <div class="mb-2 flex items-center gap-3">
                  <a href="https://xhslink.com/m/18vbl8RCeIK" target="_blank" rel="noopener" class="text-[var(--gj-muted)] transition-colors hover:text-[var(--gj-text)]" aria-label="小红书">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2Zm4.08 13.537c-.263.4-.7.637-1.204.637h-1.08l-.372.9a.834.834 0 0 1-.772.518.834.834 0 0 1-.772-.518l-.372-.9H10.1c-.474 0-.883-.2-1.152-.55a1.42 1.42 0 0 1-.215-1.238l.346-1.282H8.07a.75.75 0 0 1-.728-.57.75.75 0 0 1 .358-.838l1.1-.66-.36-1.33a.75.75 0 0 1 .272-.797.75.75 0 0 1 .84-.04l1.1.66 1.1-.66a.75.75 0 0 1 .84.04.75.75 0 0 1 .272.797l-.36 1.33 1.1.66a.75.75 0 0 1 .358.838.75.75 0 0 1-.728.57h-1.01l.347 1.282a1.42 1.42 0 0 1-.215 1.238 1.393 1.393 0 0 1-.474.38h2.794Z" /></svg>
                  </a>
                  <a href="https://x.com/goodjobguide?s=21" target="_blank" rel="noopener" class="text-[var(--gj-muted)] transition-colors hover:text-[var(--gj-text)]" aria-label="X (Twitter)">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
                  </a>
                </div>
                <p><span class="gj-brand-en">GoodJob.Guide</span> {{ t('layout.sidebar.copyright') }}</p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>

    <!-- Desktop theme toggle FAB -->
    <button
      type="button"
      class="fixed bottom-4 right-4 z-40 hidden h-10 w-10 items-center justify-center rounded-full border border-[var(--gj-divider)] bg-[var(--gj-panel)] shadow-[var(--gj-shadow-md)] transition-colors hover:bg-[var(--gj-hover)] lg:flex"
      :title="t('layout.theme.label', { mode: themeLabel })"
      @click="cycleThemeMode"
    >
      <i :class="themeMode === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon'" class="text-[var(--gj-text)]" />
    </button>

    <button
      v-if="route.path !== '/'" type="button"
      class="fixed bottom-5 right-4 z-[88] flex items-center gap-1.5 rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] bg-[var(--gj-panel)] px-3 py-2 text-xs font-semibold text-[var(--gj-text)] shadow-[var(--gj-shadow-lg)] transition-all duration-200 hover:bg-[var(--gj-hover)] md:bottom-6 md:right-6 lg:bottom-[68px]"
      :class="canShowBackToTop ? 'pointer-events-auto translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0'"
      @click="scrollMainToTop"
    >
      <i class="fa-solid fa-arrow-up text-[10px]" />
      {{ t('layout.nav.backToTop') }}
    </button>

    <!-- Create circle wizard -->
    <Teleport to="body">
      <div
        v-if="circlesDiscovery.state.value?.showCreateDialog"
        class="fixed inset-0 z-[100] flex items-center justify-center p-4"
      >
        <button
          type="button" class="absolute inset-0 bg-black/40" :aria-label="t('layout.createCircle.close')"
          @click="circlesDiscovery.closeCreateDialog()"
        />

        <div
          class="relative z-10 flex w-full max-w-[720px] flex-col overflow-hidden rounded-[var(--gj-radius-lg)] border border-[var(--gj-border)] bg-[var(--gj-panel)] shadow-[var(--gj-shadow-float)]"
          style="max-height: min(85vh, 640px);"
        >
          <!-- Close -->
          <button
            type="button"
            class="absolute right-4 top-4 z-20 flex h-8 w-8 items-center justify-center rounded-full text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-hover)]"
            @click="circlesDiscovery.closeCreateDialog()"
          >
            <i class="fa-solid fa-xmark text-base" />
          </button>

          <!-- Body -->
          <div class="flex-1 overflow-y-auto px-6 pt-8 pb-4 sm:px-8">
            <!-- Step 1: Theme -->
            <template v-if="ccStep === 1">
              <h2 class="text-xl font-bold text-[var(--gj-text)] sm:text-2xl">
                {{ t('layout.createCircle.step1Title') }}
              </h2>
              <p class="mt-1.5 text-sm text-[var(--gj-muted)]">
                {{ t('layout.createCircle.step1Desc') }}
              </p>

              <div class="mt-6 flex flex-wrap gap-2.5">
                <button
                  v-for="theme in ccThemes" :key="theme.id" type="button"
                  class="inline-flex items-center gap-1.5 rounded-[var(--gj-radius-sm)] border px-4 py-2 text-sm transition-all" :class="ccThemeId === theme.id
                    ? 'border-[var(--gj-primary)] bg-[var(--gj-primary)]/10 font-medium text-[var(--gj-text)]'
                    : 'border-[var(--gj-border)] text-[var(--gj-text)] hover:border-[var(--gj-primary)]/50'"
                  @click="ccThemeId = theme.id"
                >
                  <span v-if="theme.icon" class="text-base">{{ theme.icon }}</span>
                  <span>{{ theme.name }}</span>
                  <i v-if="ccThemeId === theme.id" class="fa-solid fa-check ml-0.5 text-xs text-[var(--gj-primary)]" />
                </button>
              </div>
            </template>

            <!-- Step 2: Region -->
            <template v-if="ccStep === 2">
              <h2 class="text-xl font-bold text-[var(--gj-text)] sm:text-2xl">
                {{ t('layout.createCircle.step2Title') }}
              </h2>
              <p class="mt-1.5 text-sm text-[var(--gj-muted)]">
                {{ t('layout.createCircle.step2Desc') }}
              </p>

              <!-- Selected -->
              <div v-if="ccRegionIds.size > 0" class="mt-4 flex flex-wrap gap-1.5">
                <span
                  v-for="rid in ccRegionIds" :key="rid"
                  class="inline-flex items-center gap-1 rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-3 py-1.5 text-xs font-medium text-white"
                >
                  {{ ccRegionName(rid) }}
                  <button type="button" class="ml-0.5 hover:opacity-70" @click="ccToggleRegion(rid)">
                    <i class="fa-solid fa-xmark text-[10px]" />
                  </button>
                </span>
              </div>

              <input
                v-model="ccRegionSearch" type="text" :placeholder="t('layout.createCircle.step2Search')"
                class="mt-4 w-full rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] bg-[var(--gj-bg)] px-4 py-2.5 text-base text-[var(--gj-text)] outline-none transition-colors placeholder:text-[var(--gj-muted)] focus:border-[var(--gj-primary)] sm:text-sm"
              >
              <div class="mt-3 flex max-h-[220px] flex-wrap gap-2 overflow-y-auto">
                <button
                  v-for="region in ccFilteredRegions" :key="region.id" type="button"
                  class="inline-flex items-center gap-1.5 rounded-[var(--gj-radius-sm)] border px-3 py-1.5 text-sm transition-all"
                  :class="ccRegionIds.has(region.id)
                    ? 'border-[var(--gj-primary)] bg-[var(--gj-primary)]/10 font-medium text-[var(--gj-text)]'
                    : ccRegionIds.size >= 3
                      ? 'border-[var(--gj-border)] text-[var(--gj-muted)] opacity-40'
                      : 'border-[var(--gj-border)] text-[var(--gj-text)] hover:border-[var(--gj-primary)]/50'"
                  :disabled="!ccRegionIds.has(region.id) && ccRegionIds.size >= 3" @click="ccToggleRegion(region.id)"
                >
                  <span>{{ region.name }}</span>
                  <i v-if="ccRegionIds.has(region.id)" class="fa-solid fa-check text-[10px] text-[var(--gj-primary)]" />
                </button>
              </div>
            </template>

            <!-- Step 3: Name + Description with preview -->
            <template v-if="ccStep === 3">
              <h2 class="text-xl font-bold text-[var(--gj-text)] sm:text-2xl">
                {{ t('layout.createCircle.step3Title') }}
              </h2>
              <p class="mt-1.5 text-sm text-[var(--gj-muted)]">
                {{ t('layout.createCircle.step3Desc') }}
              </p>

              <div class="mt-6 flex flex-col gap-6 sm:flex-row">
                <!-- Form -->
                <div class="flex-1 space-y-4">
                  <div>
                    <div class="relative">
                      <input
                        v-model="ccName" type="text" maxlength="10" :placeholder="t('layout.createCircle.namePlaceholder')"
                        class="w-full rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-bg)] px-4 py-3.5 text-base text-[var(--gj-text)] outline-none transition-colors placeholder:text-[var(--gj-muted)] focus:border-[var(--gj-primary)] sm:text-sm"
                      >
                    </div>
                    <p class="mt-1 text-right text-[11px] text-[var(--gj-muted)]">
                      {{ ccName.length }}/10
                    </p>
                  </div>
                  <div>
                    <textarea
                      v-model="ccDescription" maxlength="200" rows="4" :placeholder="t('layout.createCircle.descPlaceholder')"
                      class="w-full resize-none rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-bg)] px-4 py-3.5 text-base text-[var(--gj-text)] outline-none transition-colors placeholder:text-[var(--gj-muted)] focus:border-[var(--gj-primary)] sm:text-sm"
                    />
                    <p class="mt-1 text-right text-[11px] text-[var(--gj-muted)]">
                      {{ ccDescription.length }}/200
                    </p>
                  </div>
                </div>

                <!-- Preview card -->
                <div class="w-full shrink-0 sm:w-[220px]">
                  <div class="overflow-hidden rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-bg)]">
                    <div class="pt-4" />
                    <div class="px-3 pb-3">
                      <div class="flex items-center gap-2">
                        <div
                          class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[var(--gj-bg)] bg-[var(--gj-primary)] text-white"
                        >
                          <span v-if="ccIcon" class="h-full w-full overflow-hidden rounded-full"><img
                            :src="ccIcon"
                            class="h-full w-full object-cover" alt=""
                          ></span>
                          <span v-else class="text-[10px] font-bold">{{ (ccName || t('layout.createCircle.nameDefault')).slice(0, 2) }}</span>
                        </div>
                        <div class="min-w-0">
                          <p class="truncate text-sm font-bold text-[var(--gj-text)]">
                            {{ ccName || t('layout.createCircle.namePreview') }}
                          </p>
                          <p class="text-[11px] text-[var(--gj-muted)]">
                            {{ t('layout.createCircle.memberPreview') }}
                          </p>
                        </div>
                      </div>
                      <p class="mt-2 text-xs leading-relaxed text-[var(--gj-muted)]">
                        {{ ccDescription || t('layout.createCircle.descPreview') }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </template>

            <!-- Step 4: Icon -->
            <template v-if="ccStep === 4">
              <h2 class="text-xl font-bold text-[var(--gj-text)] sm:text-2xl">
                {{ t('layout.createCircle.step4Title') }}
              </h2>
              <p class="mt-1.5 text-sm text-[var(--gj-muted)]">
                {{ t('layout.createCircle.step4Desc') }}
              </p>

              <div class="mt-8 flex flex-col items-center gap-5">
                <div
                  class="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-[var(--gj-border)] bg-[var(--gj-bg)] transition-colors"
                  :class="ccIcon ? 'border-solid border-[var(--gj-primary)]' : ''"
                >
                  <img v-if="ccIcon" :src="ccIcon" class="h-full w-full object-cover" alt="icon">
                  <i v-else class="fa-regular fa-image text-2xl text-[var(--gj-muted)]" />
                </div>
                <button
                  type="button"
                  class="rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-5 py-2 text-sm text-[var(--gj-text)] transition-colors hover:bg-[var(--gj-hover)] disabled:opacity-50"
                  :disabled="ccIconUploading" @click="ccIconFileRef?.click()"
                >
                  {{ ccIconUploading ? t('layout.createCircle.uploading') : ccIcon ? t('layout.createCircle.changeAvatar') : t('layout.createCircle.uploadAvatar') }}
                </button>
                <input ref="ccIconFileRef" type="file" accept="image/*" class="hidden" @change="ccIconUpload">
              </div>
            </template>

            <!-- Error -->
            <p v-if="ccError" class="mt-4 text-sm text-[var(--gj-danger)]">
              {{ ccError }}
            </p>
          </div>

          <!-- Footer: dots + buttons -->
          <div class="flex items-center justify-between border-t border-[var(--gj-divider)] px-6 py-4 sm:px-8">
            <!-- Dot indicators -->
            <div class="flex gap-2">
              <span
                v-for="s in 4" :key="s" class="h-2 w-2 rounded-full transition-colors"
                :class="s === ccStep ? 'bg-[var(--gj-text)]' : 'bg-[var(--gj-border)]'"
              />
            </div>

            <!-- Buttons -->
            <div class="flex items-center gap-3">
              <button
                v-if="ccStep === 1" type="button"
                class="rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-5 py-2 text-sm font-medium text-[var(--gj-text)] transition-colors hover:bg-[var(--gj-hover)]"
                @click="circlesDiscovery.closeCreateDialog()"
              >
                {{ t('common.cancel') }}
              </button>
              <button
                v-else type="button"
                class="rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-5 py-2 text-sm font-medium text-[var(--gj-text)] transition-colors hover:bg-[var(--gj-hover)]"
                @click="ccPrev"
              >
                {{ t('layout.createCircle.back') }}
              </button>

              <button
                v-if="ccStep < 4" type="button"
                class="rounded-[var(--gj-radius-sm)] px-5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                :class="ccStep === 2 ? 'bg-[var(--gj-primary)]' : 'bg-[var(--gj-primary)]'" @click="ccNext"
              >
                {{ ccStep === 2 ? (ccRegionIds.size > 0 ? t('layout.createCircle.next') : t('layout.createCircle.skip')) : t('layout.createCircle.next') }}
              </button>
              <button
                v-else type="button"
                class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                :disabled="ccSubmitting" @click="ccSubmit"
              >
                {{ ccSubmitting ? t('layout.createCircle.creating') : t('layout.createCircle.create') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- PC Floating Chat Button -->
    <ChatFloatingButton />

    <!-- Mobile full-screen chat overlay -->
    <ChatMobileOverlay
      v-if="showMobileChatOverlay"
      :visible="showMobileChatOverlay"
      @close="showMobileChatOverlay = false"
    />
  </div>
</template>
