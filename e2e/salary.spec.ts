import { expect, test, type Page } from '@playwright/test'
import { checkA11y } from './support.ts'

const sentence = '年収5000万のそれぞれの税金について教えて'
const click = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()
const fact = (page: Page, id: string) => page.locator('[data-fact="' + id + '"]')
async function ask(page: Page, text: string) {
  const field = page.locator('#consult-input')
  await field.fill(text)
  await field.press('Enter')
}

test('年収の質問を4税に展開し、円額・控除・計算過程・所得税ログを行き来できる', async ({ page }) => {
  test.setTimeout(120_000)
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('./#ask')
  await ask(page, sentence)
  await expect(fact(page, 'gross')).toContainText('5,000万円')
  await expect(page.locator('.salary-fast')).toContainText('0円と仮定')
  await expect(page.locator('.tax-total')).toHaveCount(0)
  await expect
    .poll(() =>
      page
        .locator('.salary-fast button')
        .evaluate(
          (el) =>
            el.getBoundingClientRect().bottom <= document.querySelector('.rail')!.getBoundingClientRect().top,
        ),
    )
    .toBe(true)
  await checkA11y(page)
  await click(page, 'この例で試算する')
  await expect(page.locator('.tax-total h2')).toContainText('21,989,856')
  await expect(page.locator('.tax-entry dt')).toHaveText(['所得税', '復興特別所得税', '住民税', '森林環境税'])
  await expect(page.locator('.tax-entry dd:first-of-type')).toHaveText([
    '16,826,500円',
    '353,356円',
    '4,809,000円',
    '1,000円',
  ])
  await expect(page.locator('.tax-notice a')).toHaveAttribute('href', /nta\.go\.jp.*1900/)
  await click(page, '控除額を変更')
  await expect(page.locator('.tax-total')).toHaveCount(0)
  await expect(page.locator('.ask-options button', { hasText: '150万円' })).toHaveCount(1)
  await page.locator('#consult-reply').fill('百五十万円でした')
  await click(page, '回答する')
  await expect(fact(page, 'insurance')).toContainText('150万円')
  await click(page, 'この条件で試算する')
  await expect(page.locator('.tax-total h2')).toContainText('21,150,681')
  await expect(page.locator('.tax-balance')).toContainText('27,349,319円')
  await page.locator('summary', { hasText: '社会保険料を変えて比べる' }).click()
  await expect(page.locator('tr.current td')).toHaveText('21,150,681円')
  await page.locator('summary', { hasText: '計算手順と根拠を確認' }).click()
  await expect(page.locator('.tax-flow li').first()).toContainText('48,050,000円')
  await expect(page.locator('.tax-flow li:not(:has(a))')).toHaveCount(0)
  await expect(page.locator('.tax-flow a[href*="city.taito.lg.jp"]').first()).toBeVisible()
  const source = page.locator('.salary-result .consult-review')
  await source.getByRole('button', { name: '台東区の資料を再確認した記録' }).click()
  await expect(source.locator('.review-sheet')).toHaveCount(2)
  await expect(source).toContainText('試算に使う本文は一致')
  await expect(source).toContainText('「よくある質問」3件の掲載順')
  await expect(source).toContainText('HTML全体のSHA-256も3版すべてで一致')
  await expect(source.locator('a[href*="city.taito.lg.jp"]')).toHaveCount(2)
  await expect(source.getByRole('link', { name: '照合方法と注意点' })).toHaveAttribute(
    'href',
    /\/data\/consult-reference-review\.md$/,
  )
  await expect(source.locator('code')).toHaveText([
    '6a38f0442495',
    '206dec9ff6d8',
    '7f2dbb915f6c',
    '768a8f32ae37',
    '6ce62106ef6c',
    'a8be422339d3',
  ])
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await checkA11y(page)
  await click(page, '所得税の税率別計算とログ')
  await expect(page.locator('#fact-taxable')).toHaveValue('46550000')
  await page.getByRole('link', { name: '相談に戻る' }).click()
  await expect(page.locator('.tax-total h2')).toContainText('21,150,681')
})

test('標準の聞き取りは地域の保留・対象外の扶養・非課税境界を区別する', async ({ page }) => {
  await page.goto('./#ask')
  await ask(page, sentence)
  await click(page, '給与のみ・扶養やほかの控除なし')
  await click(page, '150万円')
  await click(page, '地域の税額は保留する')
  await click(page, 'この条件で試算する')
  await expect(page.locator('.tax-total')).toContainText('小計')
  await expect(page.locator('.tax-total')).toContainText('16,490,681')
  await expect(page.locator('.salary-result .consult-review')).toHaveCount(0)
  await expect(page.locator('.tax-entry dd span')).toHaveText(['保留', '保留'])
  await expect(page.locator('.tax-balance')).toHaveCount(0)
  await click(page, '新しい相談')
  await ask(page, '年収5000万円で扶養と住宅ローン控除があります。住民税は？')
  await expect(page.locator('.salary-fast')).toHaveCount(0)
  await expect(page.locator('.plan-notices')).toContainText('反映できません')
  await click(page, '別の年・事業所得・扶養などがある')
  await expect(page.locator('.ask-result')).toContainText('個別確認')
  await expect(page.locator('.tax-total')).toHaveCount(0)
  await click(page, '新しい相談')
  await ask(page, '年収119万0001円、社会保険料控除30万円の税金は？')
  await click(page, 'この例で試算する')
  await page.locator('summary', { hasText: '社会保険料を変えて比べる' }).click()
  await expect(page.locator('.tax-fold tbody')).toContainText('地域分は保留')
  await expect(page.locator('.salary-result')).not.toContainText('NaN')
})

test('候補から試す場合も金額が複数ある場合も、不明な社会保険料を勝手に埋めない', async ({ page }) => {
  await page.goto('./#ask')
  await page.locator('.sample-teal').click()
  await expect(fact(page, 'gross')).toContainText('5,000万円')
  await click(page, '新しい相談')
  await ask(page, '年収5000万か6000万で税金は？')
  await expect(page.locator('.salary-fast')).toHaveCount(0)
  await click(page, '給与のみ・扶養やほかの控除なし')
  await expect(fact(page, 'gross')).toHaveAttribute('aria-current', 'step')
  await page.locator('#consult-reply').fill('五千万円')
  await click(page, '回答する')
  await click(page, 'わからないので後で答える')
  await click(page, '東京都台東区を例に含める')
  await expect(page.locator('.ask-body h2')).toContainText('未回答')
  await expect(fact(page, 'insurance')).toContainText('あとで回答')
  await expect(page.locator('.tax-total')).toHaveCount(0)
})
