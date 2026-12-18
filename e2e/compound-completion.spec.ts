import { test } from '@playwright/test'
import { journeys } from '../checks/compound-journeys.ts'
import { walkCompound } from '../scripts/walk-compound.ts'

for (const chunk of [0, 1, 2]) {
  const group = journeys.filter((_, i) => i % 3 === chunk)
  test('複合質問からログ照合まで ' + (chunk + 1) + ' / 3', async ({ page }) => {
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
