import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { checkA11y } from './support.ts'

const root = './#results/unknown/known'
async function fits(page: Page) {
  await expect(page.locator('.faq-filter input')).toBeVisible()
  expect(await page.locator('.faq-filter input').evaluate((e) => e.clientWidth)).toBeGreaterThan(116)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
}
test('初見と再検査の比較で、案内と保留を区別し、出典と観測をまとめて保存できる', async ({ page }) => {
  test.setTimeout(90000)
  await page.setViewportSize({ width: 1390, height: 861 })
  await page.goto('./#results/unknown/second')
  await page.getByRole('link', { name: '同じ質問で再検査' }).click()
  await expect(page).toHaveTitle(/同じ質問で再検査/)
  await expect(page.locator('.known-shift span')).toHaveText(['初見15', '再検査39', '初見32', '再検査0'])
  await expect(page.locator('.known-right dd')).toHaveText(['73', '41', '8', '1', '426'])
  await fits(page)
  await page.getByRole('button', { name: /案内なし/ }).click()
  await expect(page.locator('.faq-amount')).toContainText('426件')
  await page.locator('.faq-row summary').first().click()
  await expect(page.locator('.faq-row[open]')).toContainText('いずれもありません')
  await page.getByRole('button', { name: /初見で誤り/ }).click()
  await expect(page.locator('.faq-amount')).toContainText('56件')
  await page.locator('.faq-filter input').fill('gov-15327')
  await page.locator('.faq-row summary').click()
  const row = page.locator('.faq-row[open]')
  await expect(row).toContainText('自動選択の誤りを解消')
  await expect(row).toContainText('配偶者の所得に出産手当金')
  await expect(row.getByRole('link', { name: /国税庁の出典/ })).toHaveAttribute(
    'href',
    /^https:\/\/www.nta.go.jp\//,
  )
  await expect(row.getByRole('link', { name: '初見の記録を見る' })).toHaveAttribute(
    'href',
    '#results/unknown/second/reserve/gov-15327',
  )
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: '記録を保存' }).click()
  const data = JSON.parse(await readFile(await (await download).path(), 'utf8'))
  expect(data.rows).toHaveLength(588)
  expect(data.advice['birth-income'].sources[0].url).toContain('nta.go.jp')
  expect(data.rows[0]).not.toHaveProperty('question')
  await checkA11y(page)
  await row.getByRole('link', { name: '初見の記録を見る' }).click()
  await expect(page.locator('.faq-row[open]')).toContainText('gov-15327')
})
test('狭い画面で道路の聞き返し・合成の割り当て・原問を行ごとに追跡する', async ({ page }) => {
  test.setTimeout(90000)
  await page.setViewportSize({ width: 320, height: 700 })
  await page.goto(root + '/second/bike-2')
  await expect(page.locator('.faq-row[open]')).toContainText('自転車についての質問ですか？')
  await fits(page)
  await page.goto(root + '/second-pairs/two-work5-2-gov-10204')
  await expect(page.locator('.faq-row[open]')).toContainText('合成元の2問と同じ順')
  await expect(page.locator('.known-shift span')).toHaveText(['初見8', '再検査33'])
  await fits(page)
  await page.locator('.faq-row[open]').getByRole('link', { name: /原問2/ }).click()
  await expect(page.locator('.faq-row[open]')).toContainText('gov-10204')
  await page.getByRole('link', { name: /^第1回/ }).click()
  await expect(page.locator('.known-right dd')).toHaveText(['97', '66', '1', '2', '1,165'])
  await expect(page.locator('.known-shift span')).toHaveText(['初見22', '再検査40', '初見109', '再検査0'])
  await fits(page)
  await checkA11y(page)
})
