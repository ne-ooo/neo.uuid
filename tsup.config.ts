import { defineConfig } from 'tsup'
import { fileURLToPath } from 'node:url'

const nodeCryptoPath = fileURLToPath(
  new URL('./src/utils/crypto.node.ts', import.meta.url)
)

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  platform: 'node',
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  treeshake: true,
  minify: false,
  target: 'es2022',
  esbuildOptions(options) {
    options.alias = {
      ...options.alias,
      '#runtime-crypto': nodeCryptoPath,
    }
  },
})
