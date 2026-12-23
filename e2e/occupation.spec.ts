import { test, expect, type Page } from '@playwright/test'
import { ask, choose, check, reply, fit, saved } from './consult-actions.ts'
import { checkA11y } from './support.ts'

test.beforeEach(({ page }) => page.setDefaultTimeout(10000))
const expand = async (page: Page) => {
  const panel = page.locator('.occ-panel')
  await panel.locator('summary').click()
  await fit(page)
  return panel
}
async function compare(page: Page, label: RegExp) {
  await page.locator('.occ-compare').getByRole('button', { name: label }).click()
  await page.locator('.tabs').getByRole('button', { name: 'JSON', exact: true }).click()
  const data = JSON.parse(await page.locator('.tab-body pre').innerText())
  return data.record
}
test('短い健診の相談から目的を選ぶ。氏名や所見の入力を求めない', async ({ page }) => {
  await ask(page, '勤務先での健診', 320)
  const options = page.getByRole('group', { name: '前提を選ぶ' })
  await expect(options.getByRole('button')).toHaveCount(7)
  await expect(options).toContainText('監督署への報告')
  await expect(page.getByRole('button', { name: 'この条件で判定する' })).toHaveCount(0)
  await fit(page)
  await checkA11y(page)
  await options.getByRole('button', { name: /時期と回数/ }).click()
  await choose(page, /深夜業を含む業務/)
  await check(page, '配置替えの際と、6か月以内ごとに1回')
  const panel = page.getByRole('region', { name: '健診の実施時期' })
  await expect(panel.locator('dd')).toHaveText([
    '原則、一般健診',
    'その都度',
    '6か月以内ごと',
    '12か月以内ごと',
  ])
  const record = await saved(page)
  expect(record.facts).toEqual({ exam: 'night' })
  expect(record.decision.refs).toEqual(expect.arrayContaining(['safetyRules.13.1', 'safetyRules.45.1']))
})
test('総数49人では内数だけを確認。比較例の判定を個別のログで検証', async ({ page }) => {
  await ask(page, '事務所で常時49人です。男女別の休養室は必要ですか？')
  await expect(page.getByText('そのうち常時使う女性は何人ですか？', { exact: true })).toBeVisible()
  await choose(page, '30人')
  await check(page, '男女別に、横になれる休養室か休養所が必要です')
  const panel = await expand(page)
  await expect(panel.locator('.occ-level strong')).toHaveText(['49人', '30人'])
  await expect(panel.locator('.occ-level em')).toHaveText(['基準未満', '基準に到達'])
  await expect(panel.locator('.occ-compare button strong')).toHaveText(['対象外', '対象', '対象'])
  await checkA11y(page)
  const separate = await compare(page, /女性29人/)
  expect(separate.facts).toEqual({ place: 'office', workers: 49, women: 29 })
  expect(separate.decision.values.lying).toBe(0)
  expect(separate.decision.refs).toContain('office.21.1')
  expect(separate.decision.refs).not.toContain('safetyRules.618.1')
})
test('総数30人のとき35人は候補に出さない。31人を手入力したら確認を求める', async ({ page }) => {
  await ask(page, 'オフィスで常時30人。休養室は必要ですか？', 320)
  await expect(page.locator('.ask-options')).toContainText('29人')
  await expect(page.locator('.ask-options')).not.toContainText('35人')
  await reply(page, '31人')
  await expect(page.getByText(/女性の人数が総数を超えています/).first()).toBeVisible()
  await expect(page.locator('.occ-panel')).toHaveCount(0)
  await fit(page)
})
test('50人なら内数を尋ねない。工場には事務所の設置根拠を使わない', async ({ page }) => {
  await ask(page, '工場の現場で常時50人。横になれる休養室は必要？', 375)
  await check(page, '男女別に、横になれる休養室か休養所が必要です')
  await expect(page.locator('.occ-caption')).toContainText('女性の人数を聞かず')
  const log = await saved(page)
  expect(log.facts).toEqual({ place: 'floor', workers: 50 })
  expect(log.decision.refs).toContain('safetyRules.618.1')
  expect(log.decision.refs).not.toContain('office.21.1')
})
test('パート週29時間59分。1分先の別例と根拠を再計算', async ({ page }) => {
  await ask(
    page,
    '通常業務の無期雇用のパートは週29時間59分、通常の労働者は週40時間。健康診断の対象ですか？',
    390,
  )
  await check(page, '週の時間が4分の3未満です')
  const panel = await expand(page)
  await expect(panel.locator('.occ-caption')).toContainText('あと1分')
  await expect(panel.locator('.occ-compare button strong')).toHaveText(['対象外', '対象', '対象'])
  await checkA11y(page)
  const record = await compare(page, /週30時間\s*対象/)
  expect(record.facts).toEqual({ job: 'ordinary', term: 'open', weekly: 1800, usual: 2400 })
  expect(record.decision.status).toBe('met')
  expect(record.decision.values).toEqual({ minMonths: 12, required: 1, threshold: 1800 })
})
test('入力順に勤務先、雇用の見込み、本人と通常の人の時間。端数の境目を切り上げる', async ({ page }) => {
  await ask(page, 'アルバイトでも会社の健診を受けられますか？', 320)
  await choose(page, /通常の業務/)
  await choose(page, /いずれかが1年以上/)
  await reply(page, '週28時間8分')
  await choose(page, '37時間30分')
  await check(page, '一般健康診断の対象です')
  await expect(page.locator('.occ-caption')).toContainText('切り上げ')
  const d = await saved(page)
  expect(d.facts).toEqual({ job: 'ordinary', term: 'year', weekly: 1688, usual: 2250 })
})
test('49人でも歯科の定期報告は別。案内から報告義務のログへ', async ({ page }) => {
  await ask(page, '常時49人の事業場で定期健康診断結果報告書は必要ですか？', 320)
  await check(page, '50人未満。52条1項による報告の対象外です')
  const panel = await expand(page)
  await expect(panel.locator('button strong')).toHaveText(['対象外', '対象', '対象'])
  const d = await compare(page, /有害業務の定期歯科健診/)
  expect(d.facts).toEqual({ kind: 'dental' })
  expect(d.decision.refs).toContain('safetyRules.52.2')
  expect(d.decision.refs).toContain('safetyOrder.22.3')
})
test('起算は実施か書面提出か。3つの経路の意見聴取期限', async ({ page }) => {
  await ask(page, '会社の定期健康診断の結果をいつまで保存しますか？')
  await check(page, '個人票は5年保存。本人には遅滞なく通知')
  const panel = await expand(page)
  await expect(panel.locator('.occ-events')).toContainText('健診実施日から3か月以内')
  await expect(panel.locator('button strong')).toHaveText(['3か月以内', '3か月以内', '2か月以内'])
  await checkA11y(page)
  const log = await compare(page, /深夜業の自発的健診/)
  expect(log.decision.detail).toContain('証明書面の提出日から2か月以内')
  expect(log.decision.refs).toContain('safetyRules.51_2.2')
})
test('休憩の長さと場所を区別。有害作業場に外部設備の根拠を表示', async ({ page }) => {
  await ask(page, '休む場所の設置', 375)
  const choices = page.getByRole('group', { name: '前提を選ぶ' })
  await expect(choices.getByRole('button')).toHaveCount(5)
  await choices.getByRole('button', { name: /普段の休憩/ }).click()
  await choose(page, /有害なガス/)
  await check(page, '作業場の外に休憩設備を設ける義務があります')
  const d = await saved(page)
  expect(d.decision.rule).toBe('restspace')
  expect(d.decision.refs).toContain('safetyRules.614.1')
})
