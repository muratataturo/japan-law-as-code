import { batches } from './batches.ts'
import { test, expect } from '@playwright/test'
import { compoundExamples } from '../checks/compound.ts'
import { overview } from '../src/consult/plan/overview.ts'
import { topicRule } from '../src/consult/plan/topics.ts'

for (const { rows: group, range } of batches(compoundExamples, 110)) {
  test(
    '生活場面の複合相談を自然文から入力し、過不足のないテーマ一覧と額面を検査する' + range,
    async ({ page }) => {
      test.setTimeout(180_000)
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.setViewportSize({ width: 320, height: 720 })
      await page.goto('./#ask')
      const input = page.locator('#consult-input')
      const reset = page.getByRole('button', { name: '新しい相談', exact: true })
      for (const { question: q, expected, gross } of group) {
        await input.fill(q)
        await input.press('Enter')
        await expect(page.locator('.ask-quote p'), q).toHaveText(q)
        if (expected.length === 1) {
          await expect(page.locator('.ask-topic'), q).toHaveText(topicRule(expected[0])!.name)
        } else {
          const ids = await page
            .locator('.plan-open')
            .evaluateAll((list) => list.map((x) => x.getAttribute('data-topic')))
          const notes = await page.locator('.plan-answers [data-overview]').evaluateAll((els) =>
            els.map((e) => ({
              id: e.getAttribute('data-overview'),
              summary: e.querySelector('p')!.textContent,
              overflow: e.scrollWidth > e.clientWidth + 1,
              split: [...e.querySelectorAll('p strong')].some((s) => s.getClientRects().length !== 1),
              sources: e.querySelectorAll('.topic-links button, .topic-links a').length,
            })),
          )
          expect(notes, q).toEqual(
            ids.map((id) => {
              const info = overview(id!)
              return {
                id,
                summary: info.summary,
                overflow: false,
                split: false,
                sources: info.refs.length + info.guides.length,
              }
            }),
          )
          const menu = await page.locator('.ask-way button').evaluateAll((buttons) =>
            buttons.map((b) => {
              const to = document.getElementById(b.getAttribute('aria-controls') ?? '')
              return {
                id: to?.getAttribute('data-overview'),
                fits: b.scrollWidth <= b.clientWidth + 1 && b.getBoundingClientRect().height >= 44,
                unique: !!to && document.querySelectorAll('#' + CSS.escape(to.id)).length === 1,
              }
            }),
          )
          if (menu.length) expect(menu, q).toEqual(ids.map((id) => ({ id, fits: true, unique: true })))
          expect(ids.sort(), q).toEqual([...expected].sort())
        }
        if (gross !== undefined) {
          if (expected.length > 1) await page.locator('[data-topic=salary]').click()
          const fact = page.locator('[data-fact=gross] b')
          if (gross === null) {
            await expect(fact, q).toHaveText(/^(回答中|未入力)$/)
            await expect(page.locator('[data-fact=gross] small'), q).toHaveCount(0)
          } else {
            const expectedAmount =
              gross % 10000 === 0
                ? (gross / 10000).toLocaleString('ja-JP') + '万円'
                : gross.toLocaleString('ja-JP') + '円'
            await expect(fact, q).toHaveText(expectedAmount)
          }
        }
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
          q,
        ).toBeLessThanOrEqual(0)
        await reset.click()
      }
      expect(errors).toEqual([])
      expect(new Set(compoundExamples.map(({ question }) => question)).size).toBe(compoundExamples.length)
    },
  )
}

test('異なる税額を二重計上せず、計算できない収入や別の付与期間は先に案内する', async ({ page }) => {
  test.setTimeout(110000)
  await page.setViewportSize({ width: 320, height: 728 })
  await page.goto('./#ask')
  const notices = page.locator('.plan-notices')
  const ask = async (text: string) => {
    const q = page.locator('#consult-input')
    await q.fill(text)
    await q.press('Enter')
  }
  const reset = page.getByRole('button', { name: '新しい相談', exact: true })
  await ask('給与年収1200万、課税所得800万で所得税と住民税を比較して')
  await expect(notices).toContainText('二重')
  await page.locator('[data-topic=income]').click()
  await expect(page.locator('[data-fact=taxable] b')).toHaveText('800万円')
  await reset.click()
  await ask('年収は850万円。ほかに株式報酬もある。税金は年いくら？')
  await expect(notices).toContainText('株式報酬')
  await expect(page.locator('.salary-fast')).toHaveCount(0)
  await reset.click()
  await ask('月給40万とボーナス120万です。所得税と手取りは？')
  await expect(notices).toContainText('月額を12倍せず')
  await expect(page.locator('[data-fact=gross] b')).toHaveText('未入力')
  await reset.click()
  await ask('有給が10日付いて、すでに3日取った。会社からあと何日と言われる？来年は何日？')
  await expect(notices).toContainText('別の期間')
  await expect(page.locator('.plan-open')).toHaveCount(2)
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})
