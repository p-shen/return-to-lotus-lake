import { defineConfig } from '@playwright/test'
import common from './playwright.config'

export default defineConfig({
  ...common,
  webServer: {
    command: 'pnpm exec vite preview --host 127.0.0.1 --port 5173 --strictPort',
    url: 'http://127.0.0.1:5173',
  },
})
