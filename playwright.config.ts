import { defineConfig, devices } from '@playwright/test'

const staticOnly = process.env.PLAYWRIGHT_STATIC === '1'
const built = staticOnly || process.env.PLAYWRIGHT_BUILD === '1'
const buildPort = '4176'
const baseURL = process.env.PLAYWRIGHT_BASE_URL || `http://127.0.0.1:${built ? buildPort : '5173'}`
const command = staticOnly ? 'node scripts/serve-static-preview.mjs' : built ? 'npm start' : 'npm run dev'

export default defineConfig({
  testDir: './tests',
  timeout: 35_000,
  expect: { timeout: 8000 },
  reporter: 'list',
  workers: 2,
  use: { ...devices['Desktop Chrome'], baseURL, trace: 'retain-on-failure' },
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command,
        env: built ? { PORT: buildPort } : {},
        url: `${baseURL}${staticOnly ? '/' : '/api/status'}`,
        reuseExistingServer: !process.env.CI,
        timeout: 35_000,
      },
})
