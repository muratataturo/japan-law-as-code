import { expect, test } from '@playwright/test'
import { checkA11y } from './support.ts'
test('制度の違いを聞くと、金額を入れる前に各制度の要点と条文を読める', async ({ page }) => {
  test.setTimeout(100_000)
  await page.setViewportSize({ width: 320, height: 718 })
  await page.goto('./#ask')
  const ask = async (q: string) => {
    await page.locator('#consult-input').fill(q)
    await page.locator('#consult-input').press('Enter')
  }
  await ask('贈与税と相続税はどう違う？')
  const notes = page.locator('.topic-overview')
  await expect(notes).toHaveAttribute('open', '')
  await expect(notes.locator('[data-overview=gift] p')).toContainText('110万円')
  await expect(notes.locator('[data-overview=estate] p')).toContainText('基礎控除')
  await expect(page.locator('.ask-result')).toHaveCount(0)
  await expect(page.locator('.consult-record')).toHaveCount(0)
  await checkA11y(page)
  await expect(page.locator('.plan-board>.ask-explain')).toContainText('受け取った人の1年分')
  await notes.locator('[data-overview=estate] summary').click()
  const link = notes.locator('[data-overview=estate] button').first()
  const label = await link.innerText()
  await link.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText(label)
  await expect(dialog.getByRole('link', { name: 'e-Gov で原文を開く' })).toHaveAttribute(
    'href',
    /https:\/\/laws\.e-gov\.go\.jp\//,
  )
  await dialog.getByRole('button', { name: '閉じる' }).click()
  await expect(link).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await page.locator('[data-topic=gift]').click()
  await expect(page.locator('[data-fact=general]')).toHaveAttribute('aria-current', 'step')
  await page.getByRole('button', { name: '新しい相談', exact: true }).click()
  await ask('クーリングオフと返品はどう違う？通販でも使える？')
  await expect(notes.locator('[data-overview=mail-return] p')).toContainText(
    'クーリング・オフ制度はありません',
  )
  await expect(notes.locator('[data-overview=cooling] p')).toContainText('訪問販売')
  await notes.locator(':scope > summary').click()
  await expect(notes.locator('.topic-notes')).not.toBeVisible()
  await expect(page.locator('.plan-open')).toHaveCount(2)
})
