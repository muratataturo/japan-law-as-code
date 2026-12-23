import { test, expect, type Page } from '@playwright/test'
import { ask, choose, fit, saved, reply, check } from './consult-actions.ts'
import { checkA11y } from './support.ts'
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const region = (page: Page, name: string) => page.getByRole('region', { name, exact: true })
async function calculate(page: Page) {
  await button(page, 'この条件で判定する').click()
  await expect(page.locator('.ask-result h2')).toBeVisible()
  await fit(page)
}
async function fits(page: Page) {
  await fit(page)
  expect(
    await page
      .locator(
        '.collection-view,.collection-view th,.collection-view td,.collection-view dd,.collection-view dt',
      )
      .evaluateAll((nodes) =>
        nodes.filter((n) => n.scrollWidth > n.clientWidth + 1).map((n) => n.outerHTML.slice(0, 120)),
      ),
  ).toEqual([])
}
test('3区分の合計と税額を照合し、差があっても二重納付や還付とは断定しない', async ({ page }) => {
  await ask(
    page,
    '住民税の年税額25万円、給与天引き15万円、普通徴収7万円、年金天引き3万円。合計は合ってる？',
    320,
  )
  await expect(page.locator('[aria-current=step]')).toHaveAttribute('data-fact', 'applicability')
  await choose(page, /3区分を確認済み/)
  await check(page, '3区分の合計と年税額が一致します')
  const summary = region(page, '住民税の年額の照合')
  await expect(summary.locator('dd')).toHaveText([
    '150,000円',
    '30,000円',
    '70,000円',
    '250,000円',
    '250,000円',
  ])
  await expect(summary.locator('.collection-balance')).toContainText('一致')
  await fits(page)
  await checkA11y(page)
  await page.locator('[data-fact="billed"]').click()
  await reply(page, '249900円')
  await calculate(page)
  await expect(summary.locator('.collection-balance')).toContainText('＋100円')
  await expect(page.locator('.ask-result')).toContainText('還付額は判定していません')
  const receipt = await saved(page)
  expect(receipt.decision.values).toEqual({ sum: 250000, gap: 100 })
  expect(receipt.decision.refs).toContain('localTax.321_7_5.1')
  expect(JSON.stringify(receipt)).not.toContain('合計は合ってる')
})
test('3通の通知を見比べてから金額照合に進める。徴収がない区分は自分で0円を選ぶ', async ({ page }) => {
  await ask(page, '給与と年金の両方から住民税が引かれていますが納付書も届いた', 390)
  await expect(region(page, '住民税の通知を照合')).toBeVisible()
  await button(page, '通知の年額を照合する').click()
  await choose(page, /3区分を確認済み/)
  await expect(page.locator('[data-fact="directTax"]')).not.toContainText('0円')
  await choose(page, /18万/)
  await choose(page, /15万/)
  await choose(page, /3万/)
  await choose(page, '0円')
  await calculate(page)
  await expect(region(page, '住民税の年額の照合')).toContainText('180,000円')
  await fits(page)
})
test('初年度の5回と継続年度を聞き分け、10月の端数を表示する', async ({ page }) => {
  await ask(page, '年金から天引きされる住民税はいくら？', 390)
  await expect(page.locator('.ask-body h2')).toContainText('どの時期')
  await expect(page.locator('.ask-facts,.tax-total')).toHaveCount(0)
  const initial = page.getByRole('button', { name: /初めて・再開した年/ })
  await initial.focus()
  await page.keyboard.press('Enter')
  await choose(page, /通常の開始・再開/)
  await choose(page, /^5万円/)
  await calculate(page)
  const cal = region(page, '初年度の支払予定')
  await expect(cal.locator('dt')).toHaveText(['6月', '8月', '10月', '12月', '翌年2月'])
  await expect(cal.locator('dd')).toHaveText(['13,000円', '12,000円', '8,400円', '8,300円', '8,300円'])
  await fits(page)
  await page.setViewportSize({ width: 1250, height: 865 })
  await fits(page)
  await checkA11y(page)
  const r = await saved(page)
  expect(r.decision.values).toMatchObject({ spring: 25000, autumn: 25000 })
  expect(r.decision.refs).toContain('localTax.321_7_2.3')
})
test('熊谷市の継続例。前年度と今年度を分離し、明細を照合した合計だけが移る', async ({ page }) => {
  await ask(
    page,
    '年金の住民税、前年度の年税額90,400円、今年度の年税額120,000円。仮徴収と本徴収はそれぞれいくら？',
    320,
  )
  const open = (id: string) => page.locator('.plan-open[data-topic="' + id + '"]')
  await expect(open('resprior')).toBeVisible()
  await open('resprior').click()
  await choose(page, /本徴収があり/)
  await calculate(page)
  await expect(region(page, '仮徴収の支払予定').locator('dd')).toHaveText([
    '15,200円',
    '15,000円',
    '15,000円',
  ])
  await fits(page)
  await page.locator('.plan-finish').click()
  await open('respension').click()
  await expect(page.locator('.plan-offer')).toHaveCount(0)
  await choose(page, /前年度から継続/)
  await expect(page.locator('[data-fact="provisional"]')).toHaveAttribute('aria-current', 'step')
  await expect(page.locator('.plan-offer')).toContainText('実際に天引きされた合計')
  await button(page, '明細と一致した額を使う').click()
  await calculate(page)
  const card = page.locator('.municipal-card')
  await card.locator('summary').click()
  await expect(card.locator('li b')).toHaveText(['25,000円', '24,900円', '24,900円'])
  await fits(page)
  await page.locator('.plan-finish').click()
  const record = page.locator('.consult-record')
  await record.locator(':scope > summary').click()
  await record.locator('.record-json>summary').click()
  const log = JSON.parse(await record.locator('.record-json pre').innerText())
  expect(log.inputs.find((part: { id: string }) => part.id === 'respension')).toMatchObject({
    facts: { annual: 120000, provisional: 45200 },
    origins: { provisional: { from: 'resprior', kind: 'result' } },
  })
})
test('適用日が1日ずれると変更する月が変わる。旧額と新額を並べて差を確認', async ({ page }) => {
  await ask(
    page,
    '年金の住民税の本徴収税額変更。変更日は令和8年10月10日。当初の10月分は1万円、当初の12月分1万円、当初の翌2月分1万円、変更後の本徴収の合計32,100円。12月はいくら？',
    320,
  )
  await choose(page, /当初通知後の変更1回/)
  await calculate(page)
  const update = region(page, '本徴収の変更前と変更後')
  await expect(update.locator('tr[data-updated=true] th')).toHaveText(['12月', '翌年2月'])
  await expect(update.locator('td small')).toHaveText(['変更なし', '＋1,100円', '＋1,000円'])
  await fits(page)
  await checkA11y(page)
  for (const [date, count] of [
    ['10月11日', 1],
    ['12月10日', 1],
    ['12月11日', 0],
  ] as const) {
    await page.locator('[data-fact="revisedOn"]').click()
    await choose(page, '2026年' + date)
    await calculate(page)
    await expect(update.locator('tr[data-updated=true]')).toHaveCount(count)
    await fits(page)
  }
  await expect(update).toContainText('普通徴収に回る分')
  await expect(update).toContainText('2,100円')
  const r = await saved(page)
  expect(r.decision.refs).toEqual(
    expect.arrayContaining(['localTaxOrder.48_9_15.4', 'localTaxOrder.48_9_15.5', 'localTaxOrder.48_9_15.7']),
  )
  expect(r.decision.refs).not.toContain('localTaxOrder.48_9_15.1')
  expect(r.decision.values.ordinary).toBe(2100)
})
test('4月1日時点で64歳なら聞き終え、当日の転出は転出先の住所を推測しない', async ({ page }) => {
  await ask(page, '4月1日時点で64歳。住民税は何歳から年金天引きの対象？', 320)
  await calculate(page)
  const list = region(page, '年金からの特別徴収の条件')
  await expect(list.locator('li')).toHaveCount(1)
  await expect(list).toContainText('非該当')
  await fits(page)
  await ask(page, '4月1日に他市へ転出。住民税の年金天引きはいつまで続く？', 320)
  await choose(page, /1月1日は旧住所/)
  await expect(page.locator('[aria-current=step]')).toHaveAttribute('data-fact', 'residenceApril')
  await choose(page, /転出先の市区町村/)
  await calculate(page)
  const table = region(page, '転出後の旧住所地での支払い')
  await expect(table.locator('dd')).toHaveText(['年金天引き', '普通徴収', 'なし'])
  await fits(page)
})
