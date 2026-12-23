import { expect, test } from '@playwright/test'
import { ask, choose, fit, check, saved, reply } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import type { Citation } from '../src/source.ts'

test.beforeEach(({ page }) => {
  page.setDefaultTimeout(10000)
})
test('荷物の幅が上限ちょうどでも右側の1mm超過を強調する。180mmとの差をログから追える', async ({ page }) => {
  await ask(page, '車幅1.8mで積載物の幅は2.16m。左に17.9cm、右に18.1cmはみ出します。', 320)
  await choose(page, /四輪自動車/)
  await choose(page, /実際の荷物/)
  await check(page, '幅または左右のはみ出しが制限を超えます')
  const comparison = page.getByRole('region', { name: '上限と実測値の比較' })
  await expect(comparison.locator('li b')).toHaveText(['上限と同じ', '上限以内', '1mm超過'])
  await expect(comparison.locator('li strong')).toHaveText(['2,160mm', '179mm', '181mm'])
  await expect(comparison.locator('.cargo-over')).toContainText('右側')
  await expect(page.locator('.ask-result .badge')).toContainText('積載制限を超過')
  await checkA11y(page)
  const record = await saved(page)
  expect(record.decision.values).toEqual({
    sizeLimit: 2160,
    protrusionLimit: 180,
    withinSize: 1,
    withinFirst: 1,
    withinSecond: 0,
  })
  expect(record.citations.map((c: Citation) => c.key)).toEqual(
    expect.arrayContaining(['traffic.57.1', 'trafficOrder.22.1', 'traffic.58.2']),
  )
})
test('測る場所を前後で切替。候補と小数入力を組み合わせ、1mmより細かい端数は拒否', async ({ page }) => {
  await ask(page, 'トラックの積荷は後ろに何センチまではみ出せる？', 375)
  await choose(page, /実際の荷物/)
  await reply(page, '5m')
  await reply(page, '6m')
  const diagram = page.locator('.cargo-sketch')
  await expect(diagram.getByRole('img')).toHaveAccessibleName(/車体の端から前に出る部分/)
  await checkA11y(page)
  await fit(page)
  await reply(page, '0.5001m')
  await expect(page.locator('main')).toContainText('1mm単位で表せる値')
  await choose(page, '50cm')
  await expect(diagram.getByRole('img')).toHaveAccessibleName(/車体の端から後に出る部分/)
  await reply(page, '0.5m')
  await check(page, '長さと前後のはみ出しは一般の範囲内です')
  await expect(page.locator('.cargo-key b')).toHaveText(['上限と同じ', '上限と同じ', '上限と同じ'])
})
test('車検証の350kgと350.001kgを整数で比較し、差分を1gと表示', async ({ page }) => {
  await ask(page, '車検証の最大積載量は350kgです。荷物の重さは350.001kg', 1100)
  await choose(page, /車検証等の最大積載/)
  await choose(page, /実際の荷物/)
  await check(page, '積載重量の制限を超えます')
  await expect(page.locator('.cargo-key b')).toHaveText('1g超過')
  await expect(page.locator('.cargo-reading strong')).toHaveText('350.001kg')
  await checkA11y(page)
  const record = await saved(page)
  expect(record.decision.values).toEqual({ weightLimit: 350000, excessWeight: 1 })
})
test('指定道路を明示してから荷台を引く。区分不明では測定を求めず保留', async ({ page }) => {
  await ask(page, 'トラックに積める荷物の高さは地上から何メートルまでですか？', 390)
  await choose(page, /公安委員会/)
  await reply(page, '4.1m')
  await choose(page, /実際の荷物/)
  await reply(page, '1.4m')
  await reply(page, '2.7m')
  await check(page, '積載物の高さは制限の範囲内です')
  await expect(page.locator('.cargo-reading strong')).toHaveText(['2,700mm', '4,100mm'])
  await expect(page.locator('.cargo-output p')).toContainText('1,400mm')
  await ask(page, 'トラックの荷物の高さの上限だけ知りたい', 320)
  await choose(page, /指定が不明/)
  await expect(page.locator('.ask-result h2')).toHaveText('個別の確認が必要です')
  await expect(page.locator('.cargo-output')).toHaveCount(0)
  await fit(page)
})
test('自動二輪は装置の長さで上限を表示。上限だけに変更したときは荷物の実測値を使わない', async ({ page }) => {
  await ask(page, 'バイクの積載装置の長さは40cm、荷物は何cmまではみ出せる？', 320)
  await choose(page, /側車のない自動二輪車/)
  await choose(page, /上限だけ/)
  await check(page, '長さは700mmまで、前後は各300mmまで')
  await expect(page.getByRole('region', { name: '積載の上限' }).locator('li')).toHaveCount(3)
  await ask(page, 'トラックの長さは5mで荷物の長さは6m。前に50cm、後ろに50cmはみ出します。', 960)
  await choose(page, /上限だけ/)
  await check(page, '長さは6,000mmまで、前後は各500mmまで')
  await expect(page.locator('.cargo-key b')).toHaveCount(0)
  const record = await saved(page)
  expect(record.decision.values).toEqual({ sizeLimit: 6000, protrusionLimit: 500 })
  expect(record.facts).toEqual({ vehicle: 'car', base: 5000, mode: 'limit' })
})
test('許可申請先だけを尋ねたら測定を開始せずに案内し、申請手続の根拠を開ける', async ({ page }) => {
  await ask(page, '制限外積載の許可を申請するにはどこに行けばいいですか？', 360)
  const card = page.locator('.street-answer[data-guide="cargo-limits"]')
  await expect(card).toContainText('出発地を管轄する警察署')
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await card.locator('.trade-evidence>summary').click()
  await expect(card).toContainText('道路交通法施行規則')
  await checkA11y(page)
  await fit(page)
})
