import { test, expect } from '@playwright/test'
import { ask, check, choose, fit, reply, saved } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import { journeys } from '../checks/compound-journeys.ts'
import { walkCompound } from '../scripts/walk-compound.ts'
import { swapIssuers } from '../src/rules/exchange.ts'
test.beforeEach(({ page }) => page.setDefaultTimeout(9000))

test('外免切替の案内から滞在、発給地、得点の3項目へ進める', async ({ page }) => {
  await ask(page, '外免切替の方法を知りたい', 320)
  const next = page.getByRole('region', { name: '外免切替を条件から調べる' })
  await expect(next.getByRole('button')).toHaveCount(4)
  await fit(page)
  await next.getByRole('button', { name: '3項目をまとめて確認' }).click()
  await expect(page.locator('.plan-open')).toHaveCount(3)
  const proposed = page.locator('.plan-candidates')
  await expect(proposed).toHaveCount(1)
  await expect(proposed).toContainText('知識と技能を順に確認')
  await expect(proposed).not.toContainText(/日|点|州|問正解/)
  await fit(page)
  await checkA11y(page)
})
test('米国は州を聞き返す。知識と技能の特例を分け、判定記録に両方を保存', async ({ page }) => {
  await ask(page, 'アメリカの免許で外免切替。技能確認は免除ですか？', 320)
  await expect(page.locator('.ask-options')).not.toContainText('台湾')
  await expect(page.getByPlaceholder('例　ハワイ州', { exact: true })).toBeVisible()
  await expect(page.locator('.ask-options button')).toHaveCount(10)
  await reply(page, '米国')
  await expect(page.locator('#ask-error')).toContainText('州によって')
  await fit(page)
  await choose(page, 'インディアナ州')
  await choose(page, /初回の一般/)
  await check(page, '技能のみ免除の対象です')
  const boxes = page.locator('.exchange-stages>div')
  await expect(boxes.nth(0)).toContainText('知識確認必要')
  await expect(boxes.nth(1)).toContainText('技能確認免除の対象')
  await checkA11y(page)
  const log = await saved(page)
  expect(log.facts).toEqual({ swapIssuer: 'in', swapSpecial: 'general' })
  expect(log.decision.values).toEqual({ knowledgeNeeded: 1, skillNeeded: 0 })
  expect(log.decision.refs).toContain('trafficOrder.34_4.1')
})
test('発給国を一覧から選ぶ。表示する全項目を重複なく照合し、追加の質問を省く', async ({ page }) => {
  await ask(page, '外免切替の知識確認は免除される？')
  const select = page.getByLabel('発給国・地域・州の一覧から選ぶ', { exact: true })
  const entries = await select
    .locator('optgroup option')
    .evaluateAll((nodes) => nodes.map((n) => [(n as HTMLOptionElement).value, n.textContent]))
  expect(entries).toHaveLength(38)
  expect(Object.fromEntries(entries)).toEqual(swapIssuers)
  await select.selectOption('at')
  await check(page, '知識・技能の両方が免除の対象です')
  await expect(page.locator('.exchange-origin')).toContainText('オーストリア')
  expect((await saved(page)).facts).toEqual({ swapIssuer: 'at' })
})
test('通算89日を90日の目安と比較し、日数・不足・不足の理由を保存', async ({ page }) => {
  await ask(
    page,
    '外免切替で有効な外国の運転免許と相当する第一種を希望。免許取得後の有効期間中に発給国に通算89日滞在したことは証明できる。神奈川で足りる？',
    320,
  )
  await check(page, '通算90日まであと1日です')
  const card = page.getByRole('region', { name: '発給国での滞在日数' })
  await expect(card).toContainText('あと1日')
  await expect(card).toContainText('神奈川県警の目安')
  await checkA11y(page)
  const log = await saved(page)
  expect(log.decision.values).toEqual({
    covers: 0,
    blockedAt: 'provenResidence',
    confirmedDays: 89,
    stayGap: 1,
  })
  expect(log.decision.refs).toContain('trafficOrder.34_4.2')
})
test('海外にいた日数だけでは足りない。誰が発給した免許のどの時期か確認する', async ({ page }) => {
  await ask(page, '外免切替したい。海外に90日いました。滞在期間は足りますか？')
  await choose(page, '有効な現地の本免許')
  await choose(page, /相当する第一種/)
  await expect(page.locator('.ask-options')).toContainText('取得日や滞在の証明が不足')
  await choose(page, /証明できる日数を入力/)
  await expect(page.locator('#consult-reply')).toHaveValue('')
  await reply(page, '通算89日間')
  await check(page, '通算90日まであと1日です')
})
test('45問と69点の例で、どちらに足りないかを色と文字で区別', async ({ page }) => {
  await ask(page, '外免切替で知識確認は50問中45問正解、技能確認69点。合格ラインは？', 320)
  await check(page, '技能確認であと1点必要です')
  const rows = page.locator('.exchange-score')
  await expect(rows).toHaveCount(2)
  await expect(rows.first()).toHaveAttribute('data-met', 'true')
  await expect(rows.first()).toContainText('基準に到達')
  await expect(rows.last()).toHaveAttribute('data-met', 'false')
  await expect(rows.last()).toContainText('あと1点')
  await checkA11y(page)
  expect((await saved(page)).facts).toEqual({ swapPart: 'both', swapCorrect: 45, swapScore: 69 })
})
test('文章の50問と正解数を区別する。44問では実技の得点を聞かない', async ({ page }) => {
  await ask(page, '外免切替の知識確認50問と技能確認の合格ラインは？', 320)
  await expect(page.locator('.ask-options')).toContainText('44問')
  await choose(page, /44問/)
  await check(page, '正解があと1問必要です')
  await expect(page.locator('.exchange-score')).toHaveCount(1)
  await expect(page.locator('.exchange-box')).toContainText('技能の点数は使いません')
  const log = await saved(page)
  expect(log.facts).toEqual({ swapPart: 'both', swapCorrect: 44 })
  expect(log.decision.values).not.toHaveProperty('skillGap')
})
test('採点範囲外は入力時に止める。訂正後は知識と実技を一緒に確認', async ({ page }) => {
  await ask(page, '外免切替の知識と技能の合格点は？')
  await reply(page, '51問')
  await expect(page.locator('#ask-error')).toBeVisible()
  await reply(page, '50問中45問正解')
  await reply(page, '100点満点中70点')
  await check(page, '知識と技能の両方が基準に達しています')
  await expect(page.locator('.exchange-score[data-met=true]')).toHaveCount(2)
})
test('日本国内の運転と切替と年収の別手続を一つの質問で確認', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./#ask')
  const { record } = await walkCompound(page, journeys.find((j) => j.id === 'exchange-triple')!)
  expect(record.inputs.find((i) => i.id === 'salary')?.facts?.gross).toBe(50000000)
  expect(record.inputs.find((i) => i.id === 'swapcheck')?.facts).toEqual({ swapIssuer: 'fr' })
  expect(record.inputs.find((i) => i.id === 'visitdocs')?.facts?.translator).toBe('consulate')
})
test('事例の入力欄でも結果と質問不足の表示を切り替える', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 })
  await page.goto('./#case/swapmarks-both')
  await expect(page.locator('.exchange-score')).toHaveCount(2)
  await fit(page)
  await page.goto('./#case/swapmarks-pending')
  await expect(page.locator('.exchange-box')).toHaveCount(0)
})
