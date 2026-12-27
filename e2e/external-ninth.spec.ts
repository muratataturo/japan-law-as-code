import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { checkA11y } from './support.ts'
import extra from '../checks/external/ninth-reserve-report.json' with { type: 'json' }
import first from '../checks/external/ninth-first-report.json' with { type: 'json' }
import type { Comparison9 } from '../checks/external/ninth-grade.ts'
import type { Book9 } from '../web/external/ninth-data.ts'

const root = './#results/unknown/ninth'
const title = '.n9-value'
async function fits(page: Page) {
  await expect(page.locator('.n9-list')).toBeVisible()
  expect(
    await page.evaluate(() => {
      const els = document.querySelectorAll<HTMLElement>(
        '.n9-round,.n9-round nav a,.n9-review-links,.n9-postnote,.n9-panel,.n9-label,.n9-tools,.n9-list a,.n9-bars button,.n9-nav a,.n9-head,.n9-fields,.n9-end,.n9-source,.n9-entry,.n9-dialog,.n9-evidence,.n9-duo,.n9-method,.n9-link,dialog[open]',
      )
      const over = Array.from(els)
        .filter((e) => e.scrollWidth > e.clientWidth + 2)
        .map((e) => e.className || e.tagName)
      if (document.documentElement.scrollWidth > innerWidth) over.push('window')
      return over
    }),
  ).toEqual([])
}
async function download(page: Page, selector: string) {
  const [file] = await Promise.all([page.waitForEvent('download'), page.locator(selector).click()])
  expect(file.suggestedFilename()).toMatch(/^ask-[a-z0-9-]+\.json$/)
  expect(file.suggestedFilename()).not.toMatch(/\.json\.json$/)
  const raw = await readFile(await file.path(), 'utf8')
  expect(raw).not.toContain('"question":')
  return JSON.parse(raw) as {
    items: Comparison9[]
    catalog: { reference: Book9; candidate: Book9 }
    pins: { completeObservations: string }
    method: string
    afterReview?: Record<string, string>
  }
}

test('第9回。相談画面から複合と単独の成績を開き、対応外の判定開始に絞って記録を保存する', async ({
  page,
}) => {
  test.setTimeout(110000)
  await page.goto('./#ask')
  await page.getByRole('link', { name: '初見の質問での評価' }).click()
  await expect(page.getByLabel('検査を切り替える')).toHaveValue('/ninth-confirm')
  await page.getByRole('link', { name: '初回 210問' }).click()
  await expect(page.getByLabel('検査を切り替える')).toHaveValue('/ninth')
  await expect(page.locator(title)).toContainText('36.7%')
  await expect(page.locator('.n9-bars strong')).toHaveText(['23 / 43', '10 / 47', '12 / 39', '70 / 81'])
  await page.locator('.n9-method summary').click()
  await expect(page.locator('.n9-method')).toContainText('33 / 68')
  await expect(page.locator('.n9-method')).toContainText('2 / 11')
  await expect(page.locator('.n9-method')).toContainText(first.candidate.slice(0, 7))
  await checkA11y(page)
  for (const width of [320, 375, 530, 704, 768, 920, 1060, 1160, 1350]) {
    await page.setViewportSize({ width, height: 860 })
    await fits(page)
  }
  await page.getByRole('button', { name: /対応外で判定を開始/ }).click()
  await expect(page.locator('.n9-list li')).toHaveCount(9)
  const data = await download(page, '.n9-export')
  expect(data.items).toHaveLength(9)
  expect(data.pins.completeObservations).toBe(first.sha256)
  expect(data.items.every((x) => x.grades.candidate.status === 'outside' && x.grades.candidate.started)).toBe(
    true,
  )
  expect(data.catalog.candidate.rules.marriage.source.url).toMatch(/^https:\/\/laws\.e-gov\.go\.jp\//)
  await page.getByLabel('資料で絞り込む').selectOption('shimo')
  await expect(page.locator('.n9-head')).toContainText('18 / 210')
  await page.getByRole('button', { name: '記録を見る' }).click()
  await expect(page.locator('.n9-records')).toBeFocused()
  await page.getByLabel('要旨・制度・出典を検索').fill('下野 存在しない要旨')
  await expect(page.locator('.n9-empty')).toBeVisible()
  await expect(page.locator('.n9-export')).toBeDisabled()
  await page.getByRole('button', { name: '条件を解除' }).click()
  await expect(page.locator('.n9-head')).toContainText('210 / 210')
  await page.locator('.n9-navpages').getByRole('button', { name: '次へ' }).click()
  await expect(page.locator('.n9-navpages')).toContainText('2 / 18')
})
test('表示した根拠と期待値を分けて確認。案内・比較版・入力・資料・条文をたどり、フィルタに戻る', async ({
  page,
}) => {
  test.setTimeout(100000)
  await page.goto(root + '/consumer')
  await page.getByLabel('要旨・制度・出典を検索').fill('三重 貴金属')
  const link = page.locator('.n9-list a[href$="/mie-19"]')
  await expect(link).toContainText('取り違え')
  await link.click()
  const d = page.getByRole('dialog')
  await expect(d).toContainText('訪問購入')
  await expect(d).toContainText('婚姻適齢')
  await expect(d.locator('.n9-gap')).toContainText('回収')
  await d.locator('.n9-evidence summary').last().click()
  await expect(d.locator('details[open] a[href^="#laws/text/"]').first()).toBeVisible()
  await expect(d.locator('details[open] a[href^="https://"]').first()).toBeVisible()
  await d.locator('.n9-hash summary').click()
  await expect(d.locator('.n9-hash code')).toContainText(/[0-9a-f]{64}/)
  await checkA11y(page)
  for (const width of [320, 390, 580, 704, 1200]) {
    await page.setViewportSize({ width, height: 816 })
    await fits(page)
  }
  await d.getByRole('button', { name: /比較版/ }).click()
  await expect(d.locator('.n9-rule-label a')).toHaveAttribute('href', new RegExp(first.reference + '$'))
  const saved = await download(page, '.n9-end button.button')
  expect(saved.items.map((x) => x.id)).toEqual(['mie-19'])
  expect(saved.catalog.candidate.guides['purchase-visit'].refs.length).toBeGreaterThan(0)
  expect(saved.items[0].candidate[0].rules).toEqual(['marriage'])
  await page.keyboard.press('Escape')
  await expect(d).toHaveCount(0)
  await expect(page).toHaveURL(/ninth\/consumer$/)
  await expect(page.getByLabel('要旨・制度・出典を検索')).toHaveValue('三重 貴金属')
  await page.goto(root + '/road/ygarage-6')
  await expect(d).toContainText('入力に差')
  await expect(d.locator('[data-wrong=true]')).toContainText('本拠も車庫も変えず')
  await expect(d.locator('[data-wrong=true]')).toContainText('空欄')
  await d.getByRole('button', { name: '閉じる' }).click()
  await expect(page).toHaveURL(/ninth\/road$/)
  await page.goto(root + '/work/ygarage-6')
  await expect(page.getByRole('alert')).toContainText('この分野に指定の記録がありません')
})
test('初回の複合。2件の対応を辿り、単独との差と片方のみ選べた組を区別する', async ({ page }) => {
  test.setTimeout(90000)
  await page.goto(root + '/pairs')
  await expect(page.locator('.n9-bars strong')).toHaveText(['45 / 45', '17 / 45', '6 / 45', '0 / 45'])
  const set = await download(page, '.n9-export')
  expect(set.items).toHaveLength(45)
  expect(new Set(set.items.flatMap((x) => x.targets.map((t) => t.id))).size).toBe(90)
  await page.locator('.n9-bars button').nth(1).click()
  await expect(page.locator('.n9-head')).toContainText('17 / 45')
  await page.locator('.n9-list a').first().click()
  await expect(page.locator('.n9-dialog .n9-entry')).toHaveCount(2)
  await expect(page.locator('.n9-rule-label')).toContainText('単独時からの入力変更なし')
  await expect(page.locator('.n9-entry .n9-source a')).toHaveCount(2)
  for (const width of [320, 375, 642, 867, 1260]) {
    await page.setViewportSize({ width, height: 828 })
    await fits(page)
  }
})

const confirmRoot = root + '-confirm'
test('別の発行元の212問。追加注記を当初の採点と分け、ダウンロードでも両方を追える', async ({ page }) => {
  test.setTimeout(95000)
  await page.goto(confirmRoot)
  await expect(page.locator(title)).toContainText('28.8%')
  await expect(page.locator('.n9-bars strong')).toHaveText(['12 / 42', '11 / 38', '7 / 46', '66 / 86'])
  await expect(page.locator('.n9-prev')).toContainText('入力も一致 20 / 80')
  await expect(page.locator('.n9-round a').last()).toHaveAttribute('href', new RegExp(extra.candidate + '$'))
  await page.locator('.n9-method summary').click()
  await expect(page.locator('.n9-method')).toContainText('0 / 11')
  await expect(page.getByRole('link', { name: '採点基準' })).toHaveAttribute(
    'href',
    new RegExp(extra.labels + '/docs/ninth-confirm-policy.md$'),
  )
  await page.locator('.n9-method summary').click()
  await checkA11y(page)
  for (const width of [320, 375, 414, 568, 768, 900, 1180, 1366]) {
    await page.setViewportSize({ width, height: 793 })
    await fits(page)
  }
  await page.getByRole('button', { name: '注記のある8問' }).click()
  await expect(page.locator('.n9-records')).toBeFocused()
  await expect(page.locator('.n9-list li')).toHaveCount(8)
  const saved = await download(page, '.n9-export')
  expect(saved.pins.completeObservations).toBe(extra.sha256)
  expect(saved.method).toContain(extra.labels + '/docs/ninth-confirm-policy.md')
  expect(saved.afterReview?.['higashi-6']).toContain('部分対応')
  expect(saved.items.find((x) => x.id === 'higashi-6')?.targets[0].status).toBe('outside')
  await page.getByRole('link', { name: /家族の被扶養者になる基準/ }).click()
  const d = page.getByRole('dialog')
  await expect(d.locator('.n9-postnote')).toContainText('変更していません')
  await expect(d.locator('.n9-duo')).toContainText('収録範囲外として保留')
  await expect(d.locator('.n9-duo')).toContainText('扶養の条件')
  const one = await download(page, '.n9-end button.button')
  expect(Object.keys(one.afterReview ?? {})).toEqual(['higashi-6'])
  await page.setViewportSize({ width: 320, height: 802 })
  await fits(page)
  await checkA11y(page)
  await page.keyboard.press('Escape')
  await expect(page.locator('.n9-list li')).toHaveCount(8)
})
test('第9回の分野を保って資料を変更。道路の誤開始、入力漏れ、合成問の片側一致を辿る', async ({ page }) => {
  test.setTimeout(95000)
  await page.goto(confirmRoot + '/road')
  await expect(page.locator(title)).toContainText('33.3%')
  await page.getByRole('link', { name: '初回 210問' }).click()
  await expect(page).toHaveURL(/ninth\/road$/)
  await expect(page.locator(title)).toContainText('50.0%')
  await page.getByRole('link', { name: '別資料 212問' }).click()
  await expect(page).toHaveURL(/ninth-confirm\/road$/)
  await page.getByRole('button', { name: /対応外で判定を開始/ }).click()
  await expect(page.locator('.n9-list li')).toHaveCount(5)
  const wrong = await download(page, '.n9-export')
  expect(wrong.items.every((x) => x.grades.candidate.started && x.targets[0].status === 'outside')).toBe(true)
  expect(wrong.items.map((x) => x.id)).toContain('alic-17')
  await page.goto(confirmRoot + '/work/kochi-53')
  const d = page.getByRole('dialog')
  await expect(d).toContainText('入力に差')
  await expect(d.locator('[data-wrong=true]').first()).toBeVisible()
  await d.getByRole('button', { name: '閉じる' }).click()
  await page.getByRole('navigation', { name: '調べる分野' }).getByRole('link', { name: /複合/ }).click()
  await expect(page.locator(title)).toContainText('7.7%')
  await expect(page.locator('.n9-bars strong')).toHaveText(['39 / 39', '16 / 39', '1 / 39', '0 / 39'])
  await page
    .getByRole('button', { name: /片方だけ一致/ })
    .first()
    .click()
  const pairs = await download(page, '.n9-export')
  expect(pairs.items).toHaveLength(16)
  for (const x of pairs.items) expect(x.grades.candidate.check.filter((c) => c.hit)).toHaveLength(1)
})
