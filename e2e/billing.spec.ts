import { test, expect } from '@playwright/test'
import { ask, check, choose, fit, reply, saved } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import { journeys } from '../checks/compound-journeys.ts'
import { walkCompound } from '../scripts/walk-compound.ts'

test.beforeEach(({ page }) => page.setDefaultTimeout(9000))

test('何の保険料かを先に聞き、職場の保険と市町村への届出を区別する', async ({ page }) => {
  await ask(page, '職場の健康保険に加入しているのに保険料の通知が届くのはなぜですか？', 320)
  await expect(page.getByText('どの保険料についてですか？')).toBeVisible()
  await page
    .getByRole('button', { name: /^国民健康保険/ })
    .first()
    .click()
  await page.getByRole('button', { name: '補足して続ける', exact: true }).click()
  await choose(page, '届出済み')
  await choose(page, 'ほかの人が残っている')
  await check(page, '世帯に残る人の分も世帯主宛に届きます')
  await expect(page.getByRole('region', { name: '通知が届いたときの確認順' })).toContainText(
    '同じ世帯に残る加入者',
  )
  const log = await saved(page)
  expect(log.facts).toEqual({ noticeFor: 'job', filedExit: 'done', familyNhi: 'remain' })
  expect(log.decision.refs).toContain('nationalHealth.76.1')
})

test('同居家族の加入状況が分からないときは、文字でもボタンでも確認に留める', async ({ page }) => {
  for (const typed of [true, false]) {
    await ask(page, '職場の保険に入ったのに国保の納付書が届いた。どうして？')
    await choose(page, '届出済み')
    if (typed) await reply(page, '分からない')
    else await choose(page, '分からない')
    await expect(page.locator('.ask-result h2')).toHaveText('個別の確認が必要です')
    await fit(page)
    await expect(page.locator('.nhi-timeline')).toHaveCount(0)
    const log = await saved(page)
    expect(log.facts.familyNhi).toBe('unknown')
    expect(log.decision.status).toBe('review')
  }
})

test('月の選択肢で7月だけの加入を確認。月ごとのラベルと条文も検査', async ({ page }) => {
  await ask(page, '世田谷区で国保の保険料は何月分まで？', 320)
  await choose(page, /職場の健康保険に加入/)
  await expect(page.locator('.ask-options button')).toHaveCount(12)
  await choose(page, '7月')
  await choose(page, '8月')
  await check(page, '7月の1か月分です')
  const cal = page.getByRole('region', { name: '保険料の対象月と切替月' })
  await expect(cal.locator('li')).toHaveCount(12)
  await expect(cal.locator('[data-kind=in]')).toHaveAttribute('aria-label', '7月 対象')
  await expect(cal.locator('[data-kind=switch]')).toHaveAttribute('aria-label', '8月 切替')
  await expect(cal.locator('li').last()).toHaveAttribute('aria-label', '翌3月 対象外')
  await checkA11y(page)
  const log = await saved(page)
  expect(log.decision.values).toEqual({ chargedMonths: 1, firstMonth: 7, lastMonth: 7 })
  expect(log.decision.refs).toContain('nationalHealth.81.1')
})

test('奈良市の10月末納期の例を対象月と併記', async ({ page }) => {
  await ask(
    page,
    '奈良市で10月1日から職場の健康保険に加入。精算前の10月末納期分の国保料は払う？国保の脱退届は提出済み。',
  )
  await check(page, '奈良市の例では10月末納期分をいったん納付します')
  const box = page.getByRole('region', { name: '奈良市の10月切替えの例' })
  await expect(box).toContainText('9月分まで')
  await expect(box).toContainText('10月末納期分')
  expect((await saved(page)).decision.values).toEqual({
    action: 'naraOctober',
    lastMonth: 9,
    filingNeeded: 0,
  })
})

test('江東区の世帯と年度を確かめ、納めすぎから充当を引いた額と根拠を表示', async ({ page }) => {
  await ask(page, '国保の還付額を知りたい。江東区で変更後の年額は6万円、納付済みは8万円、未納は5千円。', 320)
  await expect(page.locator('.nhi-rows')).toHaveCount(0)
  await choose(page, /同一世帯/)
  await check(page, '還付の目安は15,000円')
  const box = page.getByRole('region', { name: '国保料の精算内訳' })
  await expect(box.locator('dd')).toHaveText(['60,000円', '80,000円', '20,000円', '− 5,000円', '15,000円'])
  await checkA11y(page)
  const log = await saved(page)
  expect(log.decision.values).toEqual({ owing: 0, excess: 20000, applied: 5000, refund: 15000, remaining: 0 })
  expect(log.decision.refs).toContain('localTax.17_2.1')
})

test('還付の一般案内から3項目をまとめて調べる。金額を仮置きしない', async ({ page }) => {
  await ask(page, '国保料を払いすぎたらどうなる？', 320)
  const next = page.getByRole('region', { name: '国保料を条件から確認' })
  await expect(next.getByRole('button')).toHaveCount(4)
  await fit(page)
  await next.getByRole('button', { name: '3項目をまとめて確認' }).click()
  await expect(page.locator('.plan-open')).toHaveCount(3)
  await expect(page.locator('.plan-candidates')).toHaveCount(0)
  await fit(page)
})

test('税と国保を混ぜても金額はそれぞれの欄に残る', async ({ page }) => {
  await ask(
    page,
    '江東区で国保料の変更後年額6万円、納付済み8万円、ほかに未納5000円。還付の見込みと年収5000万のそれぞれの税金を教えて',
  )
  const values = page.locator('.plan-candidates')
  await expect(values).toHaveCount(2)
  await expect(values.nth(0).locator('b span:last-child')).toHaveText(['6万円', '8万円', '5,000円'])
  await expect(values.nth(1)).toContainText('5,000万円')
  await expect(values.nth(1)).not.toContainText('6万円')
  await fit(page)
})

test('複合相談で国保と給与の入力、判定の記録を最後まで再生できる', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./#ask')
  const { record } = await walkCompound(page, journeys.find((j) => j.id === 'billing-salary')!)
  expect(record.inputs.find((i) => i.id === 'salary')?.facts?.gross).toBe(50000000)
  expect(record.inputs.find((i) => i.id === 'nhibalance')?.facts).toEqual({
    balanceScope: 'koto',
    adjustedFee: 60000,
    receivedFee: 80000,
    oldDebt: 5000,
  })
})
