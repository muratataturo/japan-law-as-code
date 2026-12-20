import { test, expect, type Page } from '@playwright/test'
import { checkA11y } from './support.ts'
async function ask(page: Page, question: string) {
  await page.goto('./#ask')
  const input = page.locator('#consult-input')
  await input.fill(question)
  await input.press('Enter')
}
async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
}
test('死亡給付を2枠に分け、前提の確認後に課税対象を表示して各記録を照合する', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./#ask')
  await page.getByRole('button', { name: 'ほかの質問例を見る' }).click()
  await page.locator('.ask-samples button').filter({ hasText: '死亡保険金と退職金' }).click()
  const panel = page.getByRole('region', { name: '死亡保険金と死亡退職金の比較' })
  const apply = panel.getByRole('button', { name: '両方の課税対象額を見る' })
  const fields = panel.getByRole('checkbox')
  await expect(fields).toHaveCount(3)
  await expect(panel.locator('.benefit-entry strong')).toHaveText(['2,000万円', '3,000万円'])
  await expect(panel.locator('.benefit-rail')).toHaveCount(0)
  await expect(apply).toBeInViewport({ ratio: 1 })
  await fits(page)
  await checkA11y(page)
  for (let i = 0; i < 3; i++) {
    await expect(apply).toBeDisabled()
    await fields.nth(i).check()
  }
  await apply.click()
  await expect(panel.locator('.benefit-amounts b')).toHaveText([
    '1,500万円',
    '500万円',
    '1,500万円',
    '1,500万円',
  ])
  await checkA11y(page)
  await page.setViewportSize({ width: 320, height: 720 })
  await fits(page)
  const record = page.locator('.consult-record')
  await record.locator(':scope > summary').click()
  await record.locator('.record-json>summary').click()
  const raw = await record.locator('.record-json pre').innerText()
  const data = JSON.parse(raw)
  expect(data.topics[0].decision.values).toEqual({ limit: 15000000, exempt: 15000000, included: 5000000 })
  expect(data.topics[1].decision.values.included).toBe(15000000)
  expect(raw).not.toContain('父が他界')
  await panel.getByRole('button', { name: '相続税法12条' }).click()
  await expect(page.getByRole('dialog')).toContainText('第12条第1項')
  await fits(page)
})
test('非課税枠が何の枠かを聞き返し、対象外なら金額を追加で聞かない', async ({ page }) => {
  await ask(page, '相続税の非課税枠はいくら？')
  const choices = page.locator('.picker-answers button')
  await expect(choices).toHaveCount(4)
  await choices.filter({ hasText: '死亡退職金' }).click()
  await expect(page.locator('[data-fact=applicability]')).toHaveAttribute('aria-current', 'step')
  await page.locator('.ask-options button').filter({ hasText: '不明点' }).click()
  await expect(page.locator('.ask-result')).toContainText('個別')
  await expect(page.locator('#consult-reply')).toHaveCount(0)
})
test('片方の金額しかなければ一括で判定しない', async ({ page }) => {
  await ask(page, '法定相続人は3人、死亡保険金は2000万円、死亡退職金は不明です。非課税枠を比較したい')
  await expect(page.locator('.plan-open')).toHaveCount(2)
  await expect(page.locator('.benefit-comparison')).toHaveCount(0)
})
