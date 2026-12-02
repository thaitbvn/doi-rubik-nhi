import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/**/*.stress.test.ts'],
    testTimeout: 600_000,
  },
})
