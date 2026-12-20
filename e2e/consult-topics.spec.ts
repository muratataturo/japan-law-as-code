import { test, expect } from '@playwright/test'
import { checkA11y } from './support.ts'

test.use({ viewport: { width: 320, height: 718 }, hasTouch: true })

test('ひとつの相談で休憩と時給を順に確認し、入力やログが別テーマに混ざらない', async ({ page }) => {
  test.setTimeout(120_000)
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const input = page.locator('#consult-input')
  const fact = (id: string) => page.locator('[data-fact="' + id + '"]')
  const next = page.getByRole('region', { name: '同じ質問で続ける' })
  const wage = next.getByRole('button', { name: '地域別最低賃金' })
  const text = '東京で時給は1,200円です。8時間勤務で45分休憩。大丈夫？'
  await page.goto('./#ask')
  await input.fill(text)
  await button('質問する').tap()
  await expect(page.locator('.plan-answers .plan-open')).toHaveCount(2)
  await page
    .locator('.plan-answers')
    .getByRole('button', { name: /条件を確認する.*休憩時間/ })
    .tap()
  await expect(fact('work')).toContainText('8時間')
  await expect(fact('rest')).toContainText('45分')
  await expect(next).toHaveCount(0)
  await button('通常の労働者・休憩の特例なし').tap()
  await expect(next).toHaveCount(0)
  await button('この条件で判定する').tap()
  await expect(page.locator('.ask-result h2')).toContainText('最低時間を満たして')
  await expect(wage).toBeVisible()
  await expect
    .poll(() =>
      wage.evaluate((el) => {
        const menu = document.querySelector('.rail')!.getBoundingClientRect()
        const head = document.querySelector('.ask-result h2')!.getBoundingClientRect()
        return head.top >= 0 && el.getBoundingClientRect().bottom <= menu.top
      }),
    )
    .toBe(true)
  await expect(next.getByRole('button')).toHaveCount(1)
  await checkA11y(page)
  await wage.tap()
  await expect(page.locator('.ask-topic')).toHaveText('地域別最低賃金')
  await expect(fact('day')).toHaveAttribute('aria-current', 'step')
  await expect(fact('work')).toHaveCount(0)
  await expect(fact('hourly')).toContainText('1,200円')
  await expect(fact('prefecture')).toContainText('東京都')
  await button('前の判定に戻る').tap()
  await expect(page.locator('.ask-result h2')).toContainText('最低時間を満たして')
  await wage.tap()
  await page.locator('#consult-reply').fill('令和八年九月二十二日')
  await button('回答する').tap()
  await expect(fact('applicability')).toHaveAttribute('aria-current', 'step')
  await button('地域別のみ・対象賃金を確認済み').tap()
  await button('この条件で判定する').tap()
  await expect(next).toHaveCount(0)
  await button('判定の詳細・ログを見る').tap()
  await page.locator('.tabs').getByRole('button', { name: 'JSON' }).tap()
  const record = JSON.parse(await page.locator('.tab-body pre').innerText()).record
  expect(record.facts).toEqual({
    prefecture: '東京都',
    day: '2026-09-22',
    hourly: 1200,
    applicability: 'standard',
  })
  expect(JSON.stringify(record)).not.toContain(text)
  await page.locator('nav a[href="#ask"]').tap()
  await button('新しい相談').tap()
  await expect(input).toHaveValue('')
  await expect(page.locator('main')).not.toContainText(text)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
})
