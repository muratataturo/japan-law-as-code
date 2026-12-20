import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { checkA11y } from './support.ts'

test('税目を決めつけず、5つの選択肢から普通徴収と給与の通知を区別する', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('./#ask')
  const input = page.locator('#consult-input')
  await input.fill('納税通知書はいつ届きますか？')
  await input.press('Enter')
  const group = page.getByRole('group', { name: '前提を選ぶ' })
  await expect(group.getByRole('button')).toHaveCount(6)
  await expect(group).toContainText('軽自動車税')
  await checkA11y(page)
  await group.getByRole('button', { name: /給与の特別徴収/ }).click()
  const answer = page.locator('.guide')
  await expect(answer).toContainText('5月18日')
  await expect(answer).toContainText('横浜市')
  await expect(answer).not.toContainText('6月1日')
  await expect(answer.locator('a[href*="20120330144100.html"]')).toBeVisible()
  await checkA11y(page)
})

test('退会と削除の相談で返品を始めず、出典を開き、根拠を保存できる', async ({ page }) => {
  await page.goto('./#ask')
  const q = '通販サイトを退会したのに個人情報が残っています。消してもらえますか？'
  const input = page.locator('#consult-input')
  await input.fill(q)
  await input.press('Enter')
  const answer = page.locator('.guide')
  await expect(answer).toContainText('消去')
  await expect(answer.locator('a[href*="guidelines_tsusoku"]')).toBeVisible()
  const saved = page.waitForEvent('download')
  await answer.getByRole('button', { name: '案内と根拠を保存' }).click()
  const file = await saved
  const raw = await readFile((await file.path())!, 'utf8')
  expect(raw).not.toContain(q)
  expect(raw).toContain('guidelines_tsusoku')
  expect(raw).toContain('sha256')
  expect(raw).toContain('privacy-delete')
  await checkA11y(page)
})
