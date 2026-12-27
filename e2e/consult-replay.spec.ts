import { test, expect } from '@playwright/test'
import { examples } from '../src/examples/index.ts'
import { walkConsult } from '../scripts/walk-consult.ts'

test('事例から一問ずつ回答し、早期の個別確認、入力拒否、判定ログの照合を区別する', async ({ page }) => {
  test.setTimeout(120_000)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./#ask')
  for (const [id, reason] of [
    ['income-nta', 'receipt'],
    ['break-unknown', 'receipt'],
    ['cancellation-unknown', 'receipt'],
    ['wage-area', 'input'],
    ['consumer-delay-malformed', 'input'],
    ['minor-malformed', 'choice'],
    ['break-impossible', 'combination'],
    ['lanechange-old-line', 'inactive'],
    ['turnpath-old-street', 'inactive'],
    ['laneassist-old-operation', 'inactive'],
  ] as const) {
    const source = examples.find((e) => e.id === id)!
    const row = await walkConsult(page, source)
    expect(row.reason, id).toBe(reason)
    if (id === 'cancellation-unknown') {
      expect(row).toMatchObject({ questions: ['applicability'], omitted: ['fee', 'average'] })
    }
    await page.getByRole('button', { name: '新しい相談', exact: true }).click()
  }
})
