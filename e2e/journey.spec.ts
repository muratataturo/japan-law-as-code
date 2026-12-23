import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { capture } from '../checks/inspect-journey.ts'
import { verifyFile } from '../src/check-log.ts'
import { engineId, consultId } from '../scripts/engine-id.ts'
import { checkA11y } from './support.ts'

test('相談の再現。仮定・引き継ぎ・個別確認・入力エラーと確定ログを読む', async ({ page }) => {
  test.setTimeout(160000)
  const fit = async () =>
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(
      0,
    )
  const select = page.getByRole('combobox', { name: '再現する相談例' })
  const result = page.locator('.journey-status')
  await page.setViewportSize({ width: 320, height: 715 })
  await page.goto('./#results/compound')
  await page.locator('.journey-link').click()
  await expect(page).toHaveURL(/#results\/compound\/pay-gift$/)
  await expect(select.locator('option')).toHaveCount(capture.rows.length)
  await expect(result).toContainText('質問順・判定・根拠が一致')
  await expect(page.locator('.journey-conditions')).toHaveText([
    '社会保険料控除150万円・台東区の例',
    '一般贈与100万円・特例贈与400万円',
  ])
  await page.locator('.journey-topic > summary').first().click()
  await expect(page.locator('.journey-topic[open] dt small')).toHaveText('質問から')
  await expect(page.locator('.journey-topic[open] dd')).toContainText(['5,000万円', '150万円'])
  await page.locator('.journey-topic[open] .ref-link').first().click()
  await expect(page.getByRole('dialog')).toContainText('所得税法')
  await page.keyboard.press('Escape')
  await checkA11y(page)
  await fit()
  await select.selectOption('blocked')
  await expect(page.locator('.journey-record')).toContainText('未確定1件')
  await page.locator('[data-journey-topic=break]>summary').click()
  await expect(page.locator('.journey-topic[open] .tax-alert')).toContainText('矛盾')
  const saving = page.waitForEvent('download')
  await page.getByRole('button', { name: 'この相談のログを保存' }).click()
  const saved = JSON.parse(await readFile(await (await saving).path(), 'utf8'))
  expect(saved.inputs.find((e: { id: string }) => e.id === 'break')).toEqual({ id: 'break' })
  expect((await verifyFile(saved, engineId, undefined, consultId)).result).toBe('match')
  await select.selectOption('paid-days')
  await page.locator('[data-journey-topic=designation]>summary').click()
  await expect(page.locator('.journey-topic[open] dt small')).toHaveText('年次有給休暇の結果から')
  await expect(page.locator('.journey-topic[open]')).toContainText('あと2日')
  await checkA11y(page)
  await page.getByRole('button', { name: 'この質問で相談する', exact: true }).click()
  await expect(page.locator('.plan-open')).toHaveCount(2)
  await expect(page.locator('[data-topic=designation]')).toBeVisible()
})

// Repeated fragment changes on one page can stop updating navigation in
// WebKit. Open each fixed-size group in a new page, and check both the
// shareable URL and the record for every option, including group boundaries.
const perPage = 80
for (let start = 0; start < capture.rows.length; start += perPage) {
  const group = capture.rows.slice(start, start + perPage)
  test(`相談の切替と記録の一致 (${start + 1}〜${start + group.length})`, async ({ page }) => {
    test.setTimeout(160000)
    await page.setViewportSize({ width: 320, height: 715 })
    await page.goto('./#results/compound/' + (start === 0 ? 'blocked' : 'pay-gift'))
    const select = page.getByRole('combobox', { name: '再現する相談例' })
    await expect(select.locator('option')).toHaveCount(capture.rows.length)
    for (const row of group) {
      await select.selectOption(row.id)
      await expect(page).toHaveURL((url) => url.hash === '#results/compound/' + row.id)
      await expect(page.locator('.journey-record .hash')).toContainText(row.sha256)
      await expect(page.locator('.journey-topic')).toHaveCount(row.turns.length)
      await expect(page.locator('.journey-status')).toContainText('質問順・判定・根拠が一致')
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      ).toBeLessThanOrEqual(0)
    }
  })
}
