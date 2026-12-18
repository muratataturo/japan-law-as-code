import { mkdir, mkdtemp } from 'node:fs/promises'
import { chromium, expect, firefox, webkit, type Page } from '@playwright/test'

const base = process.argv.includes('--online')
  ? 'https://muratataturo.github.io/japan-law-as-code/'
  : 'http://127.0.0.1:4173/'

type Run = {
  page: Page
  base: string
  commit: string
  folder: string
  browserName: string
  browser: string
  checkSite: () => Promise<void>
}
export async function browseConsult(label: string, action: (run: Run) => Promise<void>) {
  const browserName = process.env.E2E_BROWSER ?? 'chromium'
  if (browserName !== 'chromium' && browserName !== 'firefox' && browserName !== 'webkit') {
    throw new Error('E2E_BROWSER must be chromium, firefox or webkit')
  }
  const browser = await { chromium, firefox, webkit }[browserName].launch({
    channel: browserName === 'chromium' && process.platform === 'darwin' ? 'chrome' : undefined,
  })
  try {
    const page = await browser.newPage({
      locale: 'ja-JP',
      timezoneId: 'Asia/Tokyo',
      reducedMotion: 'reduce',
      viewport: { width: 1440, height: 960 },
      deviceScaleFactor: 1,
    })
    page.setDefaultTimeout(24_000)
    page.setDefaultNavigationTimeout(90_000)
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    async function readCommit(): Promise<string> {
      const response = await page.request.get(base + 'data/version.json', {
        headers: { 'cache-control': 'no-cache' },
      })
      expect(response.ok()).toBe(true)
      const { format, commit } = await response.json()
      expect(format).toBe('jp-law-site/v1')
      expect(commit).toMatch(/^[0-9a-f]{40}$/)
      return commit
    }
    const commit = await readCommit()
    await mkdir('.local', { recursive: true })
    const folder = await mkdtemp('.local/' + label + '-' + commit.slice(0, 7) + '-')
    const checkSite = async () => {
      expect(await readCommit()).toBe(commit)
      expect(errors).toEqual([])
      await verifyFooter(page, commit)
    }
    await action({ page, base, commit, folder, browserName, browser: browser.version(), checkSite })
  } finally {
    await browser.close()
  }
}
export async function verifyFooter(page: Page, commit: string) {
  await expect(page.locator('.footer-meta a')).toHaveAttribute(
    'href',
    'https://github.com/muratataturo/japan-law-as-code/tree/' + commit,
  )
}
