import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { checkA11y } from './support.ts'
const root = './#results/unknown/third-known'
async function fit(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
}
test('同じ質問で残る未案内から絞り込み、追加の案内と取得した資料を照合する', async ({ page }) => {
  test.setTimeout(90000)
  await page.goto('./#results/unknown/third')
  await page.getByRole('link', { name: '同じ質問の修正後を見る' }).click()
  await expect(page).toHaveTitle(/第3回の再検査/)
  await expect(page.locator('.review-value b')).toHaveText('302')
  await expect(page.locator('.review-summary tbody tr td:last-child')).toHaveText([
    '12 / 12',
    '0 / 345',
    '12 / 12',
    '8 / 8',
    '8 / 51',
  ])
  await expect(page.locator('.review-more')).toContainText('正否は未評価')
  await page.getByRole('button', { name: '案内のない302問を見る' }).click()
  await expect(page.locator('.faq-amount')).toContainText('302件')
  await expect(page.locator('.faq-list')).toBeFocused()
  for (const [name, n] of [
    ['誤開始を解消', 20],
    ['取りこぼしを解消', 7],
    ['聞き返し', 1],
  ] as const) {
    await page
      .getByRole('group', { name: '結果で絞り込む' })
      .getByRole('button', { name: new RegExp(name) })
      .click()
    await expect(page.locator('.faq-amount')).toContainText(n + '件')
  }
  await page.locator('.faq-row > summary').click()
  await expect(page.locator('.review-prompt li')).toHaveCount(5)
  await expect(page.locator('.review-prompt')).toContainText('納税通知書')
  await page.getByRole('button', { name: '案内と根拠を見る' }).click()
  await expect(page.locator('.faq-amount')).toContainText('43件')
  await page.locator('.faq-row > summary').first().click()
  const detail = page.locator('.faq-row[open]')
  await expect(detail).toContainText('追加した案内・正否は未評価')
  await detail.locator('.review-evidence summary').last().click()
  await expect(detail.locator('.review-evidence[open] code').first()).toHaveText(/SHA-256\s+[0-9a-f]{64}/)
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: '記録を保存' }).click()
  const data = JSON.parse(await readFile(await (await download).path(), 'utf8'))
  expect(data.rows).toHaveLength(357)
  expect(data.rows.filter((v: { added: string[] }) => v.added.length)).toHaveLength(43)
  expect(JSON.stringify(data.rows)).not.toMatch(/"(question|answer)":/)
  expect(data.rows.find((x: { id: string }) => x.id === 'tax-3').followups[0].choices).toHaveLength(5)
  expect(data.sources[data.advice.after['leave-wage'].sources[0].url].sha256).toMatch(/^[a-f0-9]{64}$/)
  await fit(page)
  await checkA11y(page)
})
test('再検査と初見の同じ行を往復し、道路の案内不足・合成を小画面で別に調べる', async ({ page }) => {
  test.setTimeout(90000)
  await page.setViewportSize({ width: 320, height: 718 })
  await page.goto(root + '/work/work-16')
  const open = page.locator('.faq-row[open]')
  await expect(open.locator('.third-fact')).toContainText(/初見\s*未入力.*実際\s*192/)
  await fit(page)
  await open.getByRole('link', { name: 'この行の初見記録' }).click()
  await expect(open.locator('.third-fact')).toContainText(/実際\s*未入力/)
  await open.getByRole('link', { name: '修正後の記録' }).click()
  await expect(open.locator('.third-fact')).toContainText(/実際\s*192/)
  await page.getByLabel('集計を切り替える').selectOption('road')
  await expect(page.locator('.review-value b')).toHaveText('78')
  await page.getByRole('button', { name: /案内の不足/ }).click()
  await expect(page.locator('.faq-amount')).toContainText('1件')
  await page.locator('.faq-row > summary').click()
  await expect(open).toContainText('road-3550')
  await expect(open).toContainText('期待した案内・表示なし')
  await fit(page)
  await checkA11y(page)
  await page.getByLabel('集計を切り替える').selectOption('pairs')
  await expect(page.locator('.review-summary tbody tr').first()).toContainText(/2 \/ 4.*4 \/ 4/)
  await page.getByRole('button', { name: /割り当てを修正/ }).click()
  await expect(page.locator('.faq-amount')).toContainText('2件')
  await fit(page)
})
