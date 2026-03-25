<script setup lang="ts">
import { useGjSeo } from '@goodjob/ui/composables/seo'
import { fetchCommunityBootstrap } from '../utils/community-api'

definePageMeta({
  layout: 'default',
  middleware: 'auth',
})

const route = useRoute()
const router = useRouter()
const runtimeConfig = useRuntimeConfig()
const { t } = useCommunityI18n()

useGjSeo({
  title: '发帖 · GoodJob.Guide',
  description: 'GoodJob.Guide 职场社区发帖',
  canonicalUrl: 'https://community.goodjob.guide/new-post',
  siteName: 'GoodJob.Guide · 职场社区',
  robots: 'noindex,nofollow',
})
const boardMenuOpen = ref(false)

const { data: bootstrapData } = await useAsyncData('post-editor-bootstrap', () =>
  fetchCommunityBootstrap(runtimeConfig.public.gatewayApiBase))

const boards = computed(() => bootstrapData.value?.boards ?? [])

// Auto-select board: from query param, or fallback to first board
const boardId = computed(() => {
  const fromQuery = route.query.board
  if (fromQuery && boards.value.some(b => b.id === String(fromQuery))) {
    return String(fromQuery)
  }
  return boards.value[0]?.id ?? ''
})

const selectedBoard = computed(() => boards.value.find(b => b.id === boardId.value))

function switchBoard(id: string) {
  boardMenuOpen.value = false
  router.replace({ path: '/new-post', query: { board: id } })
}
</script>

<template>
  <div class="mx-auto max-w-3xl px-3 py-4 sm:px-4 sm:py-8">
    <div class="mb-4 flex items-center gap-3 sm:mb-6">
      <h1 class="text-xl font-bold text-[var(--gj-text)] sm:text-2xl">
        {{ t('newPost.title') }}
      </h1>
      <div v-if="selectedBoard" class="relative">
        <button
          type="button"
          class="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] bg-[var(--gj-chip)] px-3 py-1 text-sm text-[var(--gj-text)] transition-colors hover:bg-[var(--gj-hover)]"
          @click="boardMenuOpen = !boardMenuOpen"
        >
          {{ selectedBoard.name }}
          <span
            class="inline-flex items-center rounded-[4px] px-1.5 py-0.5 text-[10px] font-medium"
            :class="selectedBoard.speakingMode === 'anonymous' ? 'bg-purple-500/10 text-purple-500' : 'bg-[var(--gj-success-light)] text-[var(--gj-success)]'"
          >
            {{ selectedBoard.speakingMode === 'anonymous' ? t('common.anonymous') : t('common.public') }}
          </span>
          <i class="fa-solid fa-chevron-down text-[10px] text-[var(--gj-muted)]" />
        </button>
        <div
          v-if="boardMenuOpen"
          class="absolute left-0 top-full z-20 mt-1 min-w-[200px] rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-panel)] py-1 shadow-[var(--gj-shadow-lg)]"
        >
          <button
            v-for="board in boards"
            :key="board.id"
            type="button"
            class="flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors hover:bg-[var(--gj-hover)]"
            @click="switchBoard(board.id)"
          >
            <span :class="board.id === boardId ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-text)]'">{{ board.name }}</span>
            <span
              class="text-[10px]"
              :class="board.speakingMode === 'anonymous' ? 'text-purple-500' : 'text-[var(--gj-success)]'"
            >
              {{ board.speakingMode === 'anonymous' ? t('common.anonymous') : t('common.public') }}
            </span>
          </button>
        </div>
        <div v-if="boardMenuOpen" class="fixed inset-0 z-10" @click="boardMenuOpen = false" />
      </div>
    </div>
    <PostEditor v-if="boardId" :initial-board-id="boardId" />
    <div v-else class="py-20 text-center text-sm text-[var(--gj-muted)]">
      {{ t('newPost.selectBoard') }}
    </div>
  </div>
</template>
