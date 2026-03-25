<script setup lang="ts">
import type { CommunityFeedItem, MyCircleItem, UserHomeCommentItem, UserHomeFollowUserItem, UserHomeResponse, UserHomeTab } from '../../utils/community'
import { GjTabs } from '@goodjob/ui'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { fetchMyCircles, fetchUserHome, toggleCommunityFollow } from '../../utils/community-api'

definePageMeta({
  layout: 'default',
})

interface UserHomeCacheRecord {
  comments: UserHomeCommentItem[]
  commentsCursor: string | null
  commentsHidden: boolean
  favorites: CommunityFeedItem[]
  favoritesCursor: string | null
  favoritesHidden: boolean
  followers: UserHomeFollowUserItem[]
  footprint: CommunityFeedItem[]
  footprintCursor: string | null
  followersCursor: string | null
  followersHidden: boolean
  following: UserHomeFollowUserItem[]
  followingCursor: string | null
  followingHidden: boolean
  likes: CommunityFeedItem[]
  likesCursor: string | null
  likesHidden: boolean
  posts: CommunityFeedItem[]
  postsCursor: string | null
  postsHidden: boolean
  profile: UserHomeResponse['profile'] | null
  scrollTop: number
}

const route = useRoute()
const runtimeConfig = useRuntimeConfig()
const { t } = useCommunityI18n()
const auth = useCommunityAuth()
const rightSidebarUser = useRightSidebarUserProfile()
const userSlug = computed(() => String(route.params.userSlug))
const followed = ref(false)
const followSubmitting = ref(false)
const localFollowerCount = ref(0)

const profile = ref<UserHomeResponse['profile'] | null>(null)

const isOwnProfile = computed(() => {
  const currentUser = auth.user.value
  if (!currentUser)
    return false
  return currentUser.username.toLowerCase() === userSlug.value.toLowerCase()
})

const canShowFollowButton = computed(() => {
  return auth.isLoggedIn.value && !isOwnProfile.value && profile.value?.privacy.allowFollow !== false
})

async function handleToggleFollow() {
  if (!profile.value || followSubmitting.value)
    return
  if (!auth.isLoggedIn.value) {
    auth.redirectToLogin()
    return
  }
  followSubmitting.value = true
  const prevFollowed = followed.value
  const prevCount = localFollowerCount.value
  followed.value = !followed.value
  localFollowerCount.value += followed.value ? 1 : -1
  try {
    const result = await toggleCommunityFollow(runtimeConfig.public.gatewayApiBase, 'user', profile.value.id)
    followed.value = result.followed
    localFollowerCount.value = prevCount + (result.followed ? 1 : -1)
  }
  catch {
    followed.value = prevFollowed
    localFollowerCount.value = prevCount
  }
  finally {
    followSubmitting.value = false
    rightSidebarUser.updateFollowed(followed.value)
    rightSidebarUser.updateFollowerCount(localFollowerCount.value)
  }
}

const cacheState = useState<Record<string, UserHomeCacheRecord>>('community-user-home-cache', () => ({}))
const activeTab = ref<UserHomeTab>('posts')

const posts = ref<CommunityFeedItem[]>([])
const comments = ref<UserHomeCommentItem[]>([])
const likes = ref<CommunityFeedItem[]>([])
const favorites = ref<CommunityFeedItem[]>([])
const following = ref<UserHomeFollowUserItem[]>([])
const followers = ref<UserHomeFollowUserItem[]>([])
const circles = ref<MyCircleItem[]>([])
const circlesLoaded = ref(false)
const footprint = ref<CommunityFeedItem[]>([])
const footprintCursor = ref<string | null>(null)

const { interactionMap: postsInteractionMap } = useFeedInteractions(posts)
const { interactionMap: likesInteractionMap } = useFeedInteractions(likes)
const { interactionMap: favoritesInteractionMap } = useFeedInteractions(favorites)
const { interactionMap: footprintInteractionMap } = useFeedInteractions(footprint)

const postsCursor = ref<string | null>(null)
const commentsCursor = ref<string | null>(null)
const likesCursor = ref<string | null>(null)
const favoritesCursor = ref<string | null>(null)
const followingCursor = ref<string | null>(null)
const followersCursor = ref<string | null>(null)

const postsHidden = ref(false)
const commentsHidden = ref(false)
const likesHidden = ref(false)
const favoritesHidden = ref(false)
const followingHidden = ref(false)
const followersHidden = ref(false)

const loading = ref(false)
const loadingMore = ref(false)
const errorMessage = ref('')

const sentinelRef = ref<HTMLElement | null>(null)
let observer: IntersectionObserver | null = null

const cacheKey = computed(() => userSlug.value.toLowerCase())

const tabDataMap = {
  posts: { list: posts, cursor: postsCursor },
  comments: { list: comments, cursor: commentsCursor },
  likes: { list: likes, cursor: likesCursor },
  favorites: { list: favorites, cursor: favoritesCursor },
  following: { list: following, cursor: followingCursor },
  followers: { list: followers, cursor: followersCursor },
  footprint: { list: footprint, cursor: footprintCursor },
} as const

const canLoadMore = computed(() => {
  if (activeTab.value === 'about' || activeTab.value === 'circles')
    return false
  const entry = tabDataMap[activeTab.value as keyof typeof tabDataMap]
  return entry ? Boolean(entry.cursor.value) : false
})

const profileInitial = computed(() =>
  (profile.value?.displayName || profile.value?.username || userSlug.value).slice(0, 1).toUpperCase(),
)

const joinedAtLabel = computed(() => {
  if (!profile.value?.createdAt)
    return t('userProfile.unknown')
  return new Intl.DateTimeFormat('zh-CN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(profile.value.createdAt))
})

const usernameChangeLabel = computed(() => {
  if (!profile.value || profile.value.usernameChangeCount <= 0)
    return null
  let label = t('userProfile.usernameChanged', { count: profile.value.usernameChangeCount })
  if (profile.value.usernameLastChangeAt) {
    const d = new Date(profile.value.usernameLastChangeAt)
    const lang = useCommunityLanguage()
    label += t('userProfile.recentChange', { time: new Intl.DateTimeFormat(lang.languageCode.value, { year: 'numeric', month: 'long' }).format(d) })
  }
  return label
})

const hasSocialLinks = computed(() => {
  if (!profile.value?.socialLinks)
    return false
  const sl = profile.value.socialLinks
  return Boolean(sl.twitter || sl.reddit || sl.xiaohongshu || sl.youtube)
})

const tabItems = computed<Array<{ hidden: boolean, key: UserHomeTab, label: string }>>(() => {
  const hasNewApi = Boolean(profile.value?.activityVisibility)
  return [
    { hidden: postsHidden.value, key: 'posts' as const, label: t('userProfile.tabPosts') },
    { hidden: commentsHidden.value, key: 'comments' as const, label: t('userProfile.tabComments') },
    { hidden: !isOwnProfile.value, key: 'circles' as const, label: t('userProfile.tabCircles') },
    { hidden: !isOwnProfile.value, key: 'footprint' as const, label: t('userProfile.tabFootprint') },
    { hidden: hasNewApi ? likesHidden.value : true, key: 'likes' as const, label: t('userProfile.tabLikes') },
    { hidden: hasNewApi ? favoritesHidden.value : true, key: 'favorites' as const, label: t('userProfile.tabFavorites') },
    { hidden: hasNewApi ? followingHidden.value : true, key: 'following' as const, label: t('userProfile.tabFollowing') },
    { hidden: hasNewApi ? followersHidden.value : true, key: 'followers' as const, label: t('userProfile.tabFollowers') },
  ]
})

const visibleTabs = computed(() => {
  return tabItems.value.filter(tab => isOwnProfile.value || !tab.hidden)
})

const gjTabItems = computed(() =>
  visibleTabs.value.map(tab => ({
    label: tab.hidden && isOwnProfile.value ? `${tab.label} 🔒` : tab.label,
    value: tab.key,
  })),
)

function applyTabFromRoute() {
  const value = route.query.tab
  const valid: UserHomeTab[] = ['about', 'circles', 'comments', 'favorites', 'followers', 'following', 'footprint', 'likes', 'posts']
  if (typeof value === 'string' && valid.includes(value as UserHomeTab)) {
    activeTab.value = value as UserHomeTab
    return
  }
  activeTab.value = 'posts'
}

function getMainScrollContainer() {
  if (!import.meta.client)
    return null
  return document.querySelector('#gj-main-scroll-container') as HTMLElement | null
}

function savePageCache() {
  const container = getMainScrollContainer()
  cacheState.value[cacheKey.value] = {
    comments: comments.value,
    commentsCursor: commentsCursor.value,
    commentsHidden: commentsHidden.value,
    favorites: favorites.value,
    favoritesCursor: favoritesCursor.value,
    favoritesHidden: favoritesHidden.value,
    followers: followers.value,
    followersCursor: followersCursor.value,
    followersHidden: followersHidden.value,
    following: following.value,
    footprint: footprint.value,
    footprintCursor: footprintCursor.value,
    followingCursor: followingCursor.value,
    followingHidden: followingHidden.value,
    likes: likes.value,
    likesCursor: likesCursor.value,
    likesHidden: likesHidden.value,
    posts: posts.value,
    postsCursor: postsCursor.value,
    postsHidden: postsHidden.value,
    profile: profile.value,
    scrollTop: container?.scrollTop ?? 0,
  }
}

async function restorePageCache() {
  const cached = cacheState.value[cacheKey.value]
  if (!cached)
    return false
  posts.value = cached.posts
  comments.value = cached.comments
  likes.value = cached.likes
  favorites.value = cached.favorites
  following.value = cached.following
  followers.value = cached.followers
  footprint.value = cached.footprint ?? []
  postsCursor.value = cached.postsCursor
  commentsCursor.value = cached.commentsCursor
  likesCursor.value = cached.likesCursor
  favoritesCursor.value = cached.favoritesCursor
  followingCursor.value = cached.followingCursor
  followersCursor.value = cached.followersCursor
  footprintCursor.value = cached.footprintCursor ?? null
  postsHidden.value = cached.postsHidden
  commentsHidden.value = cached.commentsHidden
  likesHidden.value = cached.likesHidden
  favoritesHidden.value = cached.favoritesHidden
  followingHidden.value = cached.followingHidden
  followersHidden.value = cached.followersHidden
  profile.value = cached.profile
  await nextTick()
  const container = getMainScrollContainer()
  if (container)
    container.scrollTop = cached.scrollTop
  return true
}

async function syncTabQuery() {
  await navigateTo({
    path: `/u/${userSlug.value}`,
    query: { ...route.query, tab: activeTab.value === 'posts' ? undefined : activeTab.value },
  }, { replace: true })
}

function syncRightSidebar() {
  if (profile.value) {
    rightSidebarUser.setProfile(profile.value, followed.value)
  }
}

async function loadTab(tab: UserHomeTab, reset: boolean) {
  if (reset)
    loading.value = true
  else loadingMore.value = true
  errorMessage.value = ''
  try {
    const cursorMap: Record<string, string | null> = {
      comments: commentsCursor.value,
      favorites: favoritesCursor.value,
      followers: followersCursor.value,
      following: followingCursor.value,
      footprint: footprintCursor.value,
      likes: likesCursor.value,
      posts: postsCursor.value,
    }
    const response = await fetchUserHome(runtimeConfig.public.gatewayApiBase, userSlug.value, {
      cursor: reset ? null : (cursorMap[tab] ?? null),
      limit: 20,
      tab: tab as 'about' | 'comments' | 'favorites' | 'followers' | 'following' | 'footprint' | 'likes' | 'posts',
    })

    profile.value = response.profile
    localFollowerCount.value = response.profile.stats.followers
    followed.value = response.followed ?? false

    postsHidden.value = response.posts?.hidden ?? false
    commentsHidden.value = response.comments?.hidden ?? false
    likesHidden.value = response.likes?.hidden ?? false
    favoritesHidden.value = response.favorites?.hidden ?? false
    followingHidden.value = response.following?.hidden ?? false
    followersHidden.value = response.followers?.hidden ?? false

    if (tab === 'posts' && response.posts) {
      postsCursor.value = response.posts.nextCursor
      posts.value = reset ? response.posts.items : [...posts.value, ...response.posts.items]
    }
    if (tab === 'comments' && response.comments) {
      commentsCursor.value = response.comments.nextCursor
      comments.value = reset ? response.comments.items : [...comments.value, ...response.comments.items]
    }
    if (tab === 'likes' && response.likes) {
      likesCursor.value = response.likes.nextCursor
      likes.value = reset ? response.likes.items : [...likes.value, ...response.likes.items]
    }
    if (tab === 'favorites' && response.favorites) {
      favoritesCursor.value = response.favorites.nextCursor
      favorites.value = reset ? response.favorites.items : [...favorites.value, ...response.favorites.items]
    }
    if (tab === 'following' && response.following) {
      followingCursor.value = response.following.nextCursor
      following.value = reset ? response.following.items : [...following.value, ...response.following.items]
    }
    if (tab === 'followers' && response.followers) {
      followersCursor.value = response.followers.nextCursor
      followers.value = reset ? response.followers.items : [...followers.value, ...response.followers.items]
    }
    if (tab === 'footprint' && response.footprint) {
      footprintCursor.value = response.footprint.nextCursor
      footprint.value = reset ? response.footprint.items : [...footprint.value, ...response.footprint.items]
    }

    syncRightSidebar()
  }
  catch (error) {
    const message = error && typeof error === 'object' && 'data' in error
      ? ((error as { data?: { message?: string } }).data?.message ?? '')
      : ''
    errorMessage.value = message || (error instanceof Error ? error.message : t('userProfile.loadFailed'))
  }
  finally {
    loading.value = false
    loadingMore.value = false
  }
}

async function loadMore() {
  if (!canLoadMore.value || loadingMore.value || loading.value)
    return
  await loadTab(activeTab.value, false)
}

async function loadCircles() {
  if (circlesLoaded.value)
    return
  loading.value = true
  try {
    circles.value = await fetchMyCircles(runtimeConfig.public.gatewayApiBase)
    circlesLoaded.value = true
  }
  catch {
    errorMessage.value = t('userProfile.circlesLoadFailed')
  }
  finally {
    loading.value = false
  }
}

async function setTab(value: string) {
  const nextTab = value as UserHomeTab
  if (activeTab.value === nextTab)
    return
  activeTab.value = nextTab
  await syncTabQuery()
  if (nextTab === 'about')
    return
  if (nextTab === 'circles') {
    await loadCircles()
    return
  }
  const entry = tabDataMap[nextTab as keyof typeof tabDataMap]
  if (entry && entry.list.value.length === 0) {
    await loadTab(nextTab, true)
  }
}

function setupObserver() {
  if (!import.meta.client || !sentinelRef.value)
    return
  observer?.disconnect()
  observer = new IntersectionObserver((entries) => {
    const entry = entries[0]
    if (entry?.isIntersecting)
      void loadMore()
  }, { root: getMainScrollContainer(), rootMargin: '180px 0px', threshold: 0 })
  observer.observe(sentinelRef.value)
}

watch(() => route.query.tab, applyTabFromRoute, { immediate: true })
watch(sentinelRef, () => setupObserver())

watch(() => userSlug.value, async () => {
  posts.value = []
  comments.value = []
  likes.value = []
  favorites.value = []
  following.value = []
  followers.value = []
  footprint.value = []
  postsCursor.value = null
  commentsCursor.value = null
  likesCursor.value = null
  favoritesCursor.value = null
  followingCursor.value = null
  followersCursor.value = null
  footprintCursor.value = null
  profile.value = null
  followed.value = false
  localFollowerCount.value = 0
  await loadTab(activeTab.value, true)
  setupObserver()
})

onMounted(async () => {
  const restored = await restorePageCache()
  if (!restored) {
    if (activeTab.value === 'circles') {
      await loadTab('posts', true)
      await loadCircles()
    }
    else {
      await loadTab(activeTab.value, true)
    }
  }
  else {
    syncRightSidebar()
  }
  setupObserver()
})

onBeforeUnmount(() => {
  savePageCache()
  observer?.disconnect()
  observer = null
  rightSidebarUser.clear()
})

onBeforeRouteLeave(() => {
  savePageCache()
})

useSeoMeta({
  title: () => `${profile.value?.displayName ?? userSlug.value} · GoodJob.Guide`,
  description: () => profile.value?.bio ?? `${userSlug.value} ${t('userProfile.communityHomepage')}`,
  robots: () => (profile.value?.privacy.allowSearchEngineIndex === false ? 'noindex,nofollow' : 'index,follow'),
  ogTitle: () => `${profile.value?.displayName ?? userSlug.value} · GoodJob.Guide`,
  ogDescription: () => profile.value?.bio ?? `${userSlug.value} ${t('userProfile.communityHomepage')}`,
  ogUrl: () => `https://community.goodjob.guide/u/${userSlug.value}`,
  ogImage: () => profile.value?.avatarUrl ?? '/logo.svg',
  ogType: 'profile',
  ogSiteName: 'GoodJob.Guide · 职场社区',
  ogLocale: 'zh_CN',
  twitterCard: 'summary',
  twitterTitle: () => `${profile.value?.displayName ?? userSlug.value} · GoodJob.Guide`,
  twitterDescription: () => profile.value?.bio ?? `${userSlug.value} ${t('userProfile.communityHomepage')}`,
  twitterImage: () => profile.value?.avatarUrl ?? '/logo.svg',
})

useHead({
  link: [{ rel: 'canonical', href: () => `https://community.goodjob.guide/u/${userSlug.value}` }],
  script: [{
    type: 'application/ld+json',
    innerHTML: () => JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      'name': profile.value?.displayName ?? userSlug.value,
      'description': profile.value?.bio ?? '',
      'url': `https://community.goodjob.guide/u/${userSlug.value}`,
    }),
  }],
})
</script>

<template>
  <!-- Profile header card -->
  <section class="px-5 pb-4 pt-6">
    <div class="flex items-start gap-4">
      <!-- Avatar -->
      <img v-if="profile?.avatarUrl" :src="profile.avatarUrl" :alt="profile?.displayName ?? userSlug" class="h-14 w-14 shrink-0 rounded-full object-cover">
      <span v-else class="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--gj-primary)] text-2xl font-bold text-white">{{ profileInitial }}</span>

      <!-- Info -->
      <div class="min-w-0 flex-1 pt-0.5">
        <div class="flex flex-wrap items-start justify-between gap-2 sm:gap-3">
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <h1 class="truncate text-[18px] font-bold text-[var(--gj-text)]">
                {{ profile?.displayName || userSlug }}
              </h1>
              <!-- Follow button (non-own) -->
              <button
                v-if="canShowFollowButton"
                type="button"
                class="shrink-0 rounded-[var(--gj-radius-sm)] px-4 py-1 text-xs font-bold transition-colors"
                :class="followed ? 'border border-[var(--gj-border)] text-[var(--gj-muted)] hover:bg-[var(--gj-hover)]' : 'bg-[var(--gj-primary)] text-white'"
                :disabled="followSubmitting"
                @click="handleToggleFollow"
              >
                {{ followed ? t('userProfile.followed') : t('userProfile.follow') }}
              </button>
            </div>
            <p class="mt-0.5 text-[12px] text-[var(--gj-muted)]">
              @{{ profile?.username || userSlug }}
              <span v-if="usernameChangeLabel" class="ml-2 text-xs text-[var(--gj-muted)]">{{ usernameChangeLabel }}</span>
            </p>
          </div>

          <!-- Right side: social links + settings button -->
          <div class="flex shrink-0 items-center gap-2.5">
            <!-- Social links -->
            <template v-if="hasSocialLinks">
              <a
                v-if="profile?.socialLinks.twitter"
                :href="profile.socialLinks.twitter"
                target="_blank"
                rel="noopener noreferrer"
                class="text-[var(--gj-muted)] transition-colors hover:text-[var(--gj-text)]"
                title="Twitter / X"
              >
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
              </a>
              <a
                v-if="profile?.socialLinks.reddit"
                :href="profile.socialLinks.reddit"
                target="_blank"
                rel="noopener noreferrer"
                class="text-[var(--gj-muted)] transition-colors hover:text-[var(--gj-text)]"
                title="Reddit"
              >
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 0-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z" /></svg>
              </a>
              <a
                v-if="profile?.socialLinks.xiaohongshu"
                :href="profile.socialLinks.xiaohongshu"
                target="_blank"
                rel="noopener noreferrer"
                class="text-[var(--gj-muted)] transition-colors hover:text-[var(--gj-text)]"
                :title="t('userProfile.socialXiaohongshu')"
              >
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm3.5 14h-7a.5.5 0 0 1-.5-.5v-7a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-.5.5z" /></svg>
              </a>
              <a
                v-if="profile?.socialLinks.youtube"
                :href="profile.socialLinks.youtube"
                target="_blank"
                rel="noopener noreferrer"
                class="text-[var(--gj-muted)] transition-colors hover:text-[var(--gj-text)]"
                title="YouTube"
              >
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" /></svg>
              </a>
            </template>
            <!-- Settings button (own profile) -->
            <NuxtLink
              v-if="isOwnProfile"
              :to="`${runtimeConfig.public.authCenterBase || ''}/settings?tab=profile`"
              class="shrink-0 rounded-[var(--gj-radius-sm)] border border-[var(--gj-primary)] px-5 py-1.5 text-sm font-medium text-[var(--gj-primary)] transition-colors hover:bg-[var(--gj-primary)] hover:text-white"
            >
              {{ t('userProfile.settings') }}
            </NuxtLink>
          </div>
        </div>
        <!-- Bio -->
        <p v-if="profile?.bio" class="mt-2 text-[13px] leading-normal text-[var(--gj-text)]">
          {{ profile.bio }}
        </p>
      </div>
    </div>

    <!-- Mobile-only stats (hidden on lg where sidebar shows) -->
    <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[var(--gj-muted)] lg:hidden">
      <span><strong class="text-[var(--gj-text)]">{{ profile?.stats.following ?? 0 }}</strong> {{ t('userProfile.following') }}</span>
      <span><strong class="text-[var(--gj-text)]">{{ localFollowerCount }}</strong> {{ t('userProfile.followers') }}</span>
      <span><strong class="text-[var(--gj-text)]">{{ profile?.stats.likes ?? 0 }}</strong> {{ t('userProfile.likes') }}</span>
      <span><strong class="text-[var(--gj-text)]">{{ profile?.stats.favorites ?? 0 }}</strong> {{ t('userProfile.favorites') }}</span>
      <span class="ml-auto">{{ t('userProfile.joinedAt', { time: joinedAtLabel }) }}</span>
    </div>
  </section>

  <!-- Tabs -->
  <div class="mt-2">
    <GjTabs
      :model-value="activeTab"
      :tabs="gjTabItems"
      @update:model-value="setTab"
    />
  </div>

  <!-- Content -->
  <BrandLoading v-if="loading && activeTab !== 'about'" />

  <div v-else-if="errorMessage" class="px-4 py-8 text-sm text-[var(--gj-danger)]">
    {{ errorMessage }}
  </div>

  <template v-else>
    <!-- About tab -->
    <div v-if="activeTab === 'about'" class="px-4 py-6 text-sm text-[var(--gj-text)]">
      <p v-if="profile?.bio">
        {{ profile.bio }}
      </p>
      <p v-else class="text-[var(--gj-muted)]">
        {{ t('userProfile.noBio') }}
      </p>
      <div class="mt-4 text-xs text-[var(--gj-muted)]">
        <span>{{ t('userProfile.joinedAt', { time: joinedAtLabel }) }}</span>
      </div>
    </div>

    <!-- Posts tab -->
    <template v-if="activeTab === 'posts'">
      <div v-if="postsHidden && !isOwnProfile" class="px-4 py-8 text-sm text-[var(--gj-muted)]">
        {{ t('userProfile.postsHiddenOther') }}
      </div>
      <div v-else-if="postsHidden && isOwnProfile" class="px-4 py-2 text-xs text-[var(--gj-muted)]">
        {{ t('userProfile.postsHiddenSelf') }}
      </div>
      <div v-if="!postsHidden && posts.length === 0 && !loading" class="px-4 py-8 text-sm text-[var(--gj-muted)]">
        {{ t('userProfile.noPosts') }}
      </div>
      <CommunityFeedCard
        v-for="(post, index) in posts"
        v-else
        :key="post.id"
        :can-delete="isOwnProfile"
        :initial-liked="postsInteractionMap[post.id]?.liked ?? false"
        :initial-disliked="postsInteractionMap[post.id]?.disliked ?? false"
        :initial-favorited="postsInteractionMap[post.id]?.favorited ?? false"
        :initial-followed="postsInteractionMap[post.id]?.followed ?? false"
        :initial-hidden="postsInteractionMap[post.id]?.hidden ?? false"
        :position="index"
        :post="post"
        @deleted="posts = posts.filter(p => p.id !== $event)"
      />
    </template>

    <!-- Comments tab -->
    <template v-if="activeTab === 'comments'">
      <div v-if="commentsHidden && !isOwnProfile" class="px-4 py-8 text-sm text-[var(--gj-muted)]">
        {{ t('userProfile.commentsHiddenOther') }}
      </div>
      <div v-else-if="commentsHidden && isOwnProfile" class="px-4 py-2 text-xs text-[var(--gj-muted)]">
        {{ t('userProfile.commentsHiddenSelf') }}
      </div>
      <div v-if="!commentsHidden && comments.length === 0 && !loading" class="px-4 py-8 text-sm text-[var(--gj-muted)]">
        {{ t('userProfile.noComments') }}
      </div>
      <div v-else-if="!commentsHidden" class="divide-y divide-[var(--gj-divider)]">
        <article v-for="comment in comments" :key="comment.id" class="px-4 py-4">
          <div class="mb-2 flex items-center gap-2 text-xs text-[var(--gj-muted)]">
            <NuxtLink :to="`/s/${comment.post.boardSlug}`" class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-2 py-1 text-[var(--gj-text)]">
              {{ comment.post.boardName }}
            </NuxtLink>
            <NuxtLink :to="`/p/${comment.post.id}`" class="truncate hover:text-[var(--gj-text)] hover:underline">
              {{ comment.post.title }}
            </NuxtLink>
          </div>
          <p class="text-sm leading-6 text-[var(--gj-text)]">
            {{ comment.content }}
          </p>
          <p class="mt-2 text-xs text-[var(--gj-muted)]">
            {{ new Date(comment.createdAt).toLocaleString('zh-CN') }}
          </p>
        </article>
      </div>
    </template>

    <!-- Likes tab -->
    <template v-if="activeTab === 'likes'">
      <div v-if="likesHidden && !isOwnProfile" class="px-4 py-8 text-sm text-[var(--gj-muted)]">
        {{ t('userProfile.likesHiddenOther') }}
      </div>
      <div v-else-if="likesHidden && isOwnProfile" class="px-4 py-2 text-xs text-[var(--gj-muted)]">
        {{ t('userProfile.likesHiddenSelf') }}
      </div>
      <div v-if="!likesHidden && likes.length === 0 && !loading" class="px-4 py-8 text-sm text-[var(--gj-muted)]">
        {{ t('userProfile.noLikes') }}
      </div>
      <CommunityFeedCard
        v-for="(post, index) in likes"
        v-else
        :key="post.id"
        :initial-liked="likesInteractionMap[post.id]?.liked ?? false"
        :initial-disliked="likesInteractionMap[post.id]?.disliked ?? false"
        :initial-favorited="likesInteractionMap[post.id]?.favorited ?? false"
        :initial-followed="likesInteractionMap[post.id]?.followed ?? false"
        :initial-hidden="likesInteractionMap[post.id]?.hidden ?? false"
        :position="index"
        :post="post"
      />
    </template>

    <!-- Favorites tab -->
    <template v-if="activeTab === 'favorites'">
      <div v-if="favoritesHidden && !isOwnProfile" class="px-4 py-8 text-sm text-[var(--gj-muted)]">
        {{ t('userProfile.favoritesHiddenOther') }}
      </div>
      <div v-else-if="favoritesHidden && isOwnProfile" class="px-4 py-2 text-xs text-[var(--gj-muted)]">
        {{ t('userProfile.favoritesHiddenSelf') }}
      </div>
      <div v-if="!favoritesHidden && favorites.length === 0 && !loading" class="px-4 py-8 text-sm text-[var(--gj-muted)]">
        {{ t('userProfile.noFavorites') }}
      </div>
      <CommunityFeedCard
        v-for="(post, index) in favorites"
        v-else
        :key="post.id"
        :initial-liked="favoritesInteractionMap[post.id]?.liked ?? false"
        :initial-disliked="favoritesInteractionMap[post.id]?.disliked ?? false"
        :initial-favorited="favoritesInteractionMap[post.id]?.favorited ?? false"
        :initial-followed="favoritesInteractionMap[post.id]?.followed ?? false"
        :initial-hidden="favoritesInteractionMap[post.id]?.hidden ?? false"
        :position="index"
        :post="post"
      />
    </template>

    <!-- Following tab -->
    <template v-if="activeTab === 'following'">
      <div v-if="followingHidden && !isOwnProfile" class="px-4 py-8 text-sm text-[var(--gj-muted)]">
        {{ t('userProfile.followingHiddenOther') }}
      </div>
      <div v-else-if="followingHidden && isOwnProfile" class="px-4 py-2 text-xs text-[var(--gj-muted)]">
        {{ t('userProfile.followingHiddenSelf') }}
      </div>
      <div v-if="!followingHidden && following.length === 0 && !loading" class="px-4 py-8 text-sm text-[var(--gj-muted)]">
        {{ t('userProfile.noFollowing') }}
      </div>
      <div v-else-if="!followingHidden" class="divide-y divide-[var(--gj-divider)]">
        <NuxtLink v-for="user in following" :key="user.id" :to="`/u/${user.username}`" class="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[var(--gj-hover)]">
          <img v-if="user.avatarUrl" :src="user.avatarUrl" :alt="user.displayName" class="h-10 w-10 rounded-full object-cover">
          <span v-else class="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--gj-primary)] text-sm font-bold text-white">{{ user.displayName.slice(0, 1).toUpperCase() }}</span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-[var(--gj-text)]">
              {{ user.displayName }}
            </p>
            <p class="truncate text-xs text-[var(--gj-muted)]">
              @{{ user.username }}
            </p>
          </div>
        </NuxtLink>
      </div>
    </template>

    <!-- Circles tab -->
    <template v-if="activeTab === 'circles'">
      <div v-if="circles.length === 0 && !loading" class="px-4 py-8 text-sm text-[var(--gj-muted)]">
        {{ t('userProfile.noCircles') }}
      </div>
      <div v-else class="divide-y divide-[var(--gj-divider)]">
        <NuxtLink
          v-for="circle in circles"
          :key="circle.id"
          :to="`/c/${circle.slug}`"
          class="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[var(--gj-hover)]"
        >
          <div
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white"
            :style="{ backgroundColor: circle.color || 'var(--gj-primary)' }"
          >
            <img v-if="circle.icon && circle.icon.startsWith('http')" :src="circle.icon" :alt="circle.name" class="h-full w-full rounded-full object-cover">
            <span v-else-if="circle.icon && circle.icon.charCodeAt(0) > 127" class="text-base leading-none">{{ circle.icon }}</span>
            <span v-else class="text-sm font-bold">{{ circle.name.slice(0, 1) }}</span>
          </div>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-[var(--gj-text)]">
              {{ circle.name }}
            </p>
            <p class="text-xs text-[var(--gj-muted)]">
              {{ circle.role === 'owner' ? t('userProfile.circleOwner') : t('userProfile.circleMember') }}
            </p>
          </div>
        </NuxtLink>
      </div>
    </template>

    <!-- Footprint tab -->
    <template v-if="activeTab === 'footprint'">
      <div v-if="footprint.length === 0 && !loading" class="px-4 py-8 text-sm text-[var(--gj-muted)]">
        {{ t('userProfile.noFootprint') }}
      </div>
      <CommunityFeedCard
        v-for="(post, index) in footprint"
        v-else
        :key="post.id"
        :initial-liked="footprintInteractionMap[post.id]?.liked ?? false"
        :initial-disliked="footprintInteractionMap[post.id]?.disliked ?? false"
        :initial-favorited="footprintInteractionMap[post.id]?.favorited ?? false"
        :initial-followed="footprintInteractionMap[post.id]?.followed ?? false"
        :initial-hidden="footprintInteractionMap[post.id]?.hidden ?? false"
        :position="index"
        :post="post"
      />
    </template>

    <!-- Followers tab -->
    <template v-if="activeTab === 'followers'">
      <div v-if="followersHidden && !isOwnProfile" class="px-4 py-8 text-sm text-[var(--gj-muted)]">
        {{ t('userProfile.followersHiddenOther') }}
      </div>
      <div v-else-if="followersHidden && isOwnProfile" class="px-4 py-2 text-xs text-[var(--gj-muted)]">
        {{ t('userProfile.followersHiddenSelf') }}
      </div>
      <div v-if="!followersHidden && followers.length === 0 && !loading" class="px-4 py-8 text-sm text-[var(--gj-muted)]">
        {{ t('userProfile.noFollowers') }}
      </div>
      <div v-else-if="!followersHidden" class="divide-y divide-[var(--gj-divider)]">
        <NuxtLink v-for="user in followers" :key="user.id" :to="`/u/${user.username}`" class="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[var(--gj-hover)]">
          <img v-if="user.avatarUrl" :src="user.avatarUrl" :alt="user.displayName" class="h-10 w-10 rounded-full object-cover">
          <span v-else class="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--gj-primary)] text-sm font-bold text-white">{{ user.displayName.slice(0, 1).toUpperCase() }}</span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-[var(--gj-text)]">
              {{ user.displayName }}
            </p>
            <p class="truncate text-xs text-[var(--gj-muted)]">
              @{{ user.username }}
            </p>
          </div>
        </NuxtLink>
      </div>
    </template>

    <BrandLoading v-if="loadingMore" />
    <div
      v-if="!loadingMore && !canLoadMore && activeTab !== 'about' && !loading"
      class="px-4 py-6 text-center text-xs text-[var(--gj-muted)]"
    >
      <template v-if="activeTab === 'posts' && !postsHidden && posts.length > 0">
        {{ t('common.noMore') }}
      </template>
      <template v-else-if="activeTab === 'comments' && !commentsHidden && comments.length > 0">
        {{ t('common.noMore') }}
      </template>
      <template v-else-if="activeTab === 'likes' && !likesHidden && likes.length > 0">
        {{ t('common.noMore') }}
      </template>
      <template v-else-if="activeTab === 'favorites' && !favoritesHidden && favorites.length > 0">
        {{ t('common.noMore') }}
      </template>
      <template v-else-if="activeTab === 'following' && !followingHidden && following.length > 0">
        {{ t('common.noMore') }}
      </template>
      <template v-else-if="activeTab === 'followers' && !followersHidden && followers.length > 0">
        {{ t('common.noMore') }}
      </template>
      <template v-else-if="activeTab === 'footprint' && footprint.length > 0">
        {{ t('common.noMore') }}
      </template>
    </div>
    <div ref="sentinelRef" class="h-1 w-full" />
  </template>
</template>
