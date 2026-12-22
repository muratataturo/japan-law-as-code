import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { checkA11y } from './support.ts'

const root = './#results/unknown/fourth'
const row = '.fresh-entry.raised'
async function fits(page: Page) {
  await expect(page.locator('.fresh-title input')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
}
test('第4回で誤開始と取りこぼしを分けて調べ、照合用の結果を保存できる', async ({ page }) => {
  test.setTimeout(90000)
  await page.setViewportSize({ width: 1340, height: 910 })
  await page.goto('./#results/unknown/third')
  await page.getByRole('link', { name: /第4回 135問/ }).click()
  await expect(page.locator('.fresh-metrics .fresh-ratio b')).toHaveText(['3', '25', '5'])
  await page.getByText('分母と評価方法を確認').click()
  await expect(page.locator('.fresh-method table')).toBeVisible()
  await page.getByRole('button', { name: /誤開始/ }).click()
  await expect(page.locator('.fresh-count [role=status]')).toContainText('25件')
  await page.locator('.fresh-title input').fill('city-64')
  await expect(page.locator('.fresh-count [role=status]')).toContainText('1件中')
  await page.locator('.fresh-entry h3 button').click()
  const chosen = page.locator(row)
  await expect(chosen.getByRole('link', { name: 'この記録' })).toHaveAttribute(
    'href',
    /#results\/unknown\/fourth\/city\/city-64$/,
  )
  const download = page.waitForEvent('download')
  await chosen.getByRole('button', { name: '記録を保存' }).click()
  const data = JSON.parse(await readFile(await (await download).path(), 'utf8'))
  expect(data.format).toBe('jp-law-ask-fourth-item/v1')
  expect(data.observation.id).toBe('city-64')
  expect(data.observation.question).toBeUndefined()
  await page.locator('.fresh-title input').fill('')
  await page.getByRole('button', { name: /判定不足/ }).click()
  await expect(page.locator('.fresh-count [role=status]')).toContainText('2件')
  await page.getByRole('button', { name: /夜間勤務/ }).click()
  await expect(chosen).toContainText(/深夜帯.*深夜に該当.*未取得/)
  await fits(page)
  await checkA11y(page)
})
test('交通安全の内訳と合成設問から、原問別の不足した案内や出典に戻れる', async ({ page }) => {
  test.setTimeout(90000)
  await page.setViewportSize({ width: 320, height: 730 })
  await page.goto(root)
  const select = page.getByRole('combobox', { name: '設問群' })
  await select.selectOption('traffic')
  await expect(page.locator('.fresh-metrics .fresh-ratio b')).toHaveText(['2', '1', '2'])
  await fits(page)
  await page.getByRole('link', { name: /駐輪の例/ }).click()
  const chosen = page.locator(row)
  await expect(chosen).toContainText('cycle-7')
  await fits(page)
  await page.goto(root + '/two/two-labour-29-cycle-2')
  await expect(chosen).toContainText('判定 一致')
  await expect(chosen.locator('.fresh-parts a')).toHaveCount(2)
  await fits(page)
  await chosen.locator('.fresh-parts a').nth(1).click()
  await expect(chosen).toContainText('cycle-2')
  await chosen.locator('summary').filter({ hasText: '不足した案内' }).click()
  await expect(chosen.locator('details[open] a').first()).toBeVisible()
  await fits(page)
  await checkA11y(page)
})
