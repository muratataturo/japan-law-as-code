import { defineConfig } from '@playwright/test'

const live = process.env.APP_URL
const browserName = process.env.E2E_BROWSER ?? 'chromium'
if (browserName !== 'chromium' && browserName !== 'firefox' && browserName !== 'webkit') {
  throw new Error('E2E_BROWSER must be chromium, firefox or webkit')
}
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 8_000 },
  reporter: 'list',
  workers: 2,
  use: {
    baseURL: live || 'http://127.0.0.1:4173/',
    browserName,
    channel: browserName === 'chromium' && process.platform === 'darwin' ? 'chrome' : undefined,
    locale: 'ja-JP',
    timezoneId: 'Asia/Tokyo',
    viewport: { width: 1340, height: 900 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: live
    ? undefined
    : {
        command: 'npm run preview -- --port 4173 --strictPort',
        url: 'http://127.0.0.1:4173/',
        reuseExistingServer: !process.env.CI,
        timeout: 30000,
      },
})
