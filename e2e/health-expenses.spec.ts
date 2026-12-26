import { readFile } from 'node:fs/promises'
import { test, expect, type Page } from '@playwright/test'
import { ask, check, choose, fit, reply, saved } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import { verifyLinked } from '../src/consult/plan/family-record.ts'
import { answerMemo } from '../src/consult/plan/memo.ts'
import { engineId, consultId } from '../scripts/engine-id.ts'

const comparison =
  '通常の医療費控除とセルフメディケーション税制を比較したい。総所得金額等300万円、補填後の医療費18万円、対象薬5万円です。'
const board = (p: Page) => p.locator('.plan-board .expense-compare')
const open = (p: Page, id: string) =>
  board(p)
    .locator('[data-expense-choose="' + id + '"]')
    .click()
const end = (p: Page) => p.getByRole('button', { name: '相談のまとめを見る' }).click()
const eligible = (p: Page) => choose(p, /2026年分・自分が支払い/)
const bill = (p: Page) => p.locator('.expense-receipt')
async function download(p: Page, name: string) {
  const pending = p.waitForEvent('download')
  await p.getByRole('button', { name, exact: true }).click()
  return readFile(await (await pending).path(), 'utf8')
}
test.beforeEach(({ page }) => page.setDefaultTimeout(10500))
test('通常と特例の候補を分けて表示し、確認前の差を決めず、確定した比較を記録から再現する', async ({
  page,
}) => {
  await ask(page, comparison, 390)
  await expect(board(page).locator('.expense-draft')).toHaveCount(2)
  await expect(board(page).locator('.expense-draft').first()).toContainText('3,000,000円')
  await expect(board(page).locator('.expense-draft').last()).toContainText('50,000円')
  await expect(board(page)).toHaveAttribute('data-expense', 'open')
  await expect(board(page)).not.toContainText('42,000円')
  await checkA11y(page)
  await open(page, 'medcost')
  await eligible(page)
  await check(page, '通常の医療費控除は80,000円です')
  await end(page)
  await expect(board(page)).not.toContainText('42,000円')
  await expect(board(page).locator('.expense-side strong')).toHaveText(['80,000円'])
  await open(page, 'medotc')
  await choose(page, /本人が対象の健診/)
  await eligible(page)
  await check(page, '特例の医療費控除は38,000円です')
  await end(page)
  await expect(board(page).locator('h3')).toHaveText('通常の控除が42,000円多い')
  await expect(board(page).locator('.expense-track')).toHaveCount(2)
  await expect(board(page).locator('.higher strong')).toHaveText('80,000円')
  await board(page).locator('summary').click()
  await expect(board(page).getByRole('link')).toHaveCount(3)
  await checkA11y(page)
  await page.locator('.consult-record > summary').click()
  await expect(page.locator('.record-view .expense-compare')).toContainText('42,000円')
  const log = JSON.parse(await download(page, '相談ログを保存'))
  expect(await verifyLinked(log, engineId, consultId)).toBe('match')
  expect(log.expense).toMatchObject({ year: 2026, kind: 'compared', larger: 'ordinary', difference: 42000 })
  expect(log.sum).toBeUndefined()
  expect(JSON.stringify(log)).not.toContain(comparison)
  const note = await download(page, '回答メモを保存')
  expect(note).toBe(answerMemo(log))
  expect(note).toContain('https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1131.htm')
  await fit(page)
})
for (const [q, label, title] of [
  [
    '総所得金額等120万円、医療費は年間9万円で補てんなし。通常の医療費控除はいくら？',
    '総所得金額等の5％',
    '通常の医療費控除は30,000円です',
  ],
  [
    '総所得金額等200万円、補てん後の医療費10万円。医療費控除はいくら？',
    '基準額（上限10万円）',
    '通常の医療費控除は0円です',
  ],
]) {
  test('通常の控除の基準額を出す。' + title, async ({ page }) => {
    await ask(page, q, 320)
    await eligible(page)
    await check(page, title)
    await expect(bill(page)).toContainText(label)
    await checkA11y(page)
    const r = await saved(page)
    expect(r.decision.refs).toContain('income.73.1')
    expect(r.reading.some((s: { url: string }) => s.url.endsWith('/1120.htm'))).toBe(true)
  })
}
test('給付を反映した年計を確認してから引き継ぎ、同じ人の総所得金額等だけを聞く', async ({ page }) => {
  await ask(
    page,
    '入院費20万円と入院給付金5万円、ほかの医療費3万円。補てん後の医療費の計算と通常の医療費控除額を試算したい',
    375,
  )
  await page.locator('[data-topic=mednet]').click()
  await choose(page, /同じ目的ごと/)
  await check(page, '補てん後の医療費は180,000円です')
  await expect(bill(page).locator('dd')).toHaveText(['200,000円', '− 50,000円', '＋ 30,000円', '180,000円'])
  await end(page)
  await page.locator('[data-topic=medcost]').click()
  await expect(page.locator('.plan-offer')).toHaveCount(0)
  await eligible(page)
  await expect(page.locator('.plan-offer')).toContainText('18万円')
  await page.getByRole('button', { name: '確認した年計を使う' }).click()
  await reply(page, '300万円')
  await check(page, '通常の医療費控除は80,000円です')
  await end(page)
  await page.locator('.consult-record > summary').click()
  const r = JSON.parse(await download(page, '相談ログを保存'))
  expect(r.inputs[1].origins).toEqual({ netMedical: { from: 'mednet', kind: 'result' } })
  expect(await verifyLinked(r, engineId, consultId)).toBe('match')
})
test('本人の取組がなければ薬代を聞かず止まり、医療費控除の選択に戻れる', async ({ page }) => {
  await ask(
    page,
    '家族だけが健診を受けた。通常の医療費控除とセルフメディケーション税制ならどちらが得ですか？',
    360,
  )
  await open(page, 'medotc')
  await choose(page, /家族だけが受け/)
  await check(page, '申告者本人の取組が必要です')
  await end(page)
  await expect(board(page).locator('h3')).toContainText('特例は選べません')
  await expect(board(page).locator('.expense-track')).toHaveCount(0)
  await expect(board(page)).not.toContainText('控除額は0円')
  await open(page, 'medcost')
  await eligible(page)
  await choose(page, '9万円')
  await reply(page, '120万円')
  await check(page, '通常の医療費控除は30,000円です')
  await end(page)
  await expect(board(page).locator('h3')).toContainText('特例は選べません')
})
test('併用の一般質問は先に回答し、希望したときだけ比較を始める', async ({ page }) => {
  await ask(page, '通常の医療費控除とセルフメディケーション税制は併用できますか？', 320)
  await expect(page.locator('.guide[data-guide=expense-election]')).toContainText('併用はできません')
  await expect(board(page)).toHaveCount(0)
  await page.getByRole('button', { name: '両方の控除額を比較する' }).click()
  await expect(board(page)).toBeVisible()
  await fit(page)
})
test('複数費目の説明を読み、薬から矯正に変更すると選択肢が変わる', async ({ page }) => {
  await ask(page, '風邪薬と歯の矯正、どちらも医療費控除の対象ですか', 390)
  await expect(page.locator('.expense-items dt')).toHaveCount(5)
  await checkA11y(page)
  await page.getByRole('button', { name: '支出の目的を選んで確認' }).click()
  await choose(page, '医薬品の購入')
  await choose(page, /予防や健康増進/)
  await page.locator('[data-fact=item]').click()
  await choose(page, '歯列矯正')
  await expect(page.locator('.ask-options')).not.toContainText('健康増進')
  await choose(page, /成長や治療/)
  await check(page, '歯列矯正はこの条件で対象になります')
  const row = await saved(page)
  expect(row.facts).toEqual({ item: 'dental', basis: 'required' })
})
test('タクシー利用時に限って電車・バスの代替可能性を尋ねる', async ({ page }) => {
  await ask(page, 'タクシー代を医療費控除に入れられる？', 375)
  await reply(page, '治療のため')
  await reply(page, '使えなかった')
  await check(page, '通院費として対象に含められます')
  const r = await saved(page)
  expect(r.facts.alternative).toBe('unable')
  await ask(page, '医療費控除に通院の駐車場代は使えますか', 320)
  await check(page, '自家用車のガソリン代や駐車場代は対象外です')
  expect((await saved(page)).facts).toEqual({ mode: 'car' })
})
test('令和8年分の記載例にある通知分と通知外の実額を合計し、通知の合計額を足さない', async ({ page }) => {
  await ask(
    page,
    '医療費控除で申告用の通知額は176584円、実際の支払額153300円、通知外の医療費13560円。医療費通知の金額と違うときは？',
    390,
  )
  await choose(page, /明細を突合/)
  await check(page, '実際に払った医療費の合計は166,860円です')
  await expect(bill(page)).toContainText('通知額176,584円は照合用')
  const r = await saved(page)
  expect(r.decision.values).toEqual({ paid: 166860 })
})
test('一部の支出を適格な通知で添付、残りを領収書から記入する場合の保存対象', async ({ page }) => {
  await ask(page, '医療費控除の領収書は何年保管する？', 320)
  await reply(page, '一部のみ通知を添付')
  await check(page, '通知以外の分は領収書を原則5年間保存')
  const r = await saved(page)
  expect(r.decision.values).toEqual({ attachNotice: 1, keepYears: 5 })
  expect(r.decision.refs).toContain('incomeRules.47_2.13')
})
test('給付が入院費を超えたときは残額を他の通院費から引かない', async ({ page }) => {
  await ask(page, '入院費12万、入院給付金15万円、ほかの医療費4万。医療費控除でどう引く？', 360)
  await choose(page, /同じ目的ごと/)
  await check(page, '補てん後の医療費は40,000円です')
  await expect(bill(page)).toContainText('余った給付30,000円')
  expect((await saved(page)).decision.values).toEqual({ offset: 120000, left: 0, netMedical: 40000 })
})
test('年収5千万円の各税は医療費控除の反映前と表示し、給与の額を総所得金額等に流用しない', async ({
  page,
}) => {
  await ask(page, '年収5000万のそれぞれの税金と医療費控除額を試算したい', 390)
  await expect(page.locator('.plan-board')).toContainText('医療費控除を加える前')
  await page.locator('[data-topic=salary]').first().click()
  await expect(page.locator('.ask-options')).not.toContainText('給与のみ・扶養やほかの控除なし')
  await choose(page, '2026年・給与のみの仮定で試す')
  await choose(page, '150万円')
  await choose(page, '東京都台東区を例に含める')
  await page.getByRole('button', { name: 'この条件で試算する' }).click()
  await expect(page.locator('.tax-total h2')).toContainText('21,150,681')
  await expect(page.locator('.tax-total')).toContainText('試算例')
  await end(page)
  await page.locator('[data-topic=medcost]').first().click()
  await eligible(page)
  await choose(page, '18万円')
  await expect(page.getByRole('heading', { name: '総所得金額等はいくらですか？' })).toBeVisible()
  await expect(page.locator('.plan-offer')).toHaveCount(0)
  await fit(page)
})
