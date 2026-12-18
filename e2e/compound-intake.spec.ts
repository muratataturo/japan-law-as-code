import { test, expect } from '@playwright/test'
import { compoundExamples } from '../checks/compound.ts'
import { topicRule } from '../src/consult/plan/topics.ts'

test('生活場面の複合相談を自然文から入力し、過不足のないテーマ一覧と額面を検査する', async ({ page }) => {
  test.setTimeout(180_000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('./#ask')
  const input = page.locator('#consult-input')
  const reset = page.getByRole('button', { name: '新しい相談', exact: true })
  for (const { question: q, expected, gross } of compoundExamples) {
    await input.fill(q)
    await input.press('Enter')
    await expect(page.locator('.ask-quote p'), q).toHaveText(q)
    if (expected.length === 1) {
      await expect(page.locator('.ask-topic'), q).toHaveText(topicRule(expected[0])!.name)
      if (gross !== undefined) {
        const expectedAmount =
          gross % 10000 === 0
            ? (gross / 10000).toLocaleString('ja-JP') + '万円'
            : gross.toLocaleString('ja-JP') + '円'
        await expect(page.locator('[data-fact=gross] b'), q).toHaveText(expectedAmount)
      }
    } else {
      const ids = await page
        .locator('.plan-open')
        .evaluateAll((list) => list.map((x) => x.getAttribute('data-topic')))
      expect(ids.sort(), q).toEqual([...expected].sort())
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      q,
    ).toBeLessThanOrEqual(0)
    await reset.click()
  }
  expect(errors).toEqual([])
  expect(new Set(compoundExamples.map(({ question }) => question)).size).toBe(compoundExamples.length)
})
