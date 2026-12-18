import { test, expect, type Page } from '@playwright/test'
import { sharedExamples } from '../checks/shared-examples.ts'
import { checkA11y } from './support.ts'
import { verifyFile } from '../src/check-log.ts'
import { engineId, consultId } from '../scripts/engine-id.ts'
import { answerMemo } from '../src/consult/plan/memo.ts'
const press = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()
async function ask(p: Page, q: string) {
  await p.setViewportSize({ width: 320, height: 740 })
  await p.goto('./#ask')
  const input = p.locator('#consult-input')
  await input.fill(q)
  await input.press('Enter')
  await expect(p.locator('.ask-quote p')).toHaveText(q)
}
async function received(page: Page) {
  await page.locator('[data-topic=gift]').click()
  await expect(page.locator('.gift-offer')).toContainText('200万円')
  await press(page, '関係と年齢から入力')
  const form = page.getByRole('dialog')
  await expect(form.locator('.gift-amount input')).toHaveValue('200万円')
  await expect(form.getByRole('button', { name: 'この区分で入力する' })).toBeDisabled()
  await press(page, '本人の父母・祖父母などの直系尊属')
  await press(page, '18歳以上')
  await form.locator('.gift-agree input').check()
  await press(page, 'この区分で入力する')
  await press(page, 'この条件で判定する')
  await expect(page.locator('.ask-result')).toContainText('90,000円')
  await page.locator('.plan-switch').click()
}
test('「それぞれ」は課税所得と贈与を独立に処理し、受取人を確認した後も合計しない', async ({ page }) => {
  await ask(page, sharedExamples[0].question)
  await expect(page.locator('.sum-pending')).toHaveCount(0)
  await page.locator('[data-topic=income]').click()
  await expect(page.locator('[data-fact=taxable]')).toContainText('400万円')
  await press(page, '居住者・総合課税のみ・特例なし')
  await press(page, 'この条件で判定する')
  await page.locator('.plan-switch').click()
  await received(page)
  await expect(page.locator('[data-topic=income]')).toContainText('372,500円')
  await expect(page.locator('[data-topic=gift]')).toContainText('90,000円')
  await expect(page.locator('.tax-sum')).toHaveCount(0)
  await expect(page.getByRole('button', { name: '税額を合計する', exact: true })).toBeVisible()
})
test('給与・贈与の後の「税金は合計いくら？」に5税を一度ずつ集計し、ログと回答メモを照合', async ({
  page,
}) => {
  test.setTimeout(145000)
  const text = sharedExamples[1].question
  await ask(page, text)
  await expect(page.locator('.sum-pending')).toContainText('確認')
  await page.locator('[data-topic=salary]').click()
  await expect(page.locator('[data-fact=gross]')).toContainText('600万円')
  await press(page, 'この例で試算する')
  await page.locator('.plan-switch').click()
  await expect(page.locator('.tax-sum')).toHaveCount(0)
  await received(page)
  const panel = page.locator('.plan-board .tax-sum')
  await expect(panel.locator('dd')).toHaveText(['236,500円', '4,966円', '394,500円', '1,000円', '90,000円'])
  await expect(panel.locator('.sum-total')).toHaveText('726,966円')
  await page.locator('.consult-record>summary').click()
  await page.locator('.record-json>summary').click()
  const raw = await page.locator('.record-json pre').innerText()
  expect(raw).not.toContain(text)
  const record = JSON.parse(raw)
  expect(record.gift.input).toEqual({ amount: 2000000, donor: 'ascendant', age: 'adult' })
  expect((await verifyFile(record, engineId, undefined, consultId)).result).toBe('match')
  expect(answerMemo(record)).toContain('726,966円')
  await checkA11y(page)
})
test('娘へ贈与した場合は受取人の確認を示す。勝手に贈与額や合計を決めない', async ({ page }) => {
  await ask(page, '年収600万円で娘に200万円の贈与をした。税金は合計いくら？')
  const note = page.locator('.plan-notices')
  await expect(note).toContainText('受け取った人')
  await expect(note.locator('a')).toHaveAttribute('href', /4408\.htm/)
  await expect(page.locator('.sum-pending')).toHaveCount(0)
  await page.locator('[data-topic=gift]').click()
  await press(page, '関係と年齢から入力')
  await expect(page.getByRole('dialog').locator('.gift-amount input')).toHaveValue('')
})
