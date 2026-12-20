import { test, expect } from '@playwright/test'
import { checkA11y } from './support.ts'

test('就学と看護休暇の年表で同じ子の生年月日を確認し、上限の日から根拠を開く', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./#ask')
  await page.getByRole('button', { name: 'ほかの質問例を見る' }).click()
  await page.locator('.ask-samples button').filter({ hasText: '就学と看護休暇' }).click()
  await expect(page.locator('.school-calendar input')).toHaveValue('2017-04-02')
  await expect(page.locator('.school-calendar ol')).toHaveCount(0)
  await page.locator('.school-submit').click()
  await expect(page.locator('.school-calendar')).toHaveCount(1)
  await expect(page.locator('.school-submit')).toHaveCount(0)
  const nav = page.getByRole('region', { name: '就学と看護休暇の年表' })
  await expect(nav.locator('time')).toHaveText([
    '2024年4月1日',
    '2027年3月31日',
    '2030年4月1日',
    '2033年3月31日',
  ])
  await expect(nav.locator('li:last-child button')).toBeInViewport({ ratio: 1 })
  await checkA11y(page)
  await nav.locator('.school-cutoff button').press('Enter')
  await expect(page.getByRole('dialog')).toContainText('九歳に達する日')
})
test('日付のない質問では確認を待ち、施行前の上限は現在の制度で確定しない', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 })
  await page.goto('./#ask')
  const input = page.locator('#consult-input')
  await input.fill('小学校の入学年度と子の看護等休暇は何歳までか教えて')
  await input.press('Enter')
  const form = page.locator('.school-start')
  await expect(form.locator('button')).toBeDisabled()
  await form.locator('input').fill('2016-04-01')
  await form.locator('button').click()
  await expect(form.getByRole('alert')).toContainText('2025年4月')
  await form.locator('input').fill('2017-04-01')
  await form.locator('button').click()
  await expect(page.locator('.school-cutoff time')).toHaveText('2026年3月31日')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})
test('育児の残業免除・時間外労働の上限・深夜業を別々に比較できる', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./#ask')
  const field = page.locator('#consult-input')
  await field.fill('育児の残業免除と時間外労働の上限、それに深夜業の制限も教えて')
  await field.press('Enter')
  await expect(page.locator('[data-overview=familyexempt]')).toContainText('1か月から1年')
  await expect(page.locator('[data-overview=familyhours]')).toContainText('月24時間')
  await expect(page.locator('[data-overview=familynight]')).toContainText('22時から翌5時')
  await page.locator('.plan-open[data-topic=familynight]').click()
  await expect(page.locator('[data-fact=support]')).toHaveAttribute('aria-current', 'step')
  await page.locator('.ask-options button').filter({ hasText: '就学前の子の育児' }).click()
  await expect(page.locator('[data-fact=applicability]')).toHaveAttribute('aria-current', 'step')
})
