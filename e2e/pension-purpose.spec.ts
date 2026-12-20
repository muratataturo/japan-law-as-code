import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { checkA11y } from './support.ts'

async function submit(page: Page, q: string) {
  await page.goto('./#ask')
  const input = page.locator('#consult-input')
  await input.fill(q)
  await input.press('Enter')
}
const fits = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)

test('転職で第3号が継続する場合と外れる場合を両方示し、共済の例外・条文・届出先を開ける', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 760 })
  await submit(page, '妻が転職しました。夫の私も国民年金の届出が必要ですか？')
  const guide = page.locator('.guide-brief')
  await expect(guide.locator(':scope > p')).toContainText('途切れず')
  await expect(guide.locator(':scope > p')).toContainText('市区町村')
  await expect(page.locator('main')).toContainText('被扶養配偶者')
  await guide.locator('summary').press('Enter')
  await expect(guide.getByText(/共済組合等への転職/)).toBeVisible()
  await expect(guide.getByRole('link', { name: /国民年金法 第12条/ })).toHaveAttribute(
    'href',
    '#laws/text/pension/12',
  )
  await expect(guide.getByRole('link', { name: /日本年金機構/ })).toHaveCount(3)
  await fits(page)
  await checkA11y(page)
})
test('納め方の根拠を確認・保存しても年収5000万円の読み取りを保ち、そのまま試算する', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 824 })
  await submit(page, '年収5000万のそれぞれの税金と国民年金の保険料の納め方を教えて')
  const guide = page.locator('.guide-brief')
  const fast = page.getByRole('button', { name: 'この例で試算する' })
  await expect(guide.locator(':scope > p')).toContainText('コンビニ')
  await expect(fast).toBeInViewport()
  await guide.locator('summary').click()
  await expect(guide.getByText(/ペイジー/)).toBeVisible()
  const save = page.waitForEvent('download')
  await guide.getByRole('button', { name: '案内と根拠を保存' }).click()
  const file = await save
  expect(file.suggestedFilename()).toBe('guide-pension-payment.json')
  const content = await readFile(await file.path(), 'utf-8')
  expect(content).not.toContain('5000万')
  expect(content).not.toContain('50000000')
  expect(JSON.parse(content).sources).toHaveLength(2)
  await guide.locator('summary').click()
  await expect(page.locator('main')).toContainText('5,000万円')
  await fits(page)
  await fast.click()
  const result = page.locator('.salary-result')
  await expect(result).toContainText('所得税')
  await expect(result).toContainText('住民税')
  await fits(page)
  await checkA11y(page)
})
test('短時間の勤務と海外居住を国内の常用従業員や第1号の質問にしない', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 })
  await submit(page, '週22時間のパートでも厚生年金に入れますか')
  const guide = page.locator('.guide[open]')
  await expect(guide).toContainText('4分の3')
  await expect(guide).toContainText('2026年10月')
  await expect(guide).toContainText('減額特例許可')
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await fits(page)
  await page.reload()
  await submit(page, '海外在住でも国民年金に入れる？')
  await expect(guide).toContainText('任意加入')
  await expect(guide).toContainText('日本国籍')
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await fits(page)
})
