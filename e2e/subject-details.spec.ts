import { test, expect, type Page } from '@playwright/test'
import { checkA11y } from './support.ts'
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
async function start(page: Page, q: string, width: number, height: number) {
  await page.setViewportSize({ width, height })
  await page.goto('./#ask')
  const input = page.locator('#consult-input')
  await input.fill(q)
  await input.press('Enter')
}
async function checkWidth(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  expect(
    await page
      .locator('.with-subject button,.detail-next,.detail-preview')
      .evaluateAll((nodes) => nodes.filter((n) => n.scrollWidth > n.clientWidth + 2).map((n) => n.className)),
  ).toEqual([])
}

test('保険料の制度を聞き、候補を補足・編集・取り消しできる。決定後に根拠から選び直す', async ({ page }) => {
  const q = '保険料の支払いは口座引落しにできますか？'
  await start(page, q, 320, 655)
  await expect(page.locator('.ask-body h2')).toHaveText('どの保険料についてですか？')
  await expect(page.getByRole('group', { name: '補足の候補' }).getByRole('button')).toHaveCount(6)
  await expect(page.locator('.guide')).toHaveCount(0)
  const pension = button(page, '国民年金')
  const next = button(page, '補足して続ける')
  await expect(next).toBeDisabled()
  await pension.click()
  await expect(page.locator('.detail-preview')).toContainText(q)
  await expect(pension).toHaveAttribute('aria-pressed', 'true')
  await expect
    .poll(() =>
      next.evaluate(
        (el) =>
          el.getBoundingClientRect().bottom <= document.querySelector('.rail')!.getBoundingClientRect().top,
      ),
    )
    .toBe(true)
  await checkWidth(page)
  await checkA11y(page)
  await button(page, '補足を編集').click()
  const input = page.getByLabel('保険の種類')
  await expect(input).toBeFocused()
  await expect(input).toHaveValue('国民年金保険料')
  await input.fill('保険料')
  await expect(next).toBeDisabled()
  await expect(input).toHaveAttribute('aria-invalid', 'true')
  await pension.click()
  await pension.click()
  await expect(input).toHaveValue('')
  await expect(page.locator('.detail-preview')).toHaveCount(0)
  await input.fill('国民年金保険料')
  await next.click()
  await expect(page.locator('.guide').first()).toContainText('口座振替')
  await expect(page.locator('.guide').first()).toContainText('日本年金機構')
  await button(page, '前提を選び直す').click()
  await expect(input).toHaveValue('')
  await expect(next).toBeDisabled()
  await checkWidth(page)
})
test('年収、支払いの対象、講習名を別々に聞いて、補足後も元の試算に戻れる', async ({ page }) => {
  await start(
    page,
    '給与年収5000万円のそれぞれの税金は？保険料の納め方は？オンライン講習の時期は？',
    1254,
    861,
  )
  const list = page.getByRole('group', { name: '別件の切り替え' }).getByRole('button')
  await expect(list).toHaveCount(3)
  await expect(list.nth(1)).toContainText('補足待ち')
  await expect(list.last()).toContainText('補足待ち')
  await button(page, 'この例で試算する').click()
  await expect(page.locator('.tax-total h2')).toContainText('21,989,856')
  await list.nth(1).click()
  await button(page, '国民年金').click()
  await button(page, '補足して続ける').click()
  await expect(page.locator('.guide').first()).toContainText('国民年金保険料')
  await expect(page.locator('.ask-body').first()).not.toContainText('5,000万円')
  await list.last().click()
  await expect(page.locator('.ask-body h2')).toHaveText('どの講習を受ける予定ですか？')
  await button(page, '運転免許の更新').click()
  await expect(page.locator('.detail-preview')).not.toContainText(/年収|保険料/)
  await expect(page.locator('.detail-preview')).toContainText('運転免許の更新時講習')
  await checkWidth(page)
  await list.first().click()
  await expect(page.locator('.tax-total h2')).toContainText('21,989,856')
  await expect(page.locator('.tax-entry dt')).toHaveText(['所得税', '復興特別所得税', '住民税', '森林環境税'])
})
test('所得税の督促・介護保険料の滞納を案内し、未対応の支払いに選び直すと計算を出さず書き足せる', async ({
  page,
}) => {
  const q = '払わないままだとどうなるの？'
  await start(page, q, 390, 795)
  await button(page, '所得税').click()
  await button(page, '補足して続ける').click()
  await expect(page.locator('.guide')).toHaveCount(1)
  await expect(page.locator('.guide')).toContainText('所轄税務署')
  await expect(page.locator('.guide')).toContainText('延滞税')
  await expect(page.locator('.tax-total,.ask-facts')).toHaveCount(0)
  await button(page, '前提を選び直す').click()
  await button(page, '介護保険料').click()
  await button(page, '補足して続ける').click()
  await expect(page.locator('[data-guide=care-unpaid]')).toContainText('市区町村の介護保険窓口')
  await expect(page.locator('.guide')).toHaveCount(1)
  await expect(page.locator('.tax-total,.ask-facts')).toHaveCount(0)
  await button(page, '前提を選び直す').click()
  await page.getByLabel('支払いの対象').fill('賃貸倉庫の利用料')
  await button(page, '補足して続ける').click()
  await expect(page.getByLabel('追加で確認すること')).toContainText('督促')
  await expect(page.locator('.tax-total,.ask-facts')).toHaveCount(0)
  await expect(button(page, '相談文をコピー')).toBeVisible()
  await checkA11y(page)
  await checkWidth(page)
  await button(page, '質問に書き足す').click()
  await expect(page.locator('#consult-input')).toHaveValue('賃貸倉庫の利用料について、\n' + q)
})
