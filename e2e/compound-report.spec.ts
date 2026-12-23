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
  const filter = page.getByRole('group', { name: '分野で絞り込む' })
  await expect(filter.locator('button')).toHaveText([
    'すべて',
    ...new Set(checks.rows.flatMap((r) => r.areas)),
    '入力欄も照合',
  ])
  for (const area of ['道路交通', '刑事']) {
    await button(area).click()
    await expect(button(area)).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.intake-card').first()).toBeVisible()
    await fits()
  }
  await button('すべて').click()
  await expect(page.locator('.intake-stat')).toContainText(
    checks.matched.toLocaleString('ja-JP') + ' / ' + checks.rows.length.toLocaleString('ja-JP') + '文',
  )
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

test('検査画面から入力候補と未入力、注意書き、出典、実際の聞き返しを追う', async ({ page }) => {
  test.setTimeout(120000)
  await page.setViewportSize({ width: 320, height: 750 })
  await page.goto('./#results/compound')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const detailed = button('入力欄も照合')
  await detailed.click()
  await expect(detailed).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.intake-hits')).toContainText(inspectAllQuestions().checkedQuestions + '件中')
  const search = page.getByRole('searchbox', { name: '質問やテーマで検索' })
  await search.fill('利息相当の利益')
  await page.locator('.intake-open').filter({ hasText: '給与年収700万円' }).click()
  await expect(page.locator('.intake-field-checks dd')).toHaveCount(2)
  await expect(page.locator('.intake-field-checks dd').first()).toContainText('未入力')
  await expect(page.locator('.intake-warning-checks')).toContainText('利息相当の利益')
  await expect(page.locator('.intake-notices a')).toHaveAttribute(
    'href',
    'https://www.nta.go.jp/taxes/shiraberu/taxanswer/zoyo/4420.htm',
  )
  await checkA11y(page)
  await search.fill('勤労学生控除')
  await page.locator('.intake-open').click()
  await expect(page.locator('.intake-field-checks')).toContainText('6か月')
  await expect(page.locator('.intake-notices a')).toHaveAttribute(
    'href',
    'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1175.htm',
  )
  await search.fill('4月1日から3か月後って')
  await page.locator('.intake-open').click()
  await expect(page.locator('.intake-field-checks')).toContainText('3か月')
  await expect(page.locator('.intake-parts')).toContainText('期間が始まる4月1日は何年ですか？')
  await expect(page.locator('.intake-failed')).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  await button('この質問で相談する').click()
  await page.locator('[data-topic=period]').click()
  await expect(page.getByRole('heading', { name: '期間が始まる4月1日は何年ですか？' })).toBeVisible()
})
