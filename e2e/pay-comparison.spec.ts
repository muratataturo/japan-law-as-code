import { expect, test, type Page } from '@playwright/test'
import { checkA11y } from './support.ts'
import { verifyFile } from '../src/check-log.ts'
import { engineId, consultId } from '../scripts/engine-id.ts'

const press = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()
async function ask(page: Page, q: string) {
  await page.goto('./#ask')
  await page.locator('#consult-input').fill(q)
  await page.locator('#consult-input').press('Enter')
}

test('年収の比較を提案し、同額の保険料と税目別の差、保存した二つの計算を確認する', async ({ page }) => {
  test.setTimeout(120000)
  await page.setViewportSize({ width: 320, height: 730 })
  await ask(page, '年収5000万円と年収6000万円、税金と手取りはどれだけ変わる？')
  await expect(page.locator('.pay-offer')).toContainText('5,000万円 と 6,000万円')
  await expect(page.locator('.tax-total')).toHaveCount(0)
  await press(page, '2つの年収を比較する')
  const panel = page.locator('.salary-result .pay-panel')
  await expect(panel.locator('h2')).toBeFocused()
  await expect(panel.locator('.pay-banner dd')).toHaveText(['+5,594,500円', '+4,405,500円'])
  await expect(panel.locator('.pay-rows dd:first-of-type')).toHaveText([
    '+4,500,000円',
    '+94,500円',
    '+1,000,000円',
    '0円',
    '+5,594,500円',
    '+4,405,500円',
  ])
  await panel.locator('summary').click()
  await expect(panel.locator('a[href*="nta.go.jp"]').first()).toBeVisible()
  await checkA11y(page)
  await press(page, '共通の控除額を変更')
  await expect(page.locator('.pay-note')).toContainText('6,000万円')
  await press(page, '150万円')
  await press(page, 'この条件で試算する')
  await expect(panel.locator('.pay-rows')).toContainText('26,745,181円')
  await page.locator('.consult-record>summary').click()
  await page.locator('.pay-link>summary').click()
  await expect(page.locator('.pay-link')).toContainText('31,754,819円')
  await page.locator('.record-json>summary').click()
  const record = JSON.parse(await page.locator('.record-json pre').innerText())
  expect(record.comparison.calculation.second.insurance).toBe(1500000)
  expect((await verifyFile(record, engineId, undefined, consultId)).result).toBe('match')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await press(page, '比較を終了')
  await expect(panel).toHaveCount(0)
  await expect(page.locator('.tax-total')).toContainText('21,150,681')
})
test('控除と地域を指定した比較、地域が保留の小計、比較先変更と不正な入力', async ({ page }) => {
  await ask(page, '年収500万円と700万円で税金はいくら変わる？')
  await press(page, '控除と地域を指定して比較')
  await page.locator('#consult-reply').fill('50万円')
  await page.locator('#consult-reply').press('Enter')
  await press(page, '地域の税額は保留する')
  await press(page, 'この条件で試算する')
  const panel = page.locator('.pay-panel')
  await expect(panel.locator('.pay-banner dd')).toHaveText('+279,754円')
  await expect(panel).toContainText('2税のみ')
  await expect(panel).not.toContainText('年間の差引額')
  await press(page, '比較を終了')
  await page.locator('.pay-form>summary').click()
  const compare = page.locator('.pay-form input')
  for (const bad of ['500万', '1,00円', '10万円', '4億円', '５００万か７００万']) {
    await compare.fill(bad)
    await press(page, 'この年収と比べる')
    await expect(page.locator('.pay-form [role=alert]')).toBeVisible()
    await expect(panel).toHaveCount(0)
  }
  await page.locator('.pay-options button').first().click()
  await press(page, 'この年収と比べる')
  await expect(panel.locator('h2')).toContainText('400万円')
  await expect(panel.locator('.pay-banner dd')).toContainText('−')
  await expect(panel.locator('.pay-rows dt')).toHaveCount(3)
})
