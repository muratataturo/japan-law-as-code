import { expect, test } from '@playwright/test'
import { checkA11y } from './support.ts'

test('範囲外の相談で不要な個人情報を求めず、書き直したときは扱えるテーマだけ確認する', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 })
  await page.goto('./#ask')
  const q = page.locator('#consult-input')
  const other = '結婚しました。年金の手続きは必要？'
  await q.fill(other)
  await q.press('Enter')
  await expect(page.getByRole('heading', { name: 'この質問は個別の確認が必要です' })).toBeVisible()
  await expect(page.locator('.plan-notices')).toContainText('年金')
  const guide = page.getByRole('link', { name: /日本年金機構/ })
  await expect(guide).toHaveAttribute('href', 'https://www.nenkin.go.jp/service/kokunen/kanyu/20120325.html')
  await expect(guide).toHaveAttribute('rel', 'noreferrer')
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await expect(page.locator('[data-fact]')).toHaveCount(0)
  await checkA11y(page)
  await page.getByText('質問を書き直す', { exact: true }).click()
  await expect(q).toHaveValue(other)
  await q.fill('年収600万の手取りと贈与税の申告書の書き方は？')
  await q.press('Enter')
  await expect(page.locator('[data-fact=gross] b')).toHaveText('600万円')
  await expect(page.locator('.plan-notices')).toContainText('税務手続')
  await expect(page.locator('[data-topic=gift]')).toHaveCount(0)
  await expect(page.locator('[data-fact=general]')).toHaveCount(0)
  await checkA11y(page)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
})
