<script setup lang="ts">
const props = defineProps<{
  error: { statusCode?: number, message?: string }
}>()

const { t } = useCommunityI18n()

const isServerError = computed(() => {
  const code = props.error?.statusCode
  return !code || (code !== 403 && code !== 404)
})

const errorIcon = computed(() => {
  const code = props.error?.statusCode
  if (code === 403)
    return 'fa-solid fa-lock'
  if (code === 404)
    return 'fa-regular fa-face-sad-tear'
  return 'fa-solid fa-triangle-exclamation'
})

const errorIconSize = computed(() => {
  if (props.error?.statusCode === 404)
    return 'text-[56px]'
  return 'text-[48px]'
})

const errorIconOpacity = computed(() => {
  if (isServerError.value)
    return 'opacity-50'
  return 'opacity-35'
})

const errorTitle = computed(() => {
  const code = props.error?.statusCode
  if (code === 403)
    return t('error.forbidden')
  if (code === 404)
    return t('error.notFound')
  return t('error.serverError')
})

const errorDescription = computed(() => {
  const code = props.error?.statusCode
  if (code === 403)
    return t('error.forbiddenDesc')
  if (code === 404)
    return t('error.notFoundDesc')
  return t('error.serverErrorDesc')
})
</script>

<template>
  <div class="flex min-h-[100dvh] flex-col items-center justify-center bg-[var(--gj-bg)] px-4 text-center">
    <span class="gj-brand-en mb-7 text-xl">GoodJob.Guide</span>
    <i
      :class="[errorIcon, errorIconSize, errorIconOpacity]"
      class="mb-5"
      :style="{ color: isServerError ? 'var(--gj-warning)' : 'var(--gj-muted)' }"
    />
    <h1 class="mb-2 text-[17px] font-bold text-[var(--gj-text)]">
      {{ errorTitle }}
    </h1>
    <p class="mb-6 max-w-sm text-[13px] leading-relaxed text-[var(--gj-muted)]">
      {{ errorDescription }}
    </p>
    <div class="flex gap-2.5">
      <NuxtLink
        to="/"
        class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[var(--gj-primary-dark)]"
      >
        {{ t('error.backHome') }}
      </NuxtLink>
      <NuxtLink
        to="/circles"
        class="rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-4 py-2 text-[13px] text-[var(--gj-text)] transition-colors hover:bg-[var(--gj-hover)]"
      >
        {{ t('error.browseBoards') }}
      </NuxtLink>
    </div>
  </div>
</template>
