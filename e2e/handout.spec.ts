import { test, expect } from '@playwright/test'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import handout from '../checks/break-handout.json' with { type: 'json' }
import { studyFor, studyLink } from '../checks/readings.ts'

test('休憩の検討記録から配布版のPDFを保存でき、個人の入力や履歴が混ざらない', async ({ page }) => {
  const link = page.getByRole('link', { name: '休憩の5例をPDFで保存' })
  await page.setViewportSize({ width: 320, height: 780 })
  await page.goto('./#case/break-overtime')
  await page.locator('#fact-work').fill('512')
  await page.getByRole('button', { name: 'ログに保存', exact: true }).click()
  for (const id of ['break-overtime', 'break-nap']) {
    await page.goto('./' + studyLink(studyFor(id)!))
    await expect(link).toHaveAttribute('download', handout.file)
    await expect(link).toHaveAttribute('href', './' + handout.file)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  }
  const ready = page.waitForEvent('download')
  await link.click()
  const file = await ready
  expect(file.suggestedFilename()).toBe(handout.file)
  const bytes = readFileSync(await file.path())
  expect(createHash('sha256').update(bytes).digest('hex')).toBe(handout.sha256)
  await page.goto('./' + studyLink(studyFor('income-nta')!))
  await expect(page.locator('.study-records')).toContainText('974,000円')
  await expect(link).toHaveCount(0)
})
