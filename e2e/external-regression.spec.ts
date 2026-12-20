import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { checkA11y } from './support.ts'
const fits = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
const again = '#results/unknown/again'
test('初回と再試行を切り替え、誤開始の解消と未案内を見分けて分母つきで記録を保存する', async ({ page }) => {
  test.setTimeout(90000)
  await page.goto('./#results/unknown')
  await page.getByRole('link', { name: '修正前後の比較' }).click()
  await expect(page.locator('.repeat-counts b')).toHaveText(['5', '10', '38', '0'])
  await expect(page.locator('.repeat-data li b')).toHaveText(['40', '36', '417'])
  await expect(page.locator('.faq-caution')).toContainText('初めて見る質問での精度は推定できません')
  await page.getByRole('button', { name: /修正で一致/ }).click()
  await expect(page.locator('.faq-amount')).toContainText('43件')
  await page.getByRole('button', { name: /案内も条文もなし/ }).click()
  await expect(page.locator('.faq-amount')).toContainText('417件')
  await page.locator('.faq-row summary').first().click()
  await expect(page.locator('.faq-row[open]')).toContainText(
    '自動計算・制度案内・条文照会のいずれもありません',
  )
  await checkA11y(page)
  const saved = page.waitForEvent('download')
  await page.getByRole('button', { name: '記録を保存' }).click()
  const raw = await readFile(await (await saved).path(), 'utf8')
  const data = JSON.parse(raw)
  expect(data.format).toBe('jp-law-ask-regression/v1')
  expect(data.stats.outside.neither).toBe(417)
  expect(data.rows.length).toBe(503)
  expect(raw).not.toContain('"question":')
  expect(data.after).toMatch(/^a58e3c1/)
  expect(
    data.rows.every((x: { sample: { id: string }; reading: { id: string } }) => x.sample.id === x.reading.id),
  ).toBeTruthy()
  await page.setViewportSize({ width: 320, height: 740 })
  const tabs = page.locator('.faq-tabs a')
  await tabs.nth(1).click()
  await expect(page.locator('.repeat-counts b')).toHaveText(['8', '16', '60', '0'])
  await fits(page)
  await tabs.nth(2).click()
  await expect(page.locator('.repeat-data li b')).toHaveText(['7', '0', '623'])
  await expect(page.locator('.repeat-data')).toContainText('候補だけを出した2件')
  await fits(page)
  await tabs.nth(4).click()
  await expect(page.locator('.repeat-pair')).toContainText('20 / 20問')
  await page.locator('.faq-row summary').first().click()
  const detail = page.locator('.faq-row[open]')
  await expect(detail).toContainText('合成元の2問と同じ順')
  await expect(detail.getByRole('link', { name: /件目の原問/ })).toHaveCount(2)
  await fits(page)
})
test('1つの質問の初回と修正後を相互にたどり、当時の案内と公式出典が確認できる', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('./' + again + '/audit/15137')
  const detail = page.locator('.faq-row[open]')
  await expect(detail).toHaveCount(1)
  await expect(detail.locator('.repeat-guide')).toContainText('代襲')
  await expect(detail.locator('.repeat-guide a').first()).toHaveAttribute(
    'href',
    /^https:\/\/www.nta.go.jp\//,
  )
  await expect(detail).toContainText('初回の選択　なし')
  await checkA11y(page)
  await fits(page)
  await detail.getByRole('link', { name: '初回の記録' }).click()
  await expect(page).toHaveURL(/#results\/unknown\/audit\/15137$/)
  await expect(detail).toContainText('保留')
  await detail.getByRole('link', { name: 'この行の修正前後を見る' }).click()
  await expect(page).toHaveURL(/#results\/unknown\/again\/audit\/15137$/)
  await expect(detail).toContainText('修正時に表示した案内')
  await fits(page)
})
