import { test, expect, type Page } from '@playwright/test'
import { ask, choose, reply, fit, check, saved } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import { walkCompound } from '../scripts/walk-compound.ts'
import { lightingJourneys } from '../checks/lighting-consult.ts'

const q = [
  '昼間に一般道の暗いトンネルで視界50m、普通車は点灯が必要？',
  '夜間の一般道に普通車を駐車。車道幅5.5mですべて消灯。ハザードが必要？',
  '夜に対向車にまぶしいハイビーム点灯中でロービームあり、光度10,001cd。下向きにする？',
  '車で水たまりを通る前に泥はねを防ぐには？',
]
const panel = (page: Page) => page.getByRole('region', { name: '相談とは別の比較例' })
test.beforeEach(({ page }) => page.setDefaultTimeout(24000))
async function compare(page: Page, pairs: [string, RegExp][]) {
  const root = panel(page)
  await expect(root.locator('svg[role="img"]')).toHaveCount(1)
  for (const [name, expectation] of pairs) {
    const button = root.getByRole('button', { name, exact: true })
    await button.focus()
    await button.press('Space')
    await expect(button).toBeFocused()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(root.locator('.li-story strong')).toHaveText(expectation)
    await expect(root.locator('.li-select [aria-pressed=true]')).toHaveCount(1)
  }
  await checkA11y(page)
  for (const width of [1280, 970, 760, 650, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 844 })
    await fit(page)
    expect(
      await root.evaluate((r) =>
        [r, ...r.querySelectorAll('button,p,strong,a')]
          .filter((x) => x.scrollWidth > x.clientWidth + 1)
          .map((x) => x.textContent),
      ),
      String(width),
    ).toEqual([])
    expect(
      await root
        .getByRole('button')
        .evaluateAll((nodes) => nodes.every((n) => n.getBoundingClientRect().height >= 44)),
    ).toBe(true)
  }
}
test('昼間の暗い一般道50m。昼夜と道路を替えても、判定ログに入るのは相談した場面', async ({ page }) => {
  await ask(page, q[0])
  await check(page, '走行中は点灯が必要です')
  const root = panel(page)
  await expect(root.locator('footer')).toContainText('判定条件と一致')
  await expect(root.locator('.li-ref a').first()).toHaveAttribute('href', '#laws/text/trafficOrder/19/1')
  await compare(page, [
    ['51m', /条件に当たりません/],
    ['夜の一般道', /例外です/],
    ['49m', /点灯が必要です/],
    ['昼の高速等', /点灯が必要です/],
    ['201m', /当たりません/],
    ['夜の高速等', /例外です/],
    ['199m', /点灯が必要です/],
  ])
  await expect(root.locator('footer')).not.toContainText('判定条件と一致')
  await expect(root.locator('.li-ref a').first()).toHaveAttribute('href', '#laws/text/trafficOrder/18/1')
  const log = await saved(page)
  expect(log.facts).toEqual({ lightTime: 'dark', lightRoad: 'street', darkRange: 50, lampVehicle: 'car' })
  expect(log.decision.refs).toContain('trafficOrder.19.1')
  expect(log.decision.values.lampDuty).toBe(1)
})
test('5.50mの夜間駐車。照明と表示の例外、高速道路、幅を区別する', async ({ page }) => {
  await ask(page, q[1], 320)
  await choose(page, /照明や器材の条件/)
  await check(page, 'ハザードまたは尾灯を点灯してください')
  await compare(page, [
    ['照明あり', /後方50m/],
    ['表示あり', /例外/],
    ['高速道路等', /点灯してください/],
    ['5.49m', /5.5m/],
    ['5.51m', /点灯してください/],
  ])
  await expect(panel(page).locator('.li-ref a').last()).toHaveAttribute('href', /#page=75$/)
  const log = await saved(page)
  expect(log.facts.parkWidth).toBe(550)
  expect(log.facts.parkPlace).toBe('none')
  expect(log.decision.values).toEqual({ parkLamp: 1, lit: 0 })
})
test('夜のすれ違い。最初は相談の光度と一致し、1万cdちょうど・装備別の操作を見比べられる', async ({
  page,
}) => {
  await ask(page, q[2], 360)
  await check(page, '上向きから切り替えてください')
  const root = panel(page)
  await expect(root.locator('.li-level [aria-pressed=true]')).toHaveText('10,001')
  await compare(page, [
    ['10,000', /入りません/],
    ['9,999', /入りません/],
    ['他の装備', /入りません/],
    ['10,001', /減光/],
    ['原付', /入りません/],
    ['10,001', /減光/],
  ])
  const log = await saved(page)
  expect(log.facts.beamCd).toBe(10001)
  expect(log.decision.values.dimMethod).toBe('switch')
})
test('水たまりでの対策。人に水がかかった場合は個別の確認へ', async ({ page }) => {
  await ask(page, q[3])
  await check(page, '泥や水をはねないようにする義務があります')
  await compare(page, [
    ['徐行した', /決まりません/],
    ['人にかかった', /個別の確認/],
  ])
  await expect(panel(page)).toContainText('金額や責任はここでは決まりません')
  const log = await saved(page)
  expect(log.facts).toEqual({ spraySurface: 'puddle', sprayWhen: 'before' })
})
test('昼のトンネルだけで車種や暗さを決めず、視界を確認し、根拠条文を開ける', async ({ page }) => {
  await ask(page, '昼間のトンネルでライトが必要？')
  const list = page.getByRole('group', { name: '前提を選ぶ' })
  await expect(list.getByRole('button')).toHaveCount(3)
  await list.getByRole('button', { name: /普通乗用車/ }).click()
  await reply(page, '昼間で暗い')
  await expect(page.locator('.ask-options')).toContainText('高速自動車国道')
  await reply(page, '50メートル')
  await expect(page.locator('#consult-reply')).toHaveAttribute('aria-invalid', 'true')
  await reply(page, '一般道')
  await reply(page, '50メートル')
  await check(page, '走行中は点灯が必要です')
  await panel(page).locator('a[href="#laws/text/trafficOrder/19/1"]').click()
  await expect(page).toHaveURL(/#laws\/text\/trafficOrder\/19\/1$/)
  await expect(page.locator('main')).toContainText(/五十メートル/)
  await fit(page)
})
test('相手への影響が分からない場合、装備や光度を補わず保留理由を示す', async ({ page }) => {
  await ask(page, '夜に対向車の交通を妨げるおそれがあるか分からない。ハイビームを使える？')
  await reply(page, '夜間')
  await reply(page, 'わからない')
  await expect(page.locator('.ask-result')).toContainText('位置関係')
  const log = await saved(page)
  expect(log.facts).toEqual({ lightTime: 'night', beamTraffic: 'other' })
  expect(log.decision.status).toBe('review')
})
for (const [id, label, points] of [
  ['light-mixed', '無灯火', '1点'],
  ['light-water', '泥はね運転', '対応行なし'],
] as const)
  test('年収5000万円、運転者の義務と反則金表を分けて表示する。' + label, async ({ page }) => {
    const j = lightingJourneys.find((x) => x.id === id)!
    await ask(page, j.question)
    const sheet = page.locator('.tl-panel').first()
    await expect(sheet).toContainText(label)
    await expect(sheet.locator('.tl-row dd')).toHaveText(['6,000円', points])
    await expect(page.locator('.plan-answers')).toContainText('5,000万円')
    await fit(page)
  })
for (const id of ['light-full', 'light-four', 'light-cutoff', 'light-walk'])
  test('複合相談を回答して根拠と入力の引き継ぎを照合する ' + id, async ({ page }) => {
    await page.goto('./#ask')
    const j = lightingJourneys.find((x) => x.id === id)!
    const result = await walkCompound(page, j)
    expect(result.turns).toHaveLength(j.cases.length)
    await fit(page)
  })
