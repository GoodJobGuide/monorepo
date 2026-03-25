import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['packages/*/src/**/*.test.ts', 'services/*/src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['packages/*/src/**', 'services/*/src/**'],
      exclude: ['**/node_modules/**', '**/*.test.ts', '**/schema/**'],
    },
    testTimeout: 10000,
  },
})
