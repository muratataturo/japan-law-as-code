import { test, expect, type Page } from '@playwright/test'
import { ask, choose, reply, fit, check, saved } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import { walkCompound } from '../scripts/walk-compound.ts'
import { roadlaneJourneys } from '../checks/roadlane-consult.ts'
const sample = (page: Page) => page.locator('.rl-panel')
test.beforeEach(({ page }) => page.setDefaultTimeout(24000))
async function compare(page: Page, variants: [string, RegExp][]) {
  const card = sample(page)
  const view = card.locator('.rl-views')
  await expect(card.locator('svg.rl-street')).toBeVisible()
  await expect(view.getByRole('button')).toHaveCount(variants.length)
  for (const [name, headline] of variants) {
    const b = view.getByRole('button', { name, exact: true })
    await b.focus()
    await b.press('Space')
    await expect(b).toHaveAttribute('aria-pressed', 'true')
    await expect(view.locator('[aria-pressed=true]')).toHaveCount(1)
    await expect(card.locator('.rl-story strong')).toHaveText(headline)
    await expect(card.locator('.rl-story')).toContainText('道路交通法')
    await expect(b).toBeFocused()
  }
  await checkA11y(page)
  for (const width of [1300, 1000, 787, 635, 440, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 844 })
    await fit(page)
    expect(
      await card.evaluate((root) =>
        [root, ...root.querySelectorAll('button,p,a,strong')]
          .filter((x) => x.scrollWidth > x.clientWidth + 1)
          .map((x) => x.textContent),
      ),
      String(width),
    ).toEqual([])
    expect(
      await view
        .getByRole('button')
        .evaluateAll((list) => list.every((a) => a.getBoundingClientRect().height >= 44)),
    ).toBe(true)
  }
}
test('バスが後ろから近づいた。混雑や専用の例を比較しても、保存するのは元の通行帯と接近の事実', async ({
  page,
}) => {
  await ask(page, '普通車でバス優先レーンを走行中、後ろから路線バスが来たらどうする？')
  await choose(page, /通常の通行/)
  await check(page, '正常な運行を妨げないよう速やかに出ます')
  await expect(sample(page).locator('[aria-pressed=true]')).toHaveText('接近')
  await compare(page, [
    ['接近', /速やかに出ます/],
    ['混雑', /入れません/],
    ['優先', /禁止されません/],
    ['専用', /使えません/],
  ])
  await expect(sample(page).locator('a')).toHaveCount(2)
  await expect(sample(page).locator('a').last()).toHaveAttribute('href', /#page=46$/)
  const r = await saved(page)
  expect(r.facts).toEqual({ busSign: 'priority', busKind: 'regular', busReason: 'plain', busFlow: 'coming' })
  expect(r.decision.values).toEqual({ busApplies: 1, busExit: 1 })
  expect(r.decision.refs).toContain('traffic.20_2.1')
})
test('右折専用から直進。車線の指定と法令上の例外を見比べても指定外の入力が残る', async ({ page }) => {
  await ask(page, '普通車で右折専用レーンから直進できる？', 320)
  await reply(page, '特になし')
  await check(page, 'その車線から指定外の方向へは進めません')
  await expect(sample(page).locator('[aria-pressed=true]')).toHaveText('指定外')
  await compare(page, [
    ['指定外', /指定外の方向/],
    ['指定と一致', /一致/],
    ['やむを得ない工事', /例外/],
  ])
  await expect(sample(page).locator('a')).toHaveAttribute('href', /#page=57$/)
  const r = await saved(page)
  expect(r.facts).toEqual({
    arrowSign: 'yes',
    arrowVehicle: 'motor',
    arrowWhy: 'none',
    arrowMatch: 'different',
  })
  expect(r.decision.status).toBe('unmet')
  expect(r.decision.refs).toContain('traffic.35.1')
})
test('751kgを入力したまま750kgちょうどと指定・追越しを試す。表示だけで聞き返しやログが変わらない', async ({
  page,
}) => {
  await ask(page, '車両総重量751kgのトレーラーを引いて高速道路のどこを走る？', 380)
  await choose(page, /対象の自動車で、構造/)
  await choose(page, /高速自動車国道・特別な/)
  await choose(page, /通常の走行/)
  await check(page, '左から第1通行帯を通行します')
  await expect(sample(page).locator('[aria-pressed=true]')).toHaveText('751 kg')
  await compare(page, [
    ['751 kg', /第1通行帯/],
    ['区分の指定', /指定された車両通行帯/],
    ['追越し', /直近の右側/],
    ['750 kg', /特則は対象外/],
  ])
  await expect(sample(page).locator('a')).toHaveAttribute('href', /#page=74$/)
  const r = await saved(page)
  expect(r.facts).toEqual({ towUnit: 'equipped', trailerGross: 751, towRoad: 'express', towCase: 'plain' })
  expect(r.decision.values).toEqual({ towHeavy: 1, towSpecial: 1, towFirst: 1 })
  expect(r.decision.refs).toContain('traffic.51_4.1')
})
test('750kgの空車重量を総重量に使わず、よく使う重量を表示。750kgの選択後は道の指定を尋ねない', async ({
  page,
}) => {
  await ask(page, '空車重量750kgのトレーラーを引く。高速ではどのレーンを走る？', 360)
  await choose(page, /対象の自動車で、構造/)
  await expect(page.locator('#consult-reply')).toHaveValue('')
  const opt = page.locator('.ask-options')
  await expect(opt).toContainText('751')
  await choose(page, /750\s*kg/i)
  await check(page, '重被牽引車の通行帯の特則は対象外です')
  const r = await saved(page)
  expect(r.facts).toEqual({ towUnit: 'equipped', trailerGross: 750 })
  expect(r.decision.values).toEqual({ towHeavy: 0 })
})
test('給与・通行の可否・仮定した反則金を分け、比較例の前に例外の有無を確認できる', async ({ page }) => {
  await ask(page, '年収5000万円の会社員の税金と、普通車で右折専用レーンから直進したら反則金と点数は？', 390)
  const notice = page.locator('.rl-link')
  await expect(notice).toContainText('違反が成立する場合')
  await expect(notice).toContainText('年収や税額は反則金に影響しません')
  await expect(page.locator('.of-notice')).toHaveCount(0)
  await expect(page.locator('.plan-open')).toHaveCount(3)
  await checkA11y(page)
  await fit(page)
  await notice.getByRole('button', { name: /交差点の車線/ }).click()
  await choose(page, /緊急自動車の優先に従うため/)
  await check(page, '指定に従う義務には例外があります')
  await expect(sample(page)).toContainText('比較例')
})
for (const [name, keys] of [
  ['給与・通行方法と反則金、車種ごとの問合せ', ['lane-trio', 'lane-mixed', 'lane-full']],
  ['優先と専用、左折と通行帯違反', ['lane-priority', 'lane-only', 'lane-sign-left']],
  ['原付の二段階右折、直進、右左折', ['lane-turn', 'lane-straight', 'lane-short']],
  ['けん引と重量、速度超過の数値を切り分ける', ['lane-slow', 'lane-marked', 'lane-ton']],
  ['通行帯の指定と現場の例外を確認し、複数違反は合算しない', ['lane-all', 'lane-joint', 'lane-emergency']],
] as const)
  test(name, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    for (const id of keys) {
      await page.goto('./#ask')
      const j = roadlaneJourneys.find((x) => x.id === id)!
      const result = await walkCompound(page, j)
      expect(result.turns).toHaveLength(j.cases.length)
      await fit(page)
      await page.goto('about:blank')
    }
  })

test('別件で聞いたときは、先の普通車を次の反則金の車種に決めない', async ({ page }) => {
  await ask(
    page,
    '左折のために普通車でバス専用レーンに入るのはいい？別件で路線バス等優先通行帯違反の反則金はいくら？',
    360,
  )
  const group = page.getByRole('group', { name: '別件の切り替え' })
  await expect(group.getByRole('button')).toHaveCount(2)
  await group.getByRole('button').nth(1).click()
  await choose(page, /通常の1件として表を見る/)
  await expect(page.locator('.ask-options')).toContainText('大型車')
  await choose(page, /大型車・中型/)
  await page.getByRole('button', { name: 'この条件で判定する', exact: true }).click()
  const r = await saved(page)
  expect(r.facts).toEqual({ rateUse: 'plain', rateCar: 'large' })
  expect(r.decision.refs).toContain('traffic.20_2.1')
})
