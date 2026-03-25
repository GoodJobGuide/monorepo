<script setup lang="ts">
const runtimeConfig = useRuntimeConfig()
const communityBase = computed(() => (runtimeConfig.public.communityBase as string) || '#')

function redirectToPost() {
  if (!import.meta.client)
    return
  // eslint-disable-next-line e18e/prefer-static-regex
  const postId = location.pathname.match(/\/([^/]+)\/?$/)?.[1]

  location.replace(`${communityBase.value}/p/${postId}`)
}

redirectToPost()
</script>

<template>
  <div />
</template>
