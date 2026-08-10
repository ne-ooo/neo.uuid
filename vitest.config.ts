import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

const nodeCryptoPath = fileURLToPath(
  new URL('./src/utils/crypto.node.ts', import.meta.url)
)

export default defineConfig({
  resolve: {
    alias: {
      '#runtime-crypto': nodeCryptoPath,
    },
  },
  test: {
    globals: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.ts'],
      exclude: ['**/node_modules/**', '**/dist/**', '**/test/**'],
      thresholds: {
        branches: 90,
        functions: 90,
        lines: 90,
        statements: 90,
      },
    },
  },
})
