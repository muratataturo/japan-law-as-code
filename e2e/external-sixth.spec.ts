import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { checkA11y } from './support.ts'
import report from '../checks/external/sixth-report.json' with { type: 'json' }

const root = './#results/unknown/sixth'
async function fits(page: Page) {
  await expect(page.locator('.s6-summary')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  expect(
    await page
      .locator('.s6-table')
      .evaluateAll((nodes) => nodes.filter((x) => x.scrollWidth > x.clientWidth + 2).length),
  ).toBe(0)
}

test('初回結果から未入力の0円、参照条文、比較元と記録のダウンロードまで確認する', async ({ page }) => {
  test.setTimeout(100000)
  await page.setViewportSize({ width: 1372, height: 882 })
  await page.goto('./#ask')
  await page.getByRole('link', { name: '初見の質問での評価' }).click()
  await page.getByLabel('検査を切り替える').selectOption('/sixth')
  await expect(page.locator('.s6-number strong')).toContainText('9 / 79問')
  await expect(page.locator('.s6-summary dd')).toHaveText(['8 / 18', '10 / 165', '0 / 1', '14 / 31'])
  await page.locator('.s6-method summary').click()
  await expect(page.locator('.s6-method')).toContainText('24.6%〜66.3%')
  await page
    .locator('.s6-filters')
    .getByRole('button', { name: /入力の不一致/ })
    .click()
  await expect(page.locator('.s6-toolbar h2')).toContainText('11 / 183')
  const query = page.locator('.s6-toolbar input')
  await query.fill('labor-2')
  const row = page.locator('[data-case="labor-2"]')
  await row.locator('h3 button').click()
  await expect(row.locator('tr').filter({ hasText: '1日の休業手当' }).locator('td')).toHaveText([
    '0円',
    '空欄',
  ])
  await expect(row.locator('.s6-authority')).toContainText('労働基準法 第26条')
  await expect(row.locator('.s6-source a')).toHaveAttribute('href', /#qa2$/)
  await row.locator('.s6-before summary').click()
  await expect(row.locator('.s6-before')).toContainText('休業手当の下限')
  await fits(page)
  await checkA11y(page)
  const file = page.waitForEvent('download')
  await row.getByRole('button', { name: '1件の記録を保存' }).click()
  const receipt = JSON.parse(await readFile(await (await file).path(), 'utf8'))
  expect(receipt.fileSha256).toBe(report.sha256)
  expect(receipt.grade.after.fields[0]).toMatchObject({
    topic: 'suspension',
    key: 'paid',
    wanted: 0,
    actual: null,
    state: 'missing',
  })
  expect(receipt.sources[0].sha256).toHaveLength(64)
  expect(receipt.sample.question).toBeUndefined()
  await query.fill('該当なしの例がここに入ります')
  await page.getByRole('button', { name: '絞り込みを解除' }).click()
  await expect(query).toHaveValue('')
  await page.locator('.s6-pages').getByRole('button', { name: '次へ' }).click()
  await expect(page.locator('.s6-record').first()).toHaveAttribute('data-case', 'labor-9')
})
test('モバイルの第6回で生活と交通を切り替え、出題元と固定リンクから同じ記録に戻れる', async ({ page }) => {
  test.setTimeout(100000)
  await page.setViewportSize({ width: 320, height: 775 })
  await page.goto(root)
  await page
    .locator('.s6-selector')
    .getByRole('link', { name: /自転車/ })
    .click()
  await expect(page.locator('.s6-number strong')).toContainText('33 / 61問')
  await page.locator('.s6-jump').click()
  await expect(page.locator('.s6-toolbar h2')).toBeFocused()
  await page.getByLabel('応答の状態を絞り込む').selectOption('better')
  await expect(page.locator('.s6-row')).toHaveCount(5)
  await page.getByLabel('出題元の絞り込み').selectOption('hyogo')
  await expect(page.locator('.s6-toolbar h2')).toContainText('28 / 28')
  await page.locator('.s6-toolbar input').fill('地図')
  const hit = page.locator('[data-case="hyogo-19"]')
  await hit.locator('.s6-permalink').click()
  await expect(hit.locator('.s6-body')).toBeVisible()
  await page.reload()
  await expect(hit.locator('h3 button')).toBeFocused()
  await expect(hit.locator('.s6-source a')).toHaveAttribute('href', /pdf#page=2$/)
  await hit.locator('.s6-authority summary').first().click()
  await expect(hit.locator('.s6-authority')).toContainText('スマホ')
  await fits(page)
  await checkA11y(page)
  await page
    .locator('.s6-selector')
    .getByRole('link', { name: /別件で2判定/ })
    .click()
  await expect(page.locator('.s6-number strong')).toContainText('5 / 22組')
  await page.locator('.s6-row h3 button').first().click()
  await expect(page.locator('.s6-piece')).toHaveCount(2)
  await fits(page)
  await page.locator('.s6-piece h4 a').first().click()
  await expect(page.locator('.s6-record.is-open')).toHaveAttribute('data-case', 'hyogo-12')
  await fits(page)
})
test('14分類の記録を320pxからワイド画面まで開き、根拠と分母を検査する', async ({ page }) => {
  test.setTimeout(110000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  for (const [i, [key, { after: m }]] of Object.entries(report.groups).entries()) {
    const width = [320, 390, 768, 1024, 1430][i % 5]
    await page.setViewportSize({ width, height: 824 })
    await page.goto(root + '/' + key)
    await expect(page.locator('.s6-toolbar h2')).toContainText(m.size + ' / ' + m.size)
    await page.locator('.s6-method summary').click()
    await page.locator('.s6-row h3 button').first().click()
    await expect(page.locator('.s6-source a').first()).toHaveAttribute('href', /^https:\/\//)
    await fits(page)
  }
  expect(errors).toEqual([])
})
