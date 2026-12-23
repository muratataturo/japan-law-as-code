import { expect, test } from '@playwright/test'
import { ask, choose, fit, check, saved, reply } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import type { Citation } from '../src/source.ts'

test('普通車の放置違反金。通知の区分だけを聞き、比較表を切り替えても判定と根拠の原文を保つ', async ({
  page,
}) => {
  await ask(page, '普通車の放置違反金はいくら？', 320)
  await choose(page, /駐車禁止場所等（専用場所以外）/)
  await check(page, '15,000円')
  await page.locator('.levy-compare>summary').click()
  const compare = page.locator('.levy-compare')
  await expect(compare.locator('td[aria-current=true]')).toHaveText('15,000')
  await expect(compare.locator('td[data-picked]')).toHaveText([
    '20,000',
    '18,000',
    '17,000',
    '15,000',
    '10,000',
  ])
  await compare.getByRole('button', { name: '二輪・原付の列を強調' }).click()
  await expect(compare.locator('td[data-picked]')).toHaveText([
    '12,000',
    '10,000',
    '11,000',
    '9,000',
    '6,000',
  ])
  await expect(compare.locator('td[aria-current=true]')).toHaveText('15,000')
  await compare.locator('.levy details summary').click()
  await expect(compare.locator('.levy-original')).toContainText('一万五千円')
  await expect(page.locator('.ask-result h2')).toHaveText('15,000円')
  await fit(page)
  await checkA11y(page)
  await page.locator('.levy-compare>summary').click()
  const log = await saved(page)
  expect(log.facts).toEqual({ vehicle: 'car', violation: 'parking' })
  const table = log.citations.find((row: Citation) => row.key === 'trafficOrder.17_3.1').relatedTable
  expect(table.groups[3].vehicles[1]).toEqual({ type: '普通車', original: '一万五千円', yen: 15000 })
  expect(table.revision).toBe(
    log.citations.find((row: Citation) => row.key === 'trafficOrder.17_3.1').revision,
  )
})
test('宛先を確認した後も仮納付・命令済みを仮定しない。原付は二輪車と同じ列', async ({ page }) => {
  await ask(page, '駐禁の金額はいくらですか？')
  await page.locator('.detail-choices button').filter({ hasText: '納付命令書' }).click()
  await page.getByRole('button', { name: '補足して続ける' }).click()
  await choose(page, /駐停車禁止場所等（高齢運転者等専用場所等）/)
  await reply(page, '原付')
  await check(page, '12,000円')
  const log = await saved(page)
  expect(log.facts).toEqual({ vehicle: 'bike', violation: 'specialStop' })
})
test('30日目は正月。納付期限や通知書の発行日と区別する', async ({ page }) => {
  await ask(page, '放置車両確認標章の取付日は令和8年12月2日。30日目はいつ？')
  await choose(page, /取付日を確認済み/)
  await check(page, '2027年1月1日が30日目です')
  await expect(page.locator('.ask-result')).toContainText('納付期限でも')
  const log = await saved(page)
  expect(log.decision.values).toEqual({ first: '2026-12-03', day30: '2027-01-01' })
  await ask(page, '放置駐車の標章が付いたら納付期限は30日後？')
  await expect(page.locator('.street-answer').first()).toBeVisible()
  await expect(page.locator('.ask-result')).toHaveCount(0)
  await expect(page.locator('.ask-options')).toHaveCount(0)
})
test('車種の選択は使用制限の回数に達したときだけ。回数の候補と期間上限を分ける', async ({ page }) => {
  for (const n of [2, 3]) {
    await ask(page, '放置違反金の納付命令が何回来れば使用制限？', 360)
    await choose(page, /今回の納付命令あり/)
    await choose(page, '前歴なし')
    await expect(page.locator('.ask-options button')).toHaveText(['0回', '1回', '2回', '3回', '4回'])
    await choose(page, n + '回')
    if (n === 3) await choose(page, /普通車（普通自動車）/)
    await check(
      page,
      n === 2 ? '過去の納付命令は回数基準に届きません' : '回数基準に達します。期間の上限は2か月です',
    )
    const log = await saved(page)
    expect(log.facts.orders).toBe(n)
    expect(log.decision.values).toEqual(n === 2 ? { threshold: 3 } : { threshold: 3, maxMonths: 2 })
  }
})
test('同じ事件での還付。出頭だけでは保留し、反則金の納付確認後のみ取消しと還付を判定する', async ({
  page,
}) => {
  const q = '放置違反金と反則金を両方払ったら還付される条件は？'
  await ask(page, q)
  await choose(page, /納付済み・徴収済み/)
  await reply(page, '出頭しただけ')
  await expect(page.locator('.ask-result')).toContainText('出頭や反則告知だけ')
  await expect(page.locator('.ask-result')).not.toContainText('還付の対象です')
  await ask(page, q)
  await choose(page, /納付済み・徴収済み/)
  await choose(page, /反則金の納付を確認/)
  await check(page, '取消しと還付の対象です')
  const log = await saved(page)
  expect(log.decision.values).toEqual({ cancel: 1, repay: 1 })
})
test('年収5000万、放置違反金、返金条件を3つに整理。車種や年収を別の計算に移さない', async ({ page }) => {
  await ask(
    page,
    '年収5000万円の所得税と住民税、普通車の放置違反金はいくら？反則金も払うと返金される条件は？',
    1240,
  )
  const menu = page.locator('.plan-open')
  await expect(menu).toHaveCount(3)
  await expect(menu.nth(0)).toHaveAttribute('data-topic', 'salary')
  await expect(menu.nth(1)).toHaveAttribute('data-topic', 'parkamount')
  await expect(menu.nth(2)).toHaveAttribute('data-topic', 'parkcredit')
  await expect(page.locator('main')).toContainText('5,000万円')
  await menu.nth(1).click()
  await choose(page, /時間超過/)
  await check(page, '10,000円')
  await page.locator('.plan-finish').click()
  await page.locator('.plan-open[data-topic="parkcredit"]').click()
  await expect(page.locator('.plan-offer')).toHaveCount(0)
  await choose(page, /命令をしないとの書面/)
  await check(page, '仮納付した金額は返還の対象です')
  await checkA11y(page)
})
