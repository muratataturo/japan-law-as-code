import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { checkA11y } from './support.ts'

async function ask(page: Page, question: string) {
  await page.goto('./#ask')
  await page.locator('#consult-input').fill(question)
  await page.locator('#consult-input').press('Enter')
}
async function fits(page: Page) {
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
    .toBeLessThanOrEqual(0)
}
test('特許の出願審査と一般の不服申立てを区別し、出典の掲載箇所を改変した記録を履歴で拒む', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 765 })
  await ask(page, '特許の出願審査請求と早期審査を同時に申し込めますか')
  const card = page.locator('.guide[open]')
  await expect(card).toHaveCount(1)
  await expect(card).toContainText('同時に申請できます')
  await expect(card).toContainText('未照合')
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await expect(card.getByRole('link', { name: /問7・問78/ })).toHaveAttribute('href', /www\.jpo\.go\.jp/)
  await fits(page)
  await checkA11y(page)
  const saved = page.waitForEvent('download')
  await card.getByRole('button', { name: '案内と根拠を保存' }).click()
  const path = await (await saved).path()
  const raw = await readFile(path, 'utf8')
  expect(raw).not.toContain('同時に申し込めますか')
  expect(raw).not.toContain('sha256')
  const row = JSON.parse(raw)
  expect(row.sources).toHaveLength(2)
  expect(row.sources[0].verification).toBe('location')
  await card.getByRole('link', { name: '履歴でJSONを照合' }).click()
  const input = page.locator('input[type=file]')
  await input.setInputFiles(path)
  const view = page.locator('.import-result')
  await expect(view).toContainText('配信ファイルは未照合です')
  await expect(view).toContainText('問7・問78')
  await fits(page)
  row.sources[0].locator = '問101'
  await input.setInputFiles({
    name: 'edit.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(row)),
  })
  await expect(view).toContainText('再現できません')
  await expect(view).not.toContainText('問101')
  await expect(view.locator('a')).toHaveCount(0)
})
test('不服申立てと別件の相談を行き来しても、年金の案内と国税の案内を混ぜない', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await ask(
    page,
    '年金が不支給になりました。審査請求はいつまで？別件で、税務署長の処分通知が来ました。審査請求はいつまで？',
  )
  const card = page.locator('.guide[open]')
  await expect(card).toHaveCount(1)
  await expect(card).toContainText('社会保険審査官')
  await expect(card).not.toContainText('国税不服審判所')
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  const tabs = page.getByRole('group', { name: '別件の切り替え' }).getByRole('button')
  await tabs.last().click()
  await expect(card).toHaveCount(1)
  await expect(card).toContainText('国税不服審判所')
  await expect(card).not.toContainText('社会保険審査官')
  await expect(page.locator('[data-fact]')).toHaveCount(0)
  await fits(page)
  await checkA11y(page)
  await tabs.first().click()
  await expect(card).toContainText('社会保険審査官')
})
test('審査請求書をどこにいつまでに出すか聞くと、一般の計算と根拠の条文が両方見える', async ({ page }) => {
  await ask(page, '行政処分への審査請求書の提出期限と提出先は？')
  const card = page.locator('.guide')
  await expect(card).toHaveCount(1)
  await expect(page.locator('.ask')).toContainText('3か月')
  await expect(page.locator('.ask')).toContainText('処分通知書')
  const target = card.locator('[href="#laws/text/appeals/82/1"]')
  if (!(await target.isVisible())) await card.locator('summary').click()
  await expect(target).toBeVisible()
  await fits(page)
  await target.click()
  await expect(page).toHaveURL(/#laws\/text\/appeals\/82\/1$/)
  await expect(page.locator('main')).toContainText('教示')
})
