import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium, expect } from '@playwright/test'

const base = process.argv.includes('--online')
  ? 'https://muratataturo.github.io/japan-law-as-code/'
  : 'http://127.0.0.1:4173/'
const desktop = { width: 1440, height: 960 }
const phone = { width: 390, height: 844 }
const widths = [
  320, 359, 360, 375, 390, 412, 430, 600, 760, 761, 768, 820, 900, 980, 981, 1024, 1179, 1180, 1280, 1440,
  1920,
]
const extended = process.argv.includes('--layout')
const browser = await chromium.launch({ channel: process.platform === 'darwin' ? 'chrome' : undefined })

try {
  const page = await browser.newPage({
    locale: 'ja-JP',
    timezoneId: 'Asia/Tokyo',
    reducedMotion: 'reduce',
    viewport: desktop,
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
  const folder = await mkdtemp('.local/consult-' + commit.slice(0, 7) + '-')
  const images: { file: string; route: string; width: number; height: number; sha256: string }[] = []
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  async function nextQuestion(text: string) {
    await button('新しい相談').click()
    const box = page.locator('#consult-input')
    await box.fill(text)
    await box.press('Enter')
    await page.locator('.ask-body h2').waitFor()
  }
  async function capture(file: string) {
    await expect(page.locator('.footer-meta a')).toHaveAttribute(
      'href',
      'https://github.com/muratataturo/japan-law-as-code/tree/' + commit,
    )
    await page.mouse.move(2, 2)
    await page.evaluate(async () => {
      await document.fonts.ready
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
    })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const bytes = await page.screenshot({ path: join(folder, file), animations: 'disabled', caret: 'hide' })
    images.push({
      file,
      route: new URL(page.url()).hash,
      width: bytes.readUInt32BE(16),
      height: bytes.readUInt32BE(20),
      sha256: createHash('sha256').update(bytes).digest('hex'),
    })
  }

  async function walkthrough(record: (name: string) => Promise<void>, gallery: boolean) {
    await page.locator('.ask-home h1').waitFor()
    await record('consult')
    if (gallery) await page.setViewportSize(phone)
    await page.getByRole('button', { name: /実働8時間1分/ }).click()
    await page.locator('#consult-reply').waitFor()
    await expect(page.locator('[data-fact="rest"]')).toHaveAttribute('aria-current', 'step')
    await record('consult-reply')
    await page.locator('.ask-options').getByRole('button', { name: '45分', exact: true }).click()
    const scope = button('通常の労働者・休憩の特例なし')
    await scope.waitFor()
    if (!gallery) await record('consult-scope')
    await scope.click()
    await button('この条件で判定する').waitFor()
    await record('consult-review')
    await button('この条件で判定する').click()
    await expect(page.locator('.ask-result h2')).toContainText('15分不足')
    await record('consult-result')
    await nextQuestion('勤続6か月、週3日・週20時間です。有給は何日もらえる？')
    await expect(page.locator('.ask-read button')).toHaveCount(4)
    await record('consult-leave')
    await nextQuestion('東京でバイトしていて、時給は1,200円です。大丈夫？')
    await page.locator('#consult-reply').fill('令和八年九月二十二日')
    await expect(page.locator('#ask-unit')).toContainText('2026-09-22')
    await record('consult-wage')
    if (gallery) return
    await nextQuestion('贈与税の計算。一般贈与財産は三百万円、特例贈与財産は二百万円。')
    await expect(page.locator('.ask-read button')).toHaveCount(2)
    await record('consult-gift')
    await nextQuestion('相続分と相続税を知りたい')
    await expect(page.locator('.ask-body h2')).toContainText('どのテーマ')
    await record('consult-topics')
    await nextQuestion('明日の天気はどうなりそうですか？')
    await expect(page.locator('.ask-body h2')).toContainText('特定できません')
    await record('consult-outside')
    await button('新しい相談').click()
  }

  await page.goto(base + '#ask')
  await walkthrough((name) => capture(name + '.png'), true)
  await page.goto(base + '#case/income-nta')
  await expect(page.locator('#fact-taxable')).toHaveValue('7000000')
  await page.locator('[data-picks="taxable"]').waitFor()
  await page.locator('.input-card').evaluate((el) => {
    window.scrollTo(0, window.scrollY + el.getBoundingClientRect().top - 12)
  })
  await capture('consult-options.png')
  await page.goto(base + '#case/break-overtime')
  await expect(page.locator('#fact-work')).toHaveValue('481')
  await expect(page.locator('.headline h3')).toContainText('15分不足')
  await page.evaluate(() => window.scrollTo(0, 0))
  await capture('mobile.png')
  await page.setViewportSize(desktop)
  await page.evaluate(() => window.scrollTo(0, 0))
  await capture('workspace.png')

  let layout: { widths: number[]; views: string[]; checked: number; flagged: number } | undefined
  if (extended) {
    await page.goto(base + '#ask')
    await page.reload()
    async function measure(view: string) {
      return page.evaluate(async (view) => {
        await document.fonts.ready
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
        const overflow: string[] = []
        const obscured: string[] = []
        const menu = document.querySelector('.rail')!.getBoundingClientRect()
        const controls = [
          'main h1',
          'main h2',
          'main a',
          'main button',
          'nav a',
          '.ask-samples strong',
          '.ask-read .read-content',
          '.ask-list-key',
          '.ask-quote',
          '.ask-reply-row',
          '.ask-options button span',
        ]
        for (const el of document.querySelectorAll<HTMLElement>(controls.join(','))) {
          if (!el.clientWidth) continue
          const box = el.getBoundingClientRect()
          const label = (el.innerText || el.className || el.nodeName).slice(0, 50)
          // Browser rounding can leave a 1px discrepancy at fractional coordinates.
          if (el.scrollWidth > el.clientWidth + 2 || box.x < -2 || box.right > innerWidth + 2)
            overflow.push(label)
          if (
            innerWidth <= 760 &&
            el.matches('.ask-body h2,.ask-reply-row,.ask-submit-block button') &&
            (box.y < -1 || box.bottom > menu.top + 1)
          )
            obscured.push(label)
        }
        return {
          view,
          width: innerWidth,
          height: innerHeight,
          pageOverflow: document.documentElement.scrollWidth - innerWidth,
          overflow,
          obscured,
        }
      }, view)
    }
    const rows: Awaited<ReturnType<typeof measure>>[] = []
    for (const width of widths) {
      await page.setViewportSize({
        width,
        height: width < 370 ? 718 : width < 430 ? 812 : width < 800 ? 915 : 950,
      })
      await walkthrough(async (view) => {
        rows.push(await measure(view))
      }, false)
    }
    const flagged = rows.filter((row) => row.pageOverflow > 0 || row.overflow.length || row.obscured.length)
    await writeFile(join(folder, 'layout.json'), JSON.stringify({ base, commit, rows }, null, 2) + '\n')
    console.log(rows.length, 'views,', flagged.length, 'flagged in', folder)
    layout = {
      widths,
      views: [...new Set(rows.map((r) => r.view))],
      checked: rows.length,
      flagged: flagged.length,
    }
    expect(layout.views).toHaveLength(10)
    expect(rows).toHaveLength(widths.length * 10)
    expect(flagged).toEqual([])
  }
  expect(await readCommit()).toBe(commit)
  expect(errors).toEqual([])
  const manifest = {
    base,
    commit,
    browser: browser.version(),
    capturedAt: new Date().toISOString(),
    images,
    layout,
  }
  await writeFile(join(folder, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n')
  console.log(images.length + ' images and manifest.json in ' + folder)
} finally {
  await browser.close()
}
