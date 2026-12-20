import { test, expect } from '@playwright/test'
import { checkA11y } from './support.ts'
import theoremIndex from '../proofs/manifest.json' with { type: 'json' }
import { proofLines } from '../scripts/proof-lines.ts'
import { consultProofs, proofTotals } from '../checks/consult-proofs.ts'

test('年収の計算結果から、証明した性質と照合件数、相続の検査例までを確認する', async ({ page }) => {
  test.setTimeout(140000)
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('./#ask')
  const q = page.locator('#consult-input')
  await q.fill('年収5000万のそれぞれの税金について教えて')
  await q.press('Enter')
  await page.getByRole('button', { name: 'この例で試算する' }).click()
  await page.getByText('計算手順と根拠を確認', { exact: true }).click()
  await page.getByRole('link', { name: '給与の計算をLeanで確認' }).click()
  const filter = page.getByRole('combobox', { name: '検証したルール' })
  await expect(filter).toHaveValue('salary')
  const stat = page.locator('.stat').filter({ hasText: 'Lean での証明' })
  await expect(stat).toContainText(proofTotals.theorems + '定理')
  await expect(stat).toContainText(proofTotals.rows.toLocaleString('ja-JP') + '行')
  const target = page.locator('.consult-proof[open]')
  await expect(page.locator('.consult-proofs h3')).toBeInViewport({ ratio: 1 })
  await expect(target.locator('summary')).toBeInViewport()
  for (const g of consultProofs) {
    await filter.selectOption(g.id)
    await expect(target).toHaveCount(1)
    await expect(target).toContainText(g.report.rows.toLocaleString('ja-JP') + '行')
    await expect(page.locator('.proof-row')).toHaveCount(0)
    const links = target.locator('li a')
    await expect(links).toHaveText(g.report.theorems)
    for (const [i, key] of g.report.theorems.entries()) {
      const href = '/proofs/' + g.module + '.lean#L' + proofLines[g.module + '.' + key]
      expect((await links.nth(i).getAttribute('href'))?.endsWith(href)).toBe(true)
    }
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(320)
  }
  await checkA11y(page)
  await page.reload()
  await expect(target).toHaveAttribute('data-proof', 'family')
  await target.getByRole('link', { name: '相談例で条件を見る' }).click()
  await expect(page.locator('.journey-picker select')).toHaveValue('family')
  await page.goBack()
  await filter.selectOption('')
  await expect(page.locator('.consult-proof')).toHaveCount(2)
  await expect(page.locator('.proof-row')).toHaveCount(theoremIndex.length)
  await filter.selectOption('income')
  await expect(page.locator('.consult-proof')).toHaveCount(0)
  await expect(page.locator('.proof-row').first()).toBeVisible()
})
