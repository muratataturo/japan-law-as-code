import { expect, test, type Page } from '@playwright/test'
import { checkA11y } from './support.ts'
import { readFile } from 'node:fs/promises'

test.use({ viewport: { width: 320, height: 760 }, reducedMotion: 'reduce' })
async function submit(page: Page, q: string) {
  await page.goto('./#ask')
  const input = page.locator('#consult-input')
  await input.fill(q)
  await input.press('Enter')
}
const fits = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)

test('海外居住の本人に国内の給与の試算を提示せず、区分と課税対象の根拠を表示', async ({ page }) => {
  await submit(page, '非居住者です。年収5000万円の税金は？')
  const guide = page.locator('.guide[open]')
  await expect(guide).toContainText('国内源泉所得')
  await expect(guide.getByRole('link', { name: /第161条/ })).toHaveAttribute('href', '#laws/text/income/161')
  await expect(page.locator('.salary-fast, .salary-result, #consult-reply')).toHaveCount(0)
  await expect(page.locator('main')).toContainText('居住者を前提とする試算は使えません')
  await fits(page)
  await checkA11y(page)
  await page.reload()
  await submit(page, '妻は非居住者です。私は日本に住む会社員で年収5000万円。税金は？')
  await expect(page.locator('.ask')).toContainText('5,000万円')
  await expect(page.locator('main')).toContainText('どの条件で試算')
  await fits(page)
})

test('甥の事例でも続柄を聞き返し、確認後だけ計算。放棄がある場合は事例の参照まで', async ({ page }) => {
  await submit(page, '甥は相続税法第18条（相続税額の加算）の適用がない？')
  await expect(page.locator('.guide-brief')).toContainText('兄弟姉妹に代わって')
  await expect(page.getByText(/質問で指定した条文を読む/)).toContainText('1件')
  await page.locator('.guide-brief summary').click()
  await expect(page.getByRole('link', { name: /国税庁.*一親等/ })).toHaveAttribute(
    'href',
    /sozoku\/07\/02.htm$/,
  )
  await page.getByRole('button', { name: /続柄・代襲の有無が確定/ }).click()
  await expect(page.locator('main')).toContainText('財産を取得した方の続柄')
  await page.getByRole('button', { name: /兄弟姉妹、甥・姪/ }).click()
  await page.getByRole('button', { name: 'この条件で判定する', exact: true }).click()
  await expect(page.locator('.ask-result h2')).toHaveText('2割加算の対象です')
  await fits(page)
  await page.reload()
  await submit(
    page,
    '代襲する孫が相続を放棄し遺贈で財産を取得しました。この場合、相続税額の加算は適用されますか？',
  )
  await expect(page.locator('.guide[open]')).toContainText('相続放棄後に遺贈')
  await expect(page.locator('#consult-reply,.ask-result')).toHaveCount(0)
  await fits(page)
})

test('出産手当金の税の相談には日額の入力を求めず、4条と出典を持つ記録を保存', async ({ page }) => {
  await submit(page, '妻の出産手当金と出産育児一時金は配偶者控除の合計所得金額に含める？')
  const card = page.locator('.guide[open]')
  await expect(card).toContainText('非課税')
  await expect(card).toContainText('合計所得金額には含めません')
  await expect(card.getByRole('link', { name: /健康保険法 第62条/ })).toHaveAttribute(
    'href',
    '#laws/text/health/62',
  )
  await expect(page.locator('#consult-reply,.plan-open')).toHaveCount(0)
  const download = page.waitForEvent('download')
  await card.getByRole('button', { name: '案内と根拠を保存' }).click()
  const data = await readFile(await (await download).path(), 'utf8')
  expect(data).not.toContain('妻の出産手当金')
  expect(JSON.parse(data).references).toHaveLength(4)
  expect(JSON.parse(data).sources[0].url).toContain('1191_qa.htm')
  await fits(page)
  await checkA11y(page)
  await page.reload()
  await submit(page, '出産手当金の日額はいくら？配偶者控除の所得には入りますか？')
  await expect(page.locator('.guide-brief')).toContainText('非課税')
  await expect(page.locator('main')).toContainText('標準報酬月額')
  await fits(page)
})
