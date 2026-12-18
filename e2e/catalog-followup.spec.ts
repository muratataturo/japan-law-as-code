import { test, expect } from '@playwright/test'
import { checkA11y } from './support.ts'

test('追加した法令と更新した履歴は検索専用。判定を作らず、e-Govの該当する版に進める', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 })
  await page.goto('./#laws')
  const search = page.getByRole('searchbox', { name: /法令名・略称/ })
  await page.getByRole('combobox', { name: '法令の対象' }).selectOption('all')
  await expect(page.locator('.list-heading strong')).toHaveText('9,593件')
  for (const [query, id, revision] of [
    ['法人等の実質的支配者に係る情報の把握等に関する法律', '508AC0000000097', '20261218_000000000000000'],
    ['340AC0000000144', '340AC0000000144', '19651218_000000000000000'],
    ['風営適正化法', '323AC0000000122', '20261218_508AC0000000098'],
  ]) {
    await search.fill(query)
    const row = page.locator('.law-row.external-only').filter({ has: page.locator('a[href*="' + id + '"]') })
    await expect(row).toHaveCount(1)
    await expect(row).toContainText('原文参照のみ')
    await expect(row.locator('a')).toHaveAttribute(
      'href',
      'https://laws.e-gov.go.jp/law/' + id + '/' + revision,
    )
    await expect(row.locator('button, h2 a')).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(
      0,
    )
  }
  await checkA11y(page)
})
