import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { inspectAllQuestions } from '../checks/compound-report.ts'
import { checkA11y } from './support.ts'

test('複合質問の検査から要点と根拠、相談の再実行、期待値のダウンロードまで', async ({ page }) => {
  test.setTimeout(140000)
  const checks = inspectAllQuestions()
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const fits = async () =>
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(
      0,
    )
  await page.setViewportSize({ width: 320, height: 715 })
  await page.goto('./#results')
  await page.locator('.intake-gate').click()
  await expect(page.locator('.intake-stat')).toContainText(checks.matched + ' / ' + checks.rows.length + '文')
  await expect(page.locator('.intake-mark.has-error')).toHaveCount(0)
  await fits()
  await button('次へ').click()
  await expect(page.locator('.intake-hits')).toContainText('9〜16件')
  await expect(page.locator('#example-title')).toBeFocused()
  await button('労働').click()
  for (const tags of await page.locator('.intake-tags').allTextContents())
    expect(tags).toMatch(/最低賃金|有給|休憩|解雇|産後|時間換算|無期転換/)
  const search = page.getByRole('searchbox', { name: '質問やテーマで検索' })
  await search.fill('もらった分')
  await expect(page.locator('.intake-hits')).toContainText('該当する質問はありません')
  await button('絞り込みを解除').click()
  await search.fill('親から５００万もらった分')
  await expect(page.locator('.intake-card')).toHaveCount(1)
  const q = await page.locator('.intake-question').innerText()
  await page.locator('.intake-open').click()
  await expect(page.locator('.intake-parts li strong')).toHaveText(['年収と税金の内訳', '贈与税の暦年課税'])
  await expect(page.locator('.intake-parts li').first()).toContainText('5,000万円')
  await expect(page.locator('.intake-notices')).toContainText('贈与の候補')
  await page.locator('.topic-overview>summary').click()
  await page.locator('.note-sources>summary').last().click()
  await page.locator('.topic-links button').last().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await fits()
  await checkA11y(page)
  const saving = page.waitForEvent('download')
  await button('全件の検査結果').click()
  const data = JSON.parse(await readFile(await (await saving).path(), 'utf8'))
  expect(data).toEqual({
    format: 'jp-law-intake-check/v1',
    commit: expect.any(String),
    ...JSON.parse(JSON.stringify(checks)),
  })
  await button('この質問で相談する').click()
  await expect(page.locator('.ask-quote p')).toHaveText(q)
  await expect(page.locator('.plan-open')).toHaveCount(2)
  expect(page.url()).toMatch(/#ask$/)
  await page.locator('[data-topic=salary]').click()
  await expect(page.locator('[data-fact=gross]')).toContainText('5,000万円')
  await button('新しい相談').click()
  await button('ほかの質問例を見る').click()
  await page.getByRole('link', { name: '質問例を分野別に探す' }).click()
  await expect(page.locator('h1')).toHaveText('複合質問の検査')
})
