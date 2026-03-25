export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  ssr: true,
  nitro: {
    preset: 'static',
  },
  css: [
    '@goodjob/ui/styles/community-theme.css',
    '@fortawesome/fontawesome-free/css/all.min.css',
    './app/assets/css/tailwind.css',
    './app/assets/css/main.css',
  ],
  devtools: {
    enabled: false,
  },
  modules: [
    '@nuxtjs/tailwindcss',
  ],
  app: {
    head: {
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' },
      ],
      title: 'GoodJob.Guide 政策与条款',
      meta: [
        {
          content: '隐私政策、社区规则、举报申诉、版权与执法协助统一入口。',
          name: 'description',
        },
      ],
    },
  },
  runtimeConfig: {
    public: {
      communityBase: '',
      siteName: 'GoodJob.Guide 政策与条款',
    },
  },

  vite: {
    server: {
      hmr: { port: 24682 },
      watch: {
        ignored: ['**/services/**', '**/.output/**', '**/.nuxt/**', '**/dist/**', '**/node_modules/**', '**/QA/**'],
      },
    },
  },
})
