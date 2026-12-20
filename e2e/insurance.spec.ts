import { test, expect, type Page } from '@playwright/test'
import { checkA11y } from './support.ts'
async function sample(page: Page, title: string) {
  await page.goto('./#ask')
  await page.getByRole('button', { name: 'ほかの質問例を見る' }).click()
  await page.locator('.ask-samples button').filter({ hasText: title }).click()
  const notes = page.locator('.topic-overview')
  await expect(notes).toBeVisible()
  if (!(await notes.evaluate((e) => (e as HTMLDetailsElement).open)))
    await notes.locator('summary').first().click()
}
const fit = async (p: Page) =>
  expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
test('対象月を伝えて国民年金の年度と納付期限を分け、政令を開いて金額を確認する', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await sample(page, '国民年金の月額と期限')
  const note = page.locator('[data-overview=pensionfee]')
  await expect(note).toContainText('17,920円')
  await expect(page.locator('[data-overview=pensiondue]')).toContainText('翌月末')
  await note.locator('.note-sources summary').click()
  await note.locator('.topic-links button').filter({ hasText: '第2条第1項' }).click()
  const dlg = page.getByRole('dialog')
  await expect(dlg).toContainText('一・〇五四')
  await fit(page)
  await dlg.getByRole('button', { name: '閉じる' }).click()
  await page.locator('.plan-open[data-topic=pensionfee]').click()
  await page.locator('.ask-options button').filter({ hasText: '付加保険料なし' }).click()
  await page.getByRole('button', { name: 'この条件で判定する', exact: true }).click()
  await expect(page.locator('.ask-result h2')).toContainText('17,920円')
  await fit(page)
})
test('失業手当の条件、待期、給付日数から選び、離職区分を先に確認できる', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 })
  await sample(page, '失業手当の条件と日数')
  await expect(page.locator('.plan-open')).toHaveCount(3)
  for (const [topic, text] of [
    ['jobqual', '12か月'],
    ['jobwait', '7日間'],
    ['jobdays', '150日'],
  ])
    await expect(page.locator('[data-overview=' + topic + ']')).toContainText(text)
  await fit(page)
  await checkA11y(page)
  await page.locator('.plan-open[data-topic=jobdays]').click()
  await page.locator('.ask-options button').filter({ hasText: '離職区分未確認' }).click()
  await expect(page.getByText('個別の確認が必要です', { exact: true }).first()).toBeVisible()
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await fit(page)
})
