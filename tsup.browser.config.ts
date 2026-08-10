import { defineConfig } from 'tsup'

export default defineConfig({
  entry: { 'index.browser': 'src/index.ts' },
  format: ['esm'],
  platform: 'browser',
  dts: false,
  splitting: false,
  sourcemap: true,
  clean: false,
  treeshake: true,
  minify: false,
  target: 'es2022',
})
