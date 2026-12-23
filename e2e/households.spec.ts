import { test, expect, type Page } from '@playwright/test'
import { ask, choose, fit, saved, reply } from './consult-actions.ts'
import { checkA11y } from './support.ts'

async function calculate(page: Page) {
  await page.getByRole('button', { name: 'この条件で判定する', exact: true }).click()
  await expect(page.locator('.ask-result h2')).toBeVisible()
  await fit(page)
}
test('65歳の前日が3月末。最初の年度は3月だけを示す', async ({ page }) => {
  await ask(page, '1961年4月1日生まれ。65歳になるので介護保険料は何月分から？', 390)
  await choose(page, /同じ市区町村に住み/)
  await calculate(page)
  const year = page.locator('.fiscal-year')
  await expect(year).toContainText('2025年度')
  await expect(year).toContainText('対象 1か月')
  await expect(year).toContainText('2026年3月31日')
  await checkA11y(page)
  const log = await saved(page)
  expect(log.decision.values).toEqual({
    reached: '2026-03-31',
    start: '2026-03-01',
    end: '2026-03-31',
    months: 1,
  })
})
test('増額請求の受理が15日目と16日目。出生日を動かさずに結果を比較する', async ({ page }) => {
  for (const d of [15, 16]) {
    await ask(
      page,
      '児童手当を受給中、第2子の出生日は2026年6月30日、額改定請求の受理日は2026年7月15日。いつから増額？'.replace(
        '7月15日',
        '7月' + d + '日',
      ),
      320,
    )
    await choose(page, /受理済み/)
    await calculate(page)
    const dates = page.locator('.household-dates')
    await expect(dates).toContainText('2026年7月15日')
    await expect(dates).toContainText('2026年' + (d === 15 ? '7' : '8') + '月分')
    const receipt = await saved(page)
    expect(receipt.decision.values.exception).toBe(Number(d === 15))
    expect(receipt.decision.refs).toContain('childPay.9.1')
  }
})
test('就職だけでは多子加算の対象外にしない。上の子への支給と、下の子の順位を区別する', async ({ page }) => {
  await ask(
    page,
    '上の子は2004年4月2日生まれで就職済みです。児童手当の多子加算で2026年4月分に数えますか？',
    1280,
  )
  await choose(page, /月内の変化なし/)
  await choose(page, /監護に相当する世話/)
  await choose(page, /受給者の収入で/)
  await calculate(page)
  const rank = page.locator('.household-rank')
  await expect(rank).toContainText('年長のきょうだい')
  await expect(rank).toContainText('18歳の年度末2023年3月')
  await expect(rank).toContainText('22歳の年度末2027年3月')
  await checkA11y(page)
  expect((await saved(page)).decision.values).toMatchObject({ counted: 1, paidChild: 0, sibling: 1 })
})
test('4月1日生まれの上の子。上限を超えれば、世話も生活費も質問しない', async ({ page }) => {
  await ask(
    page,
    '上の子は2004年4月1日生まれで就職済みです。児童手当の多子加算で2026年4月分に数えますか？',
    320,
  )
  await choose(page, /月内の変化なし/)
  await calculate(page)
  expect((await saved(page)).decision.values).toMatchObject({ counted: 0, siblingEnd: '2026-03-31' })
})
test('就職時は給付の切替と8条の翌日を別表示。56条、自治体資料、ログまで確認する', async ({ page }) => {
  await ask(page, '就職で社保の資格取得日は2026年4月1日。国保はいつまで使える？', 320)
  await choose(page, /加入日から給付/)
  await calculate(page)
  const card = page.locator('.policy-switch')
  for (const text of ['3月31日', '4月1日', '4月2日']) await expect(card).toContainText(text)
  const refs = page.locator('.household-law')
  await expect(refs).toContainText('国民健康保険法第56条')
  await refs.locator('summary').click()
  await expect(refs.getByRole('link', { name: /波佐見町/ })).toBeVisible()
  await fit(page)
  await checkA11y(page)
  const receipt = await saved(page)
  expect(receipt.decision.values).toEqual({
    lastUse: '2026-03-31',
    switchOn: '2026-04-01',
    statutoryLoss: '2026-04-02',
  })
  expect(receipt.decision.refs).toContain('nationalHealth.56.1')
})
test('うるう日の任意継続。満了と資格喪失は別の日', async ({ page }) => {
  await ask(page, '任意継続の資格取得日は2024年2月29日、満了日はいつ？')
  await choose(page, /途中の変更がなく/)
  await calculate(page)
  await expect(page.locator('.policy-switch')).toContainText('2月28日')
  expect((await saved(page)).decision.values).toEqual({ lastUse: '2026-02-28', lostOn: '2026-03-01' })
})
test('任意継続の満了と国保の14日目。加入条件を確認してから喪失日を取り込み、出所を保存', async ({ page }) => {
  await ask(
    page,
    '任意継続の資格取得日は2024年4月1日。2年満了で資格喪失日はいつ？国保の届出もいつまで？',
    320,
  )
  const open = (id: string) => page.locator('.plan-open[data-topic="' + id + '"]')
  await open('volend').click()
  await choose(page, /途中の変更がなく/)
  await calculate(page)
  await page.locator('.plan-finish').click()
  await open('nhistart').click()
  await expect(page.locator('.plan-offer')).toHaveCount(0)
  await choose(page, /午前0時に前の資格/)
  await page.getByRole('button', { name: '通知と一致する資格喪失日を使う' }).click()
  await calculate(page)
  await expect(page.locator('.household-dates')).toContainText('2026年4月14日')
  await page.locator('.plan-finish').click()
  const record = page.locator('.consult-record')
  await record.locator(':scope > summary').click()
  await record.locator('.record-json>summary').click()
  const log = JSON.parse(await record.locator('.record-json pre').innerText())
  expect(log.inputs.find((part: { id: string }) => part.id === 'nhistart')).toMatchObject({
    facts: { lostOn: '2026-04-01' },
    origins: { lostOn: { from: 'volend', kind: 'result' } },
  })
})
test('就職日を減額の事由が発生した日として使わず、確かめた日を聞く', async ({ page }) => {
  await ask(page, '2026年2月1日に長男が就職。児童手当の減額は生計費を負担しなくなった月の翌月？')
  await choose(page, /年齢以外で上の子/)
  await reply(page, '2026年3月31日')
  await calculate(page)
  expect((await saved(page)).decision.values.first).toBe('2026-04-01')
})
