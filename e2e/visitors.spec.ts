import { test, expect } from '@playwright/test'
import { ask, fit, reply, choose, check, saved } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import { journeys } from '../checks/compound-journeys.ts'
import { walkCompound } from '../scripts/walk-compound.ts'
import { answerMemo } from '../src/consult/plan/memo.ts'

test.beforeEach(({ page }) => page.setDefaultTimeout(11000))
test('日本で使う免許を選ぶ案内から3項目の確認へ。証書の種類を決めつけない', async ({ page }) => {
  await ask(page, '国際免許で日本で車を運転できる？', 320)
  const links = page.getByRole('region', { name: '日本での運転条件を調べる' })
  await expect(links.locator('button')).toHaveCount(4)
  await fit(page)
  await checkA11y(page)
  await links.getByRole('button', { name: '3項目をまとめて確認' }).click()
  await expect(page.locator('.plan-open')).toHaveCount(3)
  await expect(page.locator('.visit-checks')).toHaveAttribute('data-visit', 'open')
  await expect(page.locator('.plan-candidates')).toHaveCount(0)
  await fit(page)
  await page
    .locator('.visit-checks')
    .getByRole('button', { name: /証書・様式/ })
    .click()
  await choose(page, '外国・地域の運転免許証（現地の免許）')
  await choose(page, 'ドイツ')
  await reply(page, 'ADAC')
  await check(page, 'ドイツの免許と日本語訳の組み合わせに該当')
  await expect(page.locator('.visit-proof')).toContainText('ドイツ自動車連盟')
})
test('JAFへの入会は作成者の確認にならない。訳文なしを選択し受理した値と条文を確認', async ({ page }) => {
  await ask(page, 'JAFの会員で台湾免許の翻訳文を日本で使えるか確認したい', 390)
  await expect(page.locator('.ask-list [aria-current=step]')).toHaveAttribute('data-fact', 'translator')
  await choose(page, '翻訳文がない')
  await check(page, '指定された作成者の日本語訳が必要です')
  await expect(page.locator('.visit-docs')).toHaveAttribute('data-visit', 'excluded')
  const log = await saved(page)
  expect(log.facts).toEqual({ visitorPaper: 'foreign', visitorState: 'taiwan', translator: 'missing' })
  expect(log.decision.refs).toEqual(
    expect.arrayContaining(['traffic.107_2.1', 'trafficOrder.39_4.1', 'trafficOrder.39_5.1']),
  )
})
test('上陸日・発給日の早い期限を比較。原文の根拠をログで再表示できる', async ({ page }) => {
  await ask(
    page,
    '国際運転免許証の発給日が2026年3月10日、初めて日本に上陸したのが2026年4月1日。いつまで運転できますか？',
    320,
  )
  await choose(page, /附属書10/)
  await check(page, '期間の上限は2027年3月9日です')
  const panel = page.getByRole('region', { name: '上陸日と証書の期限を比較' })
  await expect(panel.locator('.visit-row time')).toHaveText(['2027.03.31', '2027.03.09'])
  await expect(panel.locator('.visit-row[data-first=true]')).toContainText('発給から1年')
  await expect(panel.locator('.visit-row[data-first=true] i')).toHaveCSS('left', '0px')
  await checkA11y(page)
  const log = await saved(page)
  expect(log.decision.values).toEqual({
    first: '2026-04-01',
    landEnd: '2027-03-31',
    paperEnd: '2027-03-09',
    through: '2027-03-09',
  })
  expect(log.decision.refs).toEqual(expect.arrayContaining(['traffic.107_2.1', 'civil.143.2']))
})
test('3か月未満で新たに起算しない。前の上陸を表示し、満了後は色と文言で区別', async ({ page }) => {
  const q =
    '住民登録ありで出国確認を受けて2か月で帰国。前の起算日は2025年8月5日。今回の上陸日は2026年4月1日、国際免許の発給日は2026年3月10日。日本を運転できるのはいつまで？'
  await ask(page, q)
  await choose(page, /附属書10/)
  await check(page, '期間の上限は2026年8月4日です')
  const limits = page.locator('.visit-limits')
  await expect(limits).toContainText('今回の再上陸日')
  await expect(limits.locator('.visit-time time')).toHaveText([
    '2025年8月5日',
    '2026年4月1日',
    '2026年3月10日',
  ])
  await expect(limits.locator('.visit-row[data-first=true]')).toContainText('前の起算日から1年')
  await ask(page, q.replace('2025年8月5日', '2025年4月1日'), 320)
  await choose(page, /附属書10/)
  await check(page, '今回の上陸後に期間は残っていません')
  await expect(limits).toHaveAttribute('data-visit', 'excluded')
  await expect(limits).toContainText('今回の上陸前に満了')
  await checkA11y(page)
})
test('日付候補は上陸日を基準にし、うるう日もボタンから入力', async ({ page }) => {
  await ask(page, '国際免許で日本でいつまで運転できますか？', 320)
  await choose(page, '初めての上陸')
  await choose(page, /附属書10/)
  await reply(page, '2024年3月1日')
  await choose(page, /上陸の前日\s*2024\/02\/29/)
  await check(page, '期間の上限は2025年2月28日です')
  expect((await saved(page)).facts.issuedAbroad).toEqual('2024-02-29')
})
test('対象の外国免許を使う3項目の同意付き引き継ぎと、保存ログの注意書きを照合', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./#ask')
  const data = await walkCompound(page, journeys.find((j) => j.id === 'visitor-all')!)
  expect(data.record.visitor?.state).toBe('checked')
  expect(data.record.inputs.find((i) => i.id === 'visitperiod')?.origins).toEqual({
    termPaper: { from: 'visitdocs', kind: 'result' },
  })
  expect(answerMemo(data.record)).toContain('2026年11月30日が期間の上限です')
  await expect(page.locator('.record-view .visit-checks')).toContainText('3つの項目を確認')
  await fit(page)
})
test('3か月未満で以前に起算できる上陸がなければ日付を補わない', async ({ page }) => {
  await ask(page, '住民票があり出国確認を受けて2ヶ月で帰国。国際免許で日本でいつまで運転できますか？')
  await choose(page, '起算できる上陸日がない')
  await check(page, '運転期間の起算日がありません')
  await expect(page.locator('.visit-limits')).toHaveCount(0)
  const log = await saved(page)
  expect(log.facts).toEqual({ landingKind: 'listed', continuousAway: 'short', priorLanding: 'none' })
})
test('給与の年と国際免許の発給年が別の質問でも年収5,000万円を保持する', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./#ask')
  const { record } = await walkCompound(page, journeys.find((j) => j.id === 'visitor-leap')!)
  expect(record.inputs.find((i) => i.id === 'salary')?.facts?.gross).toBe(50000000)
  expect(record.topics.find((t) => t.id === 'visitperiod')?.decision?.values.through).toBe('2025-02-28')
})
test('事例画面とAskで同じ上限を表示し、未入力時は比較を表示しない', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 })
  await page.goto('./#case/visitperiod-earlier')
  await expect(page.locator('.visit-emphasis')).toContainText('2026年8月4日')
  await fit(page)
  await page.goto('./#case/visitperiod-no-answer')
  await expect(page.locator('.visit-limits')).toHaveCount(0)
})

test('国際免許の様式が不明なら聞き返す。附属書9は発給国の期限で比較する', async ({ page }) => {
  await ask(page, '国際免許で初めて日本に上陸したのが2026年5月2日。いつまで運転できる？', 320)
  await expect(page.locator('.visit-limits')).toHaveCount(0)
  await choose(page, /附属書9/)
  await reply(page, '2026年11月30日')
  await check(page, '期間の上限は2026年11月30日です')
  await expect(page.locator('.visit-row[data-first=true]')).toContainText('附属書9の期限')
  expect((await saved(page)).facts).toEqual({
    landingKind: 'first',
    termPaper: 'annex9',
    arrived: '2026-05-02',
    printedEnd: '2026-11-30',
  })
  await fit(page)
  await checkA11y(page)
})
