import { mkdir, mkdtemp } from 'node:fs/promises'
import { chromium, expect, firefox, webkit, type Page, type Browser } from '@playwright/test'

export const base = process.argv.includes('--online')
  ? 'https://muratataturo.github.io/japan-law-as-code/'
  : 'http://127.0.0.1:4173/'

export type Run = {
  page: Page
  base: string
  commit: string
  folder: string
  browserName: string
  browser: string
  checkSite: () => Promise<void>
}
export const browserName = process.env.E2E_BROWSER ?? 'chromium'
export async function launchConsult() {
  if (browserName !== 'chromium' && browserName !== 'firefox' && browserName !== 'webkit') {
    throw new Error('E2E_BROWSER must be chromium, firefox or webkit')
  }
  return { chromium, firefox, webkit }[browserName].launch({
    channel: browserName === 'chromium' && process.platform === 'darwin' ? 'chrome' : undefined,
  })
}
// An isolated context per batch. A worker may own a browser for several
// batches, while the individual replay and gallery commands launch their own.
export async function browseConsult<T>(
  label: string | null,
  action: (run: Run) => Promise<T>,
  worker?: Browser,
) {
  const browser = worker ?? (await launchConsult())
  let page: Page | undefined
  try {
    page = await browser.newPage({
      locale: 'ja-JP',
      timezoneId: 'Asia/Tokyo',
      reducedMotion: 'reduce',
      viewport: { width: 1440, height: 960 },
      deviceScaleFactor: 1,
    })
    return await visit(page, browser.version(), label, action)
  } finally {
    if (worker) await page?.close()
    else await browser.close()
  }
}
async function visit<T>(page: Page, browser: string, label: string | null, action: (run: Run) => Promise<T>) {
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
  const folder = label === null ? '' : await mkdtemp('.local/' + label + '-' + commit.slice(0, 7) + '-')
  const checkSite = async () => {
    expect(await readCommit()).toBe(commit)
    expect(errors).toEqual([])
    await verifyFooter(page, commit)
  }
  return action({ page, base, commit, folder, browserName, browser, checkSite })
}
export async function verifyFooter(page: Page, commit: string) {
  await expect(page.locator('.footer-meta a')).toHaveAttribute(
    'href',
    'https://github.com/muratataturo/japan-law-as-code/tree/' + commit,
  )
}
