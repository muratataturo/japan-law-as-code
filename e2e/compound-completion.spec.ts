import { test } from '@playwright/test'
import { journeys } from '../checks/compound-journeys.ts'
import { batches } from './batches.ts'
import { walkCompound } from '../scripts/walk-compound.ts'

// Keep a fixed upper bound per browser context even as new journeys are added.
// The title gives the exact range to replay with --grep.
for (const { rows: group, range } of batches(journeys, 30)) {
  test('複合質問からログ照合まで ' + range, async ({ page }) => {
    test.setTimeout(240000)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('./#ask')
    for (const journey of group) {
      await test.step(journey.id, async () => {
        await walkCompound(page, journey)
        await page.getByRole('button', { name: '新しい相談', exact: true }).click()
      })
    }
  })
}
