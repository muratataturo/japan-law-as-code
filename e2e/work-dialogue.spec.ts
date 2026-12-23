import { expect, test, type Page, type Locator } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { checkA11y } from './support.ts'
import { type GuideRecord } from '../src/guide-record.ts'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
async function start(page: Page, q: string, width = 320) {
  await page.setViewportSize({ width, height: 765 })
  await page.goto('./#ask')
  await page.locator('#consult-input').fill(q)
  await page.locator('#consult-input').press('Enter')
}
async function pick(page: Page, option: string) {
  const target = page
    .getByRole('group', { name: '補足の候補' })
    .getByRole('button', { name: new RegExp('^' + option) })
  await target.click()
  await expect(target).toHaveAttribute('aria-pressed', 'true')
  await button(page, '補足して続ける').click()
}
async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  expect(
    await page
      .locator('.detail-explained,.guide-law-row,.guide-law-row a,.detail-preview')
      .evaluateAll((nodes) => nodes.filter((n) => n.scrollWidth > n.clientWidth + 1).map((n) => n.className)),
  ).toEqual([])
}
async function save(page: Page, item: Locator): Promise<GuideRecord> {
  const pending = page.waitForEvent('download')
  await item.getByRole('button', { name: '案内と根拠を保存' }).click()
  return JSON.parse(await readFile(await (await pending).path(), 'utf8'))
}

test('折り返しを含む320px画面で、派遣先と雇用主を切り替える。保存した案内には質問を含めない', async ({
  page,
}) => {
  const q = '担当者から明日から来なくていいと言われました。'
  await start(page, q)
  await expect(page.getByRole('group', { name: '補足の候補' }).getByRole('button')).toHaveCount(6)
  await expect(
    page.getByRole('group', { name: '補足の候補' }).getByRole('button').first(),
  ).toHaveAccessibleName(/解雇の通知\s*雇用主が解雇を明言/)
  await expect(page.locator('.guide')).toHaveCount(0)
  await fits(page)
  await checkA11y(page)
  await pick(page, '派遣先の仕事終了')
  const guide = page.locator('[data-guide="temp-stop"]')
  await expect(guide).toContainText('雇用が終わるわけではありません')
  await expect(guide.locator('.guide-law-row')).toHaveCount(3)
  const cite = guide.locator('a[href="#laws/text/tempWork/29_2/1"]')
  await expect(cite).toHaveAccessibleName(/労働者派遣.*第29条の2第1項/)
  await expect(guide.locator('.guide-law-row a')).toHaveCount(5)
  await fits(page)
  const saved = await save(page, guide)
  expect(saved.id).toBe('temp-stop')
  expect(JSON.stringify(saved)).not.toContain('担当者から明日')
  expect(saved.references.map((r) => r.requestedArticle)).toEqual(['2', '29_2', '16', '17', '26'])
  expect(saved.references[1].requestedParagraph).toBe(1)
  expect(saved.sources).toHaveLength(2)
  await button(page, '前提を選び直す').click()
  await pick(page, 'まだ分からない')
  await expect(page.locator('[data-guide="work-instruction"]')).toContainText('書面で確認')
  await expect(page.locator('[data-guide="temp-stop"]')).toHaveCount(0)
  await checkA11y(page)
  await fits(page)
})

test('出勤の連絡を保留して給与年収5,000万円を試算し、説明を補ってから戻る。手当に年収を使わない', async ({
  page,
}) => {
  await start(page, '店長に「明日から来なくていい」と言われた。給与年収5000万のそれぞれの税金は？', 390)
  const nav = page.getByRole('group', { name: '別件の切り替え' }).getByRole('button')
  await expect(nav).toHaveCount(2)
  await expect(nav.first()).toContainText('出勤の指示')
  await expect(nav.first()).toContainText('補足待ち')
  await nav.last().click()
  await button(page, 'この例で試算する').click()
  await expect(page.locator('.tax-total h2')).toContainText('21,989,856')
  await nav.first().click()
  await pick(page, '休業・自宅待機')
  await expect(page.locator('.ask-body').first()).not.toContainText('5,000万円')
  await expect(page.locator('main')).toContainText('休業手当')
  await expect(page.locator('[data-guide="dismissal-validity"]')).toHaveCount(0)
  await nav.last().click()
  await expect(page.locator('.tax-total h2')).toContainText('21,989,856')
  await fits(page)
})

test('二つの問題の窓口が同じでも、職場被害と退職勧奨を同時に開き、別々の根拠を保存', async ({ page }) => {
  await start(page, '上司からセクハラを受けました。退職も迫られて困っています。')
  const items = page.locator('[data-guide="labor-desk"]')
  await expect(items).toHaveCount(2)
  await button(page, 'すべて開く').click()
  await expect(items.first()).toContainText('相談')
  await expect(items.last()).toContainText('退職を勧められたのか')
  const a = await save(page, items.first())
  const b = await save(page, items.last())
  expect(a.view).toBe('work-incident')
  expect(b.view).toBe('work-resign')
  expect(a.guidance.title).not.toBe(b.guidance.title)
  expect(a.sources).not.toEqual(b.sources)
  expect(JSON.stringify([a, b])).not.toContain('退職も迫られて')
  await fits(page)
  await checkA11y(page)
})

test('争議行為の予告と組合内の議決を切り分ける。条番号から本則へ移動できる', async ({ page }) => {
  await start(page, 'ストライキの予告が必要な公益事業とは？', 380)
  const entry = page.locator('[data-guide="strike-steps"]')
  await expect(entry).toContainText('10日前')
  const record = await save(page, entry)
  expect(record.references[0].title).toBe('労働関係調整法')
  const link = entry.locator('a[href="#laws/text/laborRelations/37/1"]')
  await link.click()
  await expect(page).toHaveURL(/#laws\/text\/laborRelations\/37\/1$/)
  await expect(page.locator('main')).toContainText('少なくとも十日前')
  await fits(page)
})
