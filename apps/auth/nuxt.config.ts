export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  css: [
    '@fortawesome/fontawesome-free/css/all.min.css',
    '@goodjob/ui/styles/community-theme.css',
    './app/assets/css/tailwind.css',
    './app/assets/css/main.css',
  ],
  devtools: {
    enabled: false,
  },
  modules: [
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt',
    'pinia-plugin-persistedstate/nuxt',
  ],
  tailwindcss: {
    config: {
      content: ['../../packages/ui/src/**/*.vue'],
    },
  },
  pinia: {
    storesDirs: ['app/stores/**'],
  },
  app: {
    head: {
      title: 'GoodJob.Guide · 认证中心',
      meta: [
        {
          content: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no',
          name: 'viewport',
        },
        {
          content: '统一认证、账号设置、隐私与通知偏好管理中心。',
          name: 'description',
        },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' },
      ],
    },
  },
  runtimeConfig: {
    public: {
      anonymousFrontendSalt: 'goodjob-community-front-salt-v1',
      communityBase: '',
      gatewayApiBase: '',
      policyBase: '',
      siteName: 'GoodJob.Guide · 认证中心',
    },
  },

  vite: {
    server: {
      hmr: { port: 24680 },
      watch: {
        ignored: ['**/node_modules/**', '**/.output/**', '**/.nuxt/**', '**/dist/**', '**/services/**', '**/QA/**', '**/.git/**', '**/.turbo/**'],
      },
    },
  },
})
