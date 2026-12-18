import { expect, test, type Page } from '@playwright/test'
import { checkA11y } from './support.ts'
import { engineId, consultId } from '../scripts/engine-id.ts'
import { verifyFile } from '../src/check-log.ts'

const press = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()
async function ask(page: Page, text: string) {
  await page.setViewportSize({ width: 320, height: 748 })
  await page.goto('./#ask')
  await page.locator('#consult-input').fill(text)
  await press(page, '質問する')
}
async function reply(page: Page, text: string) {
  await page.locator('#consult-reply').fill(text)
  await press(page, '回答する')
}

test('年末の期間は年だけを聞き直し、休日を調整する前と後を別々に残す', async ({ page }) => {
  test.setTimeout(135000)
  await ask(page, '12月28日から1日間、契約と民事訴訟の年末年始の期限はどう違う？')
  await expect(page.locator('.plan-open')).toHaveCount(2)
  await expect(page.locator('.plan-notices')).toContainText('取引慣習')
  await page.locator('[data-topic=period]').click()
  await expect(page.getByRole('heading', { name: '期間が始まる12月28日は何年ですか？' })).toBeVisible()
  await expect(page.getByRole('group', { name: '期間が始まる日の選択肢' }).getByRole('button')).toHaveCount(3)
  await expect(page.locator('[data-fact=event]')).toHaveAttribute('aria-current', 'step')
  await expect(page.locator('[data-fact=amount]')).toContainText('1日')
  await checkA11y(page)
  await reply(page, '２０２６年です')
  await expect(page.locator('[data-fact=event]')).toContainText('2026-12-28')
  await press(page, '午前0時より後')
  await press(page, 'なし')
  await press(page, 'この条件で判定する')
  await expect(page.locator('.ask-result h2')).toContainText('2026年12月29日')
  await page.locator('.plan-switch').click()
  await page.locator('[data-topic=court-day]').click()
  await expect(page.locator('.before-holiday')).toContainText('2026-12-29')
  await expect(page.locator('[data-fact=end]')).toHaveAttribute('aria-current', 'step')
  await reply(page, '2026年12月29日')
  await press(page, '第95条第3項が適用される期間')
  await press(page, 'この条件で判定する')
  await expect(page.locator('.ask-result h2')).toContainText('2027年1月4日')
  await page.locator('.plan-switch').click()
  await expect(page.locator('.plan-kicker')).toContainText('2 / 2')
  await page.locator('.consult-record>summary').click()
  await page.locator('.record-json>summary').click()
  const file = JSON.parse(await page.locator('.record-json pre').innerText())
  expect(file.inputs).toEqual([
    { id: 'period', facts: { event: '2026-12-28', start: 'later', amount: 1, unit: 'days', custom: 'none' } },
    { id: 'court-day', facts: { end: '2026-12-29', applicability: 'standard' } },
  ])
  expect((await verifyFile(file, engineId, undefined, consultId)).result).toBe('match')
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test('年がなければ選択肢を提示し、存在しない2月29日は再入力を求める', async ({ page }) => {
  await ask(page, '4月1日から3か月後って何日？締め日が休日なら期限はいつ？民事訴訟の期間も確認したい')
  await page.locator('[data-topic=period]').click()
  const option = page.getByRole('group', { name: '期間が始まる日の選択肢' }).getByRole('button').first()
  const date = await option.locator('small').innerText()
  expect(date).toMatch(/^\d{4}\/04\/01$/)
  await option.click()
  await expect(page.locator('[data-fact=event]')).toContainText(date.replaceAll('/', '-'))
  await expect(page.locator('[data-fact=start]')).toHaveAttribute('aria-current', 'step')
  await press(page, '新しい相談')
  await page.locator('#consult-input').fill('2月29日から1年後はいつ？')
  await press(page, '質問する')
  await reply(page, '2026')
  await expect(page.locator('#consult-reply')).toHaveAttribute('aria-invalid', 'true')
  await reply(page, '2024')
  await expect(page.locator('[data-fact=event]')).toContainText('2024-02-29')
})
