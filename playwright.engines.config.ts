import { defineConfig } from '@playwright/test'
import preview from './playwright.dist.config'

// Optional checks for the same production build. Each project uses its own browser binaries.
export default defineConfig({
  ...preview,
  use: { baseURL: preview.use?.baseURL },
  projects: [
    { name: 'webkit', use: { browserName: 'webkit' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
  ],
})
