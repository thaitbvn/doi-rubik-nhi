import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/**/*.stress.test.ts'],
    exclude: ['.worktrees/**', 'node_modules/**'],
    testTimeout: 600_000,
  },
})
