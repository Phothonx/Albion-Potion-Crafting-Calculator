import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [svelte()],
  base: './',
  test: { include: ['src/**/*.test.ts'] }, // .direnv holds a copy of the sources
})
