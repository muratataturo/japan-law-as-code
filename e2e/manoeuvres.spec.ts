import { test, expect, type Page } from '@playwright/test'
import { ask, choose, check, fit, reply, saved } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import { movementJourneys } from '../checks/manoeuvre-consult.ts'
import { walkCompound } from '../scripts/walk-compound.ts'
const panel = (page: Page, name: string) => page.getByRole('region', { name, exact: true })
test.beforeEach(({ page }) => page.setDefaultTimeout(10000))
test('左折の30mと進路変更の3秒を区別。回答内から判断手順、条文、公的資料、保存した根拠に進む', async ({
  page,
}) => {
  await ask(page, '交差点で左折するなら合図は何メートル前から出せばいいですか', 320)
  await check(page, '左の合図は交差点の手前の側端の30m手前からです')
  const card = panel(page, '曲がる合図')
  await expect(card).toContainText('交差点の手前の側端')
  await expect(card).toContainText('完了後に消す')
  await expect(card.locator('.mv-diagram')).toHaveCount(1)
  const sources = panel(page, '判断の流れと根拠条文')
  await expect(sources.locator('.ref-link:visible')).toHaveCount(1)
  await expect(sources.locator('.ref-link:visible')).toContainText('道路交通法施行令')
  await sources.locator('summary').click()
  await expect(sources.locator('.steps')).toContainText('30メートルの起点')
  await expect(sources.locator('.steps')).toContainText('合図を終える時点')
  await expect(sources.getByRole('link').first()).toHaveAttribute(
    'href',
    /^https:\/\/www\.npa\.go\.jp\/.+#page=52$/,
  )
  await fit(page)
  await checkA11y(page)
  const log = await saved(page)
  expect(log.decision.values).toEqual({ origin: 'edge', side: 'left', metres: 30 })
  expect(log.decision.refs).toContain('trafficOrder.21.1')
  await ask(page, '右に進路を変更する合図は何秒前？')
  await check(page, '進路を変える3秒前に合図します')
  await expect(panel(page, '進路を変える合図')).toContainText('右に合図')
})
test('別の速度をキーボードと候補で試しても元の条件と距離・時間は変えない', async ({ page }) => {
  await ask(page, '合図の３秒を時速６０キロの距離に換算すると？', 320)
  await check(page, '時速60kmでの3秒は50.0mです')
  const view = panel(page, '秒数と距離の比較')
  await expect(view.locator('.mv-bars').first()).toContainText('1.8秒')
  await view.locator('summary').click()
  const lab = view.locator('.mv-lab')
  await lab.getByRole('button', { name: '36 km/h で比較' }).click()
  const slider = lab.getByRole('slider', { name: /比較用の時速/ })
  await expect(slider).toHaveValue('36')
  await expect(lab).toContainText('30mと同じ')
  await slider.press('ArrowRight')
  await expect(slider).toHaveValue('37')
  await expect(lab).toContainText('30.8 m')
  await lab.getByRole('button', { name: '元に戻す' }).click()
  await expect(slider).toHaveValue('60')
  await lab.getByRole('button', { name: '30 km/h で比較' }).click()
  await expect(lab).toContainText('25.0 m')
  await fit(page)
  await checkA11y(page)
  const log = await saved(page)
  expect(log.facts).toEqual({ signalSpeed: 60 })
  expect(log.decision.values).toEqual({ distanceTenths: 500, timeTenths: 18, relation: 'longer' })
})
test('環状交差点の最初と二番目を一枚で比較。行き先未定なら聞き返す', async ({ page }) => {
  await ask(page, '環状交差点の最初と二番目の出口での合図はいつ？', 390)
  await check(page, '出る場所に応じて左の合図を出します')
  const card = panel(page, '環状交差点を出るとき')
  await expect(card.locator('.mv-diagram')).toHaveCount(2)
  await expect(card).toContainText('入った時')
  await expect(card).toContainText('直前の出口の横を通過した時')
  const log = await saved(page)
  expect(log.facts).toEqual({ ringExit: 'both' })
  expect(log.decision.refs).toContain('trafficOrder.21.2')
  await ask(page, '環状交差点の1つ目か2つ目の出口ならいつ合図が必要？', 320)
  await expect(page.locator('.ask-options[data-road-choice=ringExit] button')).toHaveCount(4)
  await reply(page, '1つ目')
  await page.getByRole('button', { name: 'この条件で判定する', exact: true }).click()
  await expect(card.locator('.mv-diagram')).toHaveCount(1)
  await expect(card).toContainText('最初の出口')
  await fit(page)
})
test('標示の図を見てから選択。黄色だけでは決めず後続車と例外を尋ねる', async ({ page }) => {
  await ask(page, '車線変更が禁止される条件は？', 320)
  await choose(page, '必要な進路変更')
  await choose(page, /おそれなし/)
  const menu = page.locator('.ask-options[data-road-choice=laneLine]')
  await expect(menu.getByRole('button')).toHaveCount(6)
  await expect(menu.locator('svg.mv-line')).toHaveCount(5)
  await expect(menu.getByRole('button', { name: /矢羽根/ })).toBeVisible()
  await fit(page)
  await checkA11y(page)
  await choose(page, /白と黄が並び/)
  await reply(page, '右折の準備')
  await check(page, 'この黄色の線を越えて進路変更はできません')
  const card = panel(page, '進路変更の確認')
  await expect(card).toHaveAttribute('data-blocked', 'true')
  await expect(card).toContainText('白と黄のうち黄側')
  const log = await saved(page)
  expect(log.facts).toEqual({
    lanePurpose: 'reason',
    laneDanger: 'clear',
    laneLine: 'parallel',
    laneException: 'normal',
  })
  expect(log.decision.status).toBe('unmet')
  expect(log.decision.refs).toContain('traffic.26_2.3')
})
test('後方の記述が矛盾するときに聞き返す。危険があれば工事で通れないときも標示の例外を確認しない', async ({
  page,
}) => {
  await ask(
    page,
    '工事で今の車線が通れない。同方向の黄色い実線です。後続車なし、でも後方から来る車に急ブレーキをかけさせるおそれがある。進路変更できる？',
    390,
  )
  await choose(page, /おそれあり/)
  await page.getByRole('button', { name: 'この条件で判定する', exact: true }).click()
  await expect(panel(page, '進路変更の確認')).toContainText('急な操作のおそれ')
  const log = await saved(page)
  expect(log.facts).toEqual({ lanePurpose: 'reason', laneDanger: 'danger' })
  expect(log.decision.status).toBe('unmet')
  expect(log.decision.refs).toContain('traffic.26_2.2')
})
test('停止・後退の灯火と手の合図、右折の位置を別に検算する', async ({ page }) => {
  await ask(page, '車をバックさせる合図はどうやるの', 320)
  await check(page, '後退灯か、手で合図します')
  await expect(panel(page, '灯火と手の合図')).toContainText('手のひらを後ろ')
  expect((await saved(page)).decision.values).toEqual({ lamp: 'reverse', moment: 'action' })
  await ask(page, '普通車の右折はどっちの側に寄れば良いですか？', 320)
  await reply(page, '交差点で右折')
  await reply(page, '指定なし')
  await reply(page, '一方通行')
  await page.getByRole('button', { name: 'この条件で判定する', exact: true }).click()
  const card = panel(page, '曲がる前と曲がる時')
  await expect(card).toContainText('右側端')
  await expect(card).toContainText('中心の内側')
  await fit(page)
  const log = await saved(page)
  expect(log.decision.refs).toContain('traffic.34.4')
})
test('複合相談で進路変更と合図を分け、時期を守っても禁止条件が消えないことを示す', async ({ page }) => {
  test.setTimeout(100000)
  for (const id of ['lane-switch', 'lane-yellow', 'lane-works', 'lane-three-scale']) {
    const j = movementJourneys.find((x) => x.id === id)!
    await page.setViewportSize({ width: id === 'lane-switch' ? 1200 : 320, height: 844 })
    await page.goto('about:blank')
    await page.goto('./#ask')
    const { record } = await walkCompound(page, j)
    expect(record.inputs).toHaveLength(j.cases.length)
    const board = panel(page, '動作ごとの確認')
    if (id === 'lane-switch' || id === 'lane-three-scale') {
      await expect(board).toContainText('3秒前')
      await expect(board).toContainText('30m手前')
    }
    if (id === 'lane-yellow' || id === 'lane-three-scale') await expect(board).toContainText('禁止条件に該当')
    if (id === 'lane-works') await expect(board).toContainText('別々に確認')
    await fit(page)
  }
})
