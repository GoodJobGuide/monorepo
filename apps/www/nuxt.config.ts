export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  future: { compatibilityVersion: 4 },
  ssr: true,
  nitro: { preset: 'static' },

  css: [
    '@goodjob/ui/styles/community-theme.css',
    './app/assets/css/brand.css',
  ],

  app: {
    head: {
      htmlAttrs: { 'lang': 'zh', 'data-theme': 'dark', 'class': '' },
      title: 'GoodJob.Guide · 职业判断社区',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'GoodJob.Guide 是一个面向现代职场人的职业判断社区，关注地区、行业、公司与真实经历。' },
        { name: 'theme-color', content: '#060d0a' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' },
      ],
    },
  },

  runtimeConfig: {
    public: {
      communityBase: '',
      policyBase: '',
    },
  },

  vite: {
    server: {
      hmr: { port: 24683 },
      watch: {
        ignored: ['**/services/**', '**/.output/**', '**/.nuxt/**', '**/dist/**', '**/node_modules/**', '**/QA/**'],
      },
    },
  },
})
