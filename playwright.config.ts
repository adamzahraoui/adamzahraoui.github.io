import { defineConfig, devices } from '@playwright/test'

const baseURL=process.env.PLAYWRIGHT_BASE_URL||'http://127.0.0.1:5173'

export default defineConfig({
  testDir:'./tests',
  timeout:35_000,
  expect:{timeout:8000},
  reporter:'list',
  workers:2,
  use:{ ...devices['Desktop Chrome'], baseURL, trace:'retain-on-failure' },
  webServer:process.env.PLAYWRIGHT_BASE_URL?undefined:{command:'npm run dev',url:'http://127.0.0.1:5173/api/status',reuseExistingServer:!process.env.CI,timeout:35_000},
})
