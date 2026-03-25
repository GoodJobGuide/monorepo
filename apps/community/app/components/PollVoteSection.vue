<script setup lang="ts">
import type { PollData } from '../utils/community'
import { fetchPostPoll, submitPollVote } from '../utils/community-api'

const props = defineProps<{
  postId: string
}>()

const runtimeConfig = useRuntimeConfig()
const auth = useCommunityAuth()
const { t } = useCommunityI18n()

const poll = ref<PollData | null>(null)
const loading = ref(true)
const submitting = ref(false)
const selectedOptionIds = ref<string[]>([])
const errorMessage = ref('')

async function loadPoll() {
  loading.value = true
  try {
    poll.value = await fetchPostPoll(runtimeConfig.public.gatewayApiBase, props.postId)
    if (poll.value?.votedOptionIds.length) {
      selectedOptionIds.value = [...poll.value.votedOptionIds]
    }
  }
  catch {
    poll.value = null
  }
  finally {
    loading.value = false
  }
}

const hasVoted = computed(() => (poll.value?.votedOptionIds.length ?? 0) > 0)
const showResults = computed(() => hasVoted.value || poll.value?.isExpired)

const maxVoteCount = computed(() => {
  if (!poll.value)
    return 0
  return Math.max(...poll.value.options.map(o => o.voteCount), 1)
})

const statusLabel = computed(() => {
  if (!poll.value)
    return ''
  if (poll.value.isExpired)
    return t('poll.ended')
  return poll.value.allowMultiple ? t('poll.multipleChoice') : t('poll.singleChoice')
})

const deadlineLabel = computed(() => {
  if (!poll.value?.votingDeadline)
    return null
  const deadline = new Date(poll.value.votingDeadline)
  if (poll.value.isExpired)
    return null
  const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
  if (deadline.getFullYear() !== new Date().getFullYear()) {
    opts.year = 'numeric'
  }
  return t('poll.deadline', { time: new Intl.DateTimeFormat('zh-CN', opts).format(deadline) })
})

function toggleOption(optionId: string) {
  if (showResults.value || submitting.value || !poll.value)
    return

  if (poll.value.allowMultiple) {
    const idx = selectedOptionIds.value.indexOf(optionId)
    if (idx >= 0)
      selectedOptionIds.value.splice(idx, 1)
    else
      selectedOptionIds.value.push(optionId)
  }
  else {
    selectedOptionIds.value = [optionId]
  }
}

async function handleVote() {
  if (!auth.isLoggedIn.value) {
    auth.requireLogin()
    return
  }
  if (selectedOptionIds.value.length === 0 || submitting.value || !poll.value)
    return

  submitting.value = true
  errorMessage.value = ''
  try {
    await submitPollVote(runtimeConfig.public.gatewayApiBase, props.postId, selectedOptionIds.value)
    await loadPoll()
  }
  catch {
    errorMessage.value = t('poll.voteFailed')
  }
  finally {
    submitting.value = false
  }
}

function getBarWidth(voteCount: number) {
  if (maxVoteCount.value === 0)
    return 0
  return Math.round((voteCount / maxVoteCount.value) * 100)
}

onMounted(loadPoll)
</script>

<template>
  <div v-if="loading" class="py-4 text-center text-sm text-[var(--gj-muted)]">
    <i class="fa-solid fa-spinner fa-spin" />
  </div>

  <div v-else-if="poll" class="my-4 overflow-hidden rounded-[var(--gj-radius-md)] border border-[var(--gj-border)]">
    <!-- Header bar -->
    <div class="flex items-center justify-between border-b border-[var(--gj-divider)] bg-[var(--gj-elevated)] px-4 py-3">
      <span class="text-sm font-medium text-[var(--gj-text)]">{{ statusLabel }}</span>
      <span class="text-sm font-medium text-[var(--gj-text)]">{{ t('poll.totalVotes', { count: poll.totalVotes }) }}</span>
    </div>

    <!-- Options -->
    <div class="bg-[var(--gj-panel)] px-4 pb-4 pt-2">
      <!-- Results view -->
      <template v-if="showResults">
        <div v-for="option in poll.options" :key="option.id" class="py-3">
          <div class="mb-1.5 flex items-baseline justify-between gap-4">
            <span class="text-sm text-[var(--gj-text)]">
              {{ option.text }}
              <i v-if="poll.votedOptionIds.includes(option.id)" class="fa-solid fa-check ml-1 text-[10px] text-[var(--gj-primary)]" />
            </span>
          </div>
          <div class="flex items-center gap-3">
            <div class="h-2 flex-1 overflow-hidden rounded-full bg-[var(--gj-chip)]">
              <div
                class="h-full rounded-full transition-[width] duration-[600ms] ease-out"
                :class="poll.votedOptionIds.includes(option.id) ? 'bg-[var(--gj-primary)]' : 'bg-[var(--gj-muted)] opacity-30'"
                :style="{ width: `${getBarWidth(option.voteCount)}%` }"
              />
            </div>
            <span class="w-8 shrink-0 text-right text-sm tabular-nums text-[var(--gj-muted)]">{{ option.voteCount }}</span>
          </div>
        </div>
      </template>

      <!-- Voting view -->
      <template v-else>
        <button
          v-for="option in poll.options"
          :key="option.id"
          type="button"
          class="mb-2 flex w-full items-center gap-3 rounded-[var(--gj-radius-md)] border px-4 py-3 text-left transition-all duration-150"
          :class="selectedOptionIds.includes(option.id)
            ? 'border-[var(--gj-primary)] bg-[var(--gj-primary-lighter)] shadow-[0_0_0_1px_var(--gj-primary)]'
            : 'border-[var(--gj-border)] hover:border-[var(--gj-primary-light)] hover:bg-[var(--gj-primary-lighter)]'"
          @click="toggleOption(option.id)"
        >
          <div
            class="flex h-5 w-5 shrink-0 items-center justify-center border transition-colors"
            :class="[
              poll.allowMultiple ? 'rounded' : 'rounded-full',
              selectedOptionIds.includes(option.id)
                ? 'border-[var(--gj-primary)] bg-[var(--gj-primary)]'
                : 'border-[var(--gj-border)]',
            ]"
          >
            <i v-if="selectedOptionIds.includes(option.id)" class="fa-solid fa-check text-[9px] text-white" />
          </div>
          <span class="text-sm text-[var(--gj-text)]">{{ option.text }}</span>
        </button>
      </template>

      <!-- Deadline -->
      <p v-if="deadlineLabel" class="mt-1 text-xs text-[var(--gj-muted)]">
        {{ deadlineLabel }}
      </p>

      <!-- Error -->
      <p v-if="errorMessage" class="mt-2 text-xs text-[var(--gj-danger)]">
        {{ errorMessage }}
      </p>

      <!-- Vote button -->
      <div v-if="!showResults" class="mt-3 flex justify-end">
        <button
          type="button"
          class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-5 py-2 text-sm font-medium text-white transition-opacity disabled:opacity-50"
          :disabled="selectedOptionIds.length === 0 || submitting"
          @click="handleVote"
        >
          {{ submitting ? t('poll.voting') : t('poll.vote') }}
        </button>
      </div>
    </div>
  </div>
</template>
