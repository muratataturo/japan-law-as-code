import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { checkVariants, variantsFormat } from '../checks/compound-variants.ts'
import { checkA11y } from './support.ts'

const q = '実働8時間1分、途中の休憩45分、時給1,300円。最低賃金と休憩を確認したい'
test('表記違いを再計算して保存し、末尾に挨拶を加えた文で実働・休憩・時給を再確認', async ({ page }) => {
  test.setTimeout(135000)
  await page.setViewportSize({ width: 320, height: 735 })
  await page.goto('./#results/compound')
  await page.getByRole('searchbox', { name: '質問やテーマで検索' }).fill('途中の休憩45分')
  await expect(page.locator('.intake-question')).toHaveText(q)
  await page.locator('.intake-open').click()
  await page.locator('.question-variants summary').click()
  const panel = page.locator('.variant-check')
  const sample = checkVariants(q)
  const n = sample.rows.length
  await expect(panel.locator('.variant-stat')).toContainText(n + ' / ' + n + ' 通りで一致')
  for (const i of [0, n - 1, 1, n - 1]) {
    const b = panel.locator('.variant-options button').nth(i)
    await b.click()
    await expect(b).toHaveAttribute('aria-pressed', 'true')
    expect(await panel.locator('.variant-example p').textContent()).toBe(sample.rows[i].text)
  }
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    panel.getByRole('button', { name: '比較結果を保存' }).click(),
  ])
  const content = JSON.parse(await readFile(await file.path(), 'utf8'))
  expect(content).toEqual({
    commit: expect.stringMatching(/^[0-9a-f]{40}$/),
    format: variantsFormat,
    ...sample,
  })
  expect(content.original.facts.break).toEqual({ work: 481, rest: 45 })
  expect(content.rows.at(-1).result).toEqual(content.original)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await checkA11y(page)
  await panel.getByRole('button', { name: 'この表現で相談する' }).click()
  await expect(page.locator('.ask-quote p')).toHaveText(q + '　よろしくお願いします。')
  await page.locator('[data-topic=break]').click()
  await expect(page.locator('[data-fact=work] b')).toHaveText('8時間1分')
  await expect(page.locator('[data-fact=rest] b')).toHaveText('45分')
  await page.locator('.plan-switch').click()
  await page.locator('[data-topic=wage]').click()
  await expect(page.locator('[data-fact=hourly] b')).toHaveText('1,300円')
})
