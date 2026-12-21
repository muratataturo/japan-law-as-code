import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { checkA11y } from './support.ts'

const root = './#results/unknown/third'
async function fit(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
}
test('第3回は対象内、誤開始、開始した中での一致と、入力の取りこぼしを分ける', async ({ page }) => {
  test.setTimeout(90000)
  await page.goto('./#results/unknown')
  await page.getByRole('link', { name: '第3回 357問' }).click()
  await expect(page).toHaveTitle(/別の出典での初見評価/)
  await expect(page.locator('.faq-percent b')).toHaveText(['41.7%', '5.8%', '19.2%'])
  await expect(page.locator('.third-sub b')).toHaveText(['0 / 1', '0 / 8', '329 問'])
  await page.getByRole('button', { name: /誤開始/ }).click()
  await expect(page.locator('.faq-amount')).toContainText('20件')
  await page.getByRole('button', { name: /取りこぼし/ }).click()
  await expect(page.locator('.faq-amount')).toContainText('7件')
  await page.getByRole('button', { name: /値を採点/ }).click()
  await page.locator('.faq-row summary').click()
  await expect(page.locator('.faq-row[open]')).toContainText('work-16')
  await expect(page.locator('.third-fact')).toContainText(/192.*未入力/)
  await expect(page.locator('.faq-row[open] .repeat-guide')).toContainText('期待した案内・表示なし')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: '記録を保存' }).click()
  const data = JSON.parse(await readFile(await (await download).path(), 'utf8'))
  expect(data.rows).toHaveLength(357)
  expect(data.rows.find((r: { id: string }) => r.id === 'work-16').facts.leave.months).toBe(192)
  expect(data.rows.some((r: object) => 'question' in r)).toBe(false)
  await checkA11y(page)
  await page
    .locator('.third-examples')
    .getByRole('link', { name: /退会後/ })
    .click()
  await expect(page.locator('.faq-row[open]')).toContainText('通信販売の返品')
  await expect(page.locator('.faq-row[open]')).toContainText('privacy-5')
  await fit(page)
})
test('第3回の道路と合成を混ぜず、出典や別件に小画面で戻れる', async ({ page }) => {
  test.setTimeout(90000)
  await page.setViewportSize({ width: 320, height: 750 })
  await page.goto(root + '/road/road-3550')
  await expect(page.locator('.faq-percent b')).toHaveText(['未計測', '0.0%', '未計測'])
  await expect(page.locator('.third-sub b')).toHaveText(['0 / 1', '0 / 5', '86 問'])
  await expect(page.locator('.faq-row[open] .repeat-guide')).toHaveCount(2)
  await expect(page.locator('.faq-row[open]')).toContainText('案内不足')
  await expect(
    page.locator('.faq-row[open]').getByRole('link', { name: '国土交通省の出典' }),
  ).toHaveAttribute('href', /^https?:\/\/www.mlit.go.jp\/road\/soudan\//)
  await fit(page)
  await page.getByLabel('集計を切り替える').selectOption('pairs')
  await expect(page.locator('.third-assignment b')).toContainText('2 / 4')
  await page.getByRole('button', { name: /割り当て違い/ }).click()
  await expect(page.locator('.faq-amount')).toContainText('2件')
  await page.locator('.faq-row summary').first().click()
  await page.locator('.faq-row[open]').getByRole('link', { name: /原問1/ }).click()
  await expect(page.locator('.faq-row[open]')).toContainText('work-7')
  await fit(page)
  await checkA11y(page)
})
