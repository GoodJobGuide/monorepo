<script setup lang="ts">
import { useGjSeo } from '@goodjob/ui/composables/seo'
import { useAuthCenterStore } from '../stores/auth-center'

useGjSeo({
  title: 'GoodJob.Guide · 认证中心',
  description: '统一认证、账号设置、隐私与通知偏好管理中心。',
  canonicalUrl: 'https://auth.goodjob.guide',
  siteName: 'GoodJob.Guide · 认证中心',
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    'name': 'GoodJob.Guide 认证中心',
    'url': 'https://auth.goodjob.guide',
  },
})

if (import.meta.server) {
  // SSR 阶段 $fetch 无法自动携带浏览器 cookie，但 useCookie 可以
  // 直接读取请求头中的 cookie，避免调用 API 失败导致错误重定向到 /login
  const sid = useCookie('gj_sid')
  await navigateTo(sid.value ? '/settings' : '/login', { replace: true })
}
else {
  const auth = useAuthCenterStore()
  await auth.ensureLoaded()
  await navigateTo(auth.isLoggedIn ? '/settings' : '/login', { replace: true })
}
</script>

<template>
  <div />
</template>
