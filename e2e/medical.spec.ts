import { test, expect, type Page } from '@playwright/test'
import { checkA11y } from './support.ts'
async function ask(page: Page, q: string) {
  await page.goto('./#ask')
  await page.locator('#consult-input').fill(q)
  await page.locator('#consult-input').press('Enter')
}
async function fit(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
}
test('出産に伴う2つの給付の金額と日数を区別し、政令の基本額まで辿れる', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 690 })
  await page.goto('./#ask')
  await page.getByRole('button', { name: 'ほかの質問例を見る' }).click()
  await page.locator('.ask-samples button').filter({ hasText: '出産の一時金と手当金' }).click()
  const once = page.locator('[data-overview=baby]')
  await expect(once.locator('strong').filter({ hasText: '48万8,000円' })).toBeVisible()
  await expect(page.locator('[data-overview=maternity]')).toContainText('42日')
  await expect(page.locator('[data-overview=maternity] strong').filter({ hasText: '3分の2' })).toBeVisible()
  await fit(page)
  await checkA11y(page)
  await once.locator('.note-sources summary').click()
  await once.locator('.topic-links button').filter({ hasText: '第36条第1項' }).click()
  const dlg = page.getByRole('dialog')
  await expect(dlg).toContainText('四十八万八千円')
  await fit(page)
})
test('年収5,000万円の税と児童手当。給与試算と認定人数を分けて聞く', async ({ page }) => {
  await page.setViewportSize({ width: 385, height: 790 })
  await ask(page, '年収5000万のそれぞれの税金と児童手当の月額を知りたい。')
  await expect(page.locator('[data-overview=childamount]')).toContainText('30,000円')
  await expect(page.locator('.plan-open')).toHaveCount(2)
  await expect(page.locator('[data-overview=salary]')).toContainText('住民税')
  await page.locator('.plan-open[data-topic=childamount]').click()
  await page.locator('.ask-options button').filter({ hasText: '認定人数を確認済み' }).click()
  await expect(page.locator('.ask-options button').filter({ hasText: '2人' })).toBeVisible()
  await page.locator('.ask-options button').filter({ hasText: '2人' }).click()
  await page.locator('.ask-options button').filter({ hasText: '1人' }).click()
  await page.locator('.ask-options button').filter({ hasText: '0人' }).click()
  const confirm = page.getByRole('button', { name: 'この条件で判定する' })
  await expect(confirm).toBeVisible()
  await expect(page.locator('.ask-result')).toHaveCount(0)
  await confirm.click()
  await expect(page.getByText(/55,000円/).first()).toBeVisible()
  await fit(page)
})
test('児童手当の口座や書類について金額を答えず、固定した公的窓口へ案内する', async ({ page }) => {
  await ask(page, '児童手当の振り込み口座を変えたい')
  await expect(
    page.locator('a[href*="cfa.go.jp/policies/kokoseido/jidouteate/faq/ippan"]').first(),
  ).toBeVisible()
  await expect(page.locator('.ask-result, .plan-answers,#consult-reply')).toHaveCount(0)
})

test('事例の判定結果で年齢・義務・期間・金額・割合を単位まで確認する', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 770 })
  for (const [id, field, value] of [
    ['childseat-five', '使用義務あり', 'はい'],
    ['blueticket-sixteen', '必要年齢', '16歳'],
    ['jobqual-twelve', '必要な被保険者期間', '12か月'],
    ['pensionfee-eight', '通常の月額', '17,920円'],
    ['suspension-fraction', '基準額', '6,000.6円'],
    ['sick-daily', '手当金の合計', '26,460円'],
    ['childamount-two', '児童手当の月額', '25,000円'],
    ['copay-first', '窓口負担率', '20%'],
  ]) {
    await page.goto('./#case/' + id)
    await expect(
      page.locator('.judgement .values > div').filter({ hasText: field }).locator('b'),
      id,
    ).toHaveText(value)
    await fit(page)
  }
})
