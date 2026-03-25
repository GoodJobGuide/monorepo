import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import UnoCSS from 'unocss/vite'
import { defineConfig } from 'vite'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const proxyTarget = process.env.VITE_PROXY_TARGET ?? 'http://127.0.0.1:14000'

export default defineConfig(({ mode }) => {
  const isCE = mode === 'ce'

  return {
    plugins: [
      vue({
        template: {
          compilerOptions: isCE
            ? { isCustomElement: (tag: string) => tag === 'gj-chat' }
            : {},
        },
      }),
      UnoCSS(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(dirname, './src'),
      },
    },
    server: {
      port: 13600,
      proxy: {
        '/chat': { target: proxyTarget, changeOrigin: true },
        '/oss': { target: proxyTarget, changeOrigin: true },
      },
    },
    define: isCE
      ? { 'process.env.NODE_ENV': JSON.stringify('production') }
      : {},
    build: isCE
      ? {
          lib: {
            entry: path.resolve(dirname, 'src/ce.ts'),
            formats: ['es'] as const,
            fileName: 'gj-chat',
          },
          cssCodeSplit: false,
          rollupOptions: {
            output: { inlineDynamicImports: true },
          },
        }
      : {
          outDir: 'dist/app',
        },
  }
})
