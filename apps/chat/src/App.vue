<script setup lang="ts">
import { computed, provide, ref } from 'vue'
import ChatRoom from './components/ChatRoom.vue'

// Props for Web Component mode (attributes)
const props = withDefaults(defineProps<{
  circleSlug?: string
  gatewayUrl?: string
  chatUrl?: string
  theme?: string
  locale?: string
}>(), {
  circleSlug: '',
  gatewayUrl: '',
  chatUrl: '',
  theme: 'light',
  locale: 'zh-CN',
})

// In SPA mode, read from URL params or defaults
const circleSlug = computed(() => {
  if (props.circleSlug)
    return props.circleSlug
  const params = new URLSearchParams(window.location.search)
  return params.get('circle') ?? ''
})

const gatewayUrl = computed(() => {
  if (props.gatewayUrl)
    return props.gatewayUrl
  return window.location.origin
})

const chatUrl = computed(() => {
  if (props.chatUrl)
    return props.chatUrl
  // Default: same host, chat namespace
  return window.location.origin
})

const currentTheme = ref(props.theme)
const currentLocale = ref(props.locale)

provide('circleSlug', circleSlug)
provide('gatewayUrl', gatewayUrl)
provide('chatUrl', chatUrl)
provide('theme', currentTheme)
provide('locale', currentLocale)
</script>

<template>
  <div class="gj-chat-app" :data-theme="currentTheme">
    <div v-if="!circleSlug" class="empty-state">
      请指定圈子
    </div>
    <ChatRoom v-else class="h-full" />
  </div>
</template>

<style>
.gj-chat-app {
  width: 100%;
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: var(--gj-bg, #f4f9f6);
  color: var(--gj-text, #1d2d2a);
}
</style>
