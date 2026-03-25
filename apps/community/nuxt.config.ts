export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  css: ['@fortawesome/fontawesome-free/css/all.min.css', '~/assets/css/tailwind.css', '~/assets/css/main.css'],
  devtools: {
    enabled: false,
  },
  modules: [
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt',
    'pinia-plugin-persistedstate/nuxt',
    '@nuxt/image',
    '@vite-pwa/nuxt',
  ],
  pinia: {
    storesDirs: ['app/stores/**'],
  },
  app: {
    head: {
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
      title: 'GoodJob.Guide · 职场社区',
      meta: [
        {
          content: '基于地区 × 行业 × 板块的信息架构重构的新一代职场社区。',
          name: 'description',
        },
      ],
    },
  },
  image: {
    format: ['webp', 'avif'],
    quality: 80,
  },
  routeRules: {
    // 静态资源长期缓存（Nuxt 构建产物带 hash）
    '/_nuxt/**': {
      headers: { 'cache-control': 'public, max-age=31536000, immutable' },
    },
    // 热门页面 SSR 缓存（30s stale-while-revalidate）
    '/': {
      swr: 30,
    },
    '/search': {
      swr: 30,
    },
    // 公司和地区详情页 SSR 缓存
    '/bc/**': {
      swr: 60,
    },
    '/r/**': {
      swr: 60,
    },
  },
  runtimeConfig: {
    public: {
      anonymousFrontendSalt: 'goodjob-community-front-salt-v1',
      authCenterBase: '',
      gatewayApiBase: '',
      policyCenterBase: '',
      siteName: 'GoodJob.Guide · 职场社区',
    },
  },

  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'GoodJob.Guide · 职场社区',
      short_name: 'GoodJob',
      description: '基于地区 × 行业 × 板块的信息架构重构的新一代职场社区。',
      theme_color: '#089A4B',
      background_color: '#ffffff',
      display: 'standalone',
      start_url: '/',
      scope: '/',
      icons: [
        {
          src: '/pwa-192x192.png',
          sizes: '192x192',
          type: 'image/png',
        },
        {
          src: '/pwa-512x512.png',
          sizes: '512x512',
          type: 'image/png',
        },
        {
          src: '/pwa-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    },
    workbox: {
      // SSR 应用不能用 navigateFallback（SPA 模式），否则所有导航请求都返回缓存首页
      // 离线访问通过下方 runtimeCaching 的 NetworkFirst 规则实现
      navigateFallback: undefined,
      globPatterns: ['**/*.{js,css,png,svg,ico,woff2}'],
      runtimeCaching: [
        {
          // SSR 页面缓存：仅匹配无扩展名的页面路径，排除 _nuxt/静态资源/API/媒体文件
          urlPattern: /^https?:\/\/[^/]+\/(?!_nuxt\/|.*\/api\/)[^.]*$/i,
          handler: 'NetworkFirst',
          options: {
            cacheName: 'pages-cache',
            expiration: {
              maxEntries: 100,
              maxAgeSeconds: 60 * 60 * 24,
            },
            networkTimeoutSeconds: 3,
          },
        },
      ],
    },
    client: {
      installPrompt: true,
    },
    devOptions: {
      enabled: false,
    },
  },

  vue: {
    compilerOptions: {
      isCustomElement: (tag: string) => tag === 'gj-chat',
    },
  },

  vite: {
    server: {
      hmr: { port: 24681 },
      watch: {
        ignored: ['**/node_modules/**', '**/.output/**', '**/.nuxt/**', '**/dist/**', '**/services/**', '**/QA/**', '**/.git/**', '**/.turbo/**'],
      },
    },
  },
})
