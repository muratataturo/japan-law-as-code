import { readFile } from 'node:fs/promises'
import { test, expect, type Page } from '@playwright/test'
import { ask, choose, check, fit, reply, saved } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import { verifyLinked } from '../src/consult/plan/family-record.ts'
import { engineId, consultId } from '../scripts/engine-id.ts'

const result = (p: Page) => p.getByRole('region', { name: '賃金日額から給付額までの内訳' })
const end = (p: Page) => p.getByRole('button', { name: '相談のまとめを見る' }).click()
test.beforeEach(({ page }) => page.setDefaultTimeout(10000))
test('失業保険だけなら、額・日数・資格・書類のどれを調べたいか選べる', async ({ page }) => {
  await ask(page, '失業保険について教えて', 320)
  await expect(page.getByRole('heading', { name: /失業したときの給付について/ })).toBeVisible()
  await fit(page)
  await checkA11y(page)
  await page.getByRole('button', { name: /1日いくらか/ }).click()
  await choose(page, '対象の月給が6か月とも同じ')
  await choose(page, '35歳')
  await expect(page.locator('#consult-reply')).toHaveAttribute('placeholder', '例　30万円')
  await choose(page, '30万円')
  await check(page, '基本手当の試算は1日6,307円')
  await expect(result(page)).toContainText('10,000円')
  await checkA11y(page)
})
test('月給が1回だけ書かれたら、期間の同額を確認してから使う', async ({ page }) => {
  await ask(page, '離職時35歳、月給30万円。失業手当はいくら？')
  await expect(page.locator('.ask-read')).toContainText('月給（1か月分）')
  await expect(page.getByRole('heading', { name: /対象の6か月とも同じ/ })).toBeVisible()
  await expect(page.locator('.ask-options button').first()).toContainText('はい、6か月とも同じ月給')
  await fit(page)
  await reply(page, 'はい')
  await check(page, '基本手当の試算は1日6,307円')
  const log = await saved(page)
  expect(log.facts).toEqual({ basicAge: 35, basis: 'month', monthlyWage: 300000 })
  expect(log.decision.values).toMatchObject({ sixTotal: 1800000, usedWage: 10000, jobDaily: 6307 })
})
test('月給が違えば仮入力の30万円を破棄。月給制の6か月分の総額に切り替える', async ({ page }) => {
  await ask(page, '月給30万円でした。失業保険いくら？47歳で離職')
  await choose(page, /月によって違う/)
  await expect(page.getByRole('heading', { name: /賃金の合計/ })).toBeVisible()
  await choose(page, '150万円')
  await check(page, '基本手当の試算は1日5,775円')
  const log = await saved(page)
  expect(log.facts).toEqual({ basis: 'six', basicAge: 47, sixWages: 1500000 })
})
test('厚労省の例をスマホで再現。上限と基本手当日額を記録から照合', async ({ page }) => {
  await ask(page, '離職時29歳、賃金日額17,000円。基本手当の日額は？', 320)
  await check(page, '基本手当の試算は1日7,450円')
  const card = result(page)
  await expect(card.locator('.basic-limit')).toContainText('17,000円')
  await expect(card.locator('.basic-bar b')).toHaveText(['14,900円', '7,450円'])
  await card.locator('summary').click()
  await expect(card.locator('details')).toContainText('50％')
  await fit(page)
  await checkA11y(page)
  const log = await saved(page)
  expect(log.decision.values).toEqual({ rawWage: 17000, usedWage: 14900, wageLimit: 14900, jobDaily: 7450 })
  expect(log.decision.refs).toEqual(
    expect.arrayContaining(['employment.16.1', 'employment.17.4', 'employment.18.1']),
  )
})
test('時給部分の最低保障では高い方、60歳台の二式では低い方。両方を320pxで表示', async ({ page }) => {
  await ask(
    page,
    'フルタイムで月給と日給、6か月の賃金総額120万円、うち月給部分60万円。労働日数100日。離職時63歳。基本手当を試算して',
    320,
  )
  await check(page, '基本手当の試算は1日5,211円')
  const card = result(page)
  await expect(card.locator('.basic-chosen dd')).toHaveText(['7,533円採用', '5,211円採用'])
  await expect(card.locator('.basic-comp-title small')).toHaveText(['高い方を使う', '低い方を使う'])
  await card.locator('summary').click()
  await fit(page)
  await checkA11y(page)
  const log = await saved(page)
  expect(log.decision.values).toMatchObject({
    rawWage: 7533,
    guaranteedWage: 7533,
    standardWage: 6666,
    firstDaily: 5211,
    secondDaily: 5224,
    jobDaily: 5211,
  })
})
test('二つの計算結果が円表示で一致したら詳細を開いて端数の比較を確認できる', async ({ page }) => {
  await ask(page, '60歳で退職、賃金日額7,589円。失業保険はいくら？', 1060)
  await check(page, '基本手当の試算は1日5,227円')
  await expect(result(page).locator('.basic-comp-title')).toContainText('円表示は同額')
  await result(page).locator('summary').focus()
  await page.keyboard.press('Enter')
  await expect(result(page).getByText(/②を採り/)).toBeVisible()
  await fit(page)
})
test('資格者証や上限を尋ねるときは、本人の給与や年齢の入力を求めない', async ({ page }) => {
  await ask(page, '受給資格者証の14欄と19欄って何？', 320)
  await expect(page.getByText('14欄は賃金日額', { exact: true }).first()).toBeVisible()
  await expect(page.getByText('19欄は基本手当日額', { exact: true }).first()).toBeVisible()
  await expect(result(page)).toHaveCount(0)
  await fit(page)
  await checkA11y(page)
  await ask(page, '失業給付の日額の上限と下限は？', 320)
  await expect(page.getByText('基本手当日額の上限と下限', { exact: true }).first()).toBeVisible()
  const table = page.getByRole('table', { name: /離職時の年齢別/ })
  await expect(table.locator('tbody td:last-child')).toHaveText(['7,450円', '8,270円', '9,110円', '7,830円'])
  await expect(table.locator('tfoot td')).toHaveText(['2,411円', '2,562円'])
  await checkA11y(page)
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await fit(page)
})
test('給与年収5,000万円と基本手当日額の賃金を別々に扱う', async ({ page }) => {
  await ask(page, '年収5000万のそれぞれの税金と失業手当はいくら？月給30万円、離職時35歳', 390)
  await page.locator('[data-topic=salary]').first().click()
  await page.getByRole('button', { name: 'この例で試算する', exact: true }).click()
  await expect(page.locator('.tax-total h2')).toContainText('21,989,856')
  await page.locator('.plan-switch').click()
  await page.locator('[data-topic=jobdaily]').first().click()
  await choose(page, /はい、6か月とも同じ月給/)
  await check(page, '基本手当の試算は1日6,307円')
  await fit(page)
})
test('試算が資格者証の金額と一致すると確認してから再就職手当に引き継ぎ、変更履歴を検証する', async ({
  page,
}) => {
  await ask(
    page,
    '40歳で会社を辞めた、賃金日額5,000円。基本手当と再就職手当の金額は？所定90日、残り90日',
    390,
  )
  await page.locator('[data-topic=jobdaily]').first().click()
  await check(page, '基本手当の試算は1日4,000円')
  await end(page)
  await page.locator('[data-topic=rejob]').first().click()
  await expect(page.locator('.plan-offer')).toHaveCount(0)
  await choose(page, /ほかの条件を満たす前提で金額を試算/)
  const offer = page.locator('.plan-offer')
  await expect(offer).toContainText('受給資格者証19欄')
  await expect(offer).toContainText('4,000円')
  await expect(page.locator('#consult-reply')).toHaveAttribute('placeholder', '例　4,000円')
  await fit(page)
  await checkA11y(page)
  await offer.getByRole('button', { name: '資格者証と一致した日額を使う' }).click()
  await check(page, '再就職手当の試算は252,000円')
  await end(page)
  await page.locator('.consult-record > summary').click()
  const pending = page.waitForEvent('download')
  await page.getByRole('button', { name: '相談ログを保存', exact: true }).click()
  const savedRecord = JSON.parse(await readFile(await (await pending).path(), 'utf8'))
  expect(savedRecord.inputs.find((entry: { id: string }) => entry.id === 'rejob').origins).toEqual({
    jobDaily: { from: 'jobdaily', kind: 'result' },
  })
  expect(await verifyLinked(savedRecord, engineId, consultId)).toBe('match')
})
test('事例集では計算不能・保留なら棒を描かず、未入力の質問に直接移動できる', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 822 })
  await page.goto('./#case/jobdaily-no-age')
  await expect(result(page)).toHaveCount(0)
  await expect(page.locator('.complete-figure button')).toHaveText(['受給資格に係る離職時の年齢'])
  await page.goto('./#case/jobdaily-age-time')
  await expect(result(page)).toHaveCount(0)
  await page.goto('./#case/jobdaily-oneoff')
  await expect(result(page)).toContainText('1日相当額')
  await fit(page)
})
