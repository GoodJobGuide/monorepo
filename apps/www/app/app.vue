<script setup lang="ts">
const { initTheme } = useTheme()
const { initLocale } = useLocale()

onMounted(() => {
  initTheme()
  initLocale()
})
</script>

<template>
  <NuxtPage />
</template>
