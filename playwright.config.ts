import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'e2e',
  workers: 2,
  use: {
    channel: 'chrome',
    baseURL: 'http://127.0.0.1:5173',
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
  },
  webServer: { command: 'pnpm dev --host 127.0.0.1 --strictPort', url: 'http://127.0.0.1:5173' },
})
