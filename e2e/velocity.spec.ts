import { test, expect, type Page } from '@playwright/test'
import { ask, choose, reply, check, fit, saved } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import { walkCompound } from '../scripts/walk-compound.ts'
import { walkConsult } from '../scripts/walk-consult.ts'
import { velocityJourneys } from '../checks/velocity-consult.ts'
import { velocityExamples } from '../src/examples/velocity.ts'
const qs = [
  '一般道と高速道路で普通車が30キロオーバー。通常の違反1件の反則金と基礎点数は？',
  '一般道の制限速度50キロのところを普通車で68キロ出した。通常の表では反則金はいくら？',
  '普通車の速度超過の反則金の一覧。一般道と高速道路を比較したい',
  '一般道路で20キロオーバーしたら反則金いくら？',
  '普通車で高速道路を35キロオーバーしました。反則金と点数は？',
  '制限速度50キロのところを時速45キロで走った。速度超過の反則金は？',
]
const board = (p: Page) => p.getByRole('region', { name: '速度超過の区分と内訳' })
const law = (p: Page) =>
  p.getByRole('region', { name: '判断の流れと根拠条文' }).locator('.ref-link:visible').first()
test.beforeEach(({ page }) => page.setDefaultTimeout(14000))
test('超過30キロを道路別に比較。1キロ動かしても元の点数と反則金、出典の表・列が残る', async ({ page }) => {
  await ask(page, qs[0], 320)
  await check(page, '時速30km超過の道路別比較')
  const b = board(page)
  await expect(b.locator('.vt-pair strong')).toHaveText(['対象外', '6点', '25,000円', '3点'])
  await expect(law(page)).toHaveText('道路交通法第125条第1項')
  await b.locator('summary').press('Enter')
  const selected = b.locator('tr[aria-current=true] th')
  await expect(selected).toHaveText(['選択中 30〜49', '選択中 30〜34'])
  await b.getByRole('slider').press('ArrowLeft')
  await expect(selected).toHaveText(['選択中 25〜29', '選択中 25〜29'])
  await expect(b.locator('.vt-try div span')).toHaveText(['18,000円 ・ 3点', '18,000円 ・ 3点'])
  await expect(b).toContainText('判定ログは 30 km/h 超過のまま')
  await b.getByRole('button', { name: '元に戻す' }).click()
  await expect(b.getByRole('slider')).toHaveValue('30')
  await b.getByRole('button', { name: '40', exact: true }).press('Enter')
  await expect(b.locator('.vt-try div span')).toHaveText(['対象外 ・ 6点', '対象外 ・ 6点'])
  await expect(b.locator('.vt-pair strong')).toHaveText(['対象外', '6点', '25,000円', '3点'])
  await fit(page)
  await checkA11y(page)
  const log = await saved(page)
  expect(log.decision.values).toEqual({ excess: 30, streetPoints: 6, expressPoints: 3, expressYen: 25000 })
  expect(log.schedule.rows[0].fine).toBeUndefined()
  expect(log.schedule.rows[0].basePoints.points).toBe(6)
  expect(log.schedule.rows[1].fine.police.thousandYen).toBe(25)
  expect(log.schedule.rows[1].basePoints.points).toBe(3)
})
test('走行68キロ・制限50キロの差。原表へのリンクは車種と該当行を保つ', async ({ page }) => {
  await ask(page, qs[1], 390)
  await check(page, '反則金12,000円・基礎1点')
  const b = board(page)
  await expect(b.locator('.vt-equation strong')).toHaveText(['68', '50', '18'])
  const link = b.getByRole('link', { name: /反則金表/ })
  await expect(link).toHaveAttribute('target', '_blank')
  const href = await link.getAttribute('href')
  expect(href).toMatch(/^#laws\/traffic\/f[\d-]+\/car$/)
  await checkA11y(page)
  const log = await saved(page)
  expect(log.schedule.rows[0].fine.link).toBe(href)
  expect(log.decision.values).toEqual({ streetYen: 12000, streetPoints: 1, excess: 18 })
  await page.goto('./' + href)
  await expect(page.locator('.tg-answer')).toContainText('12,000円')
  await fit(page)
})
test('試算と別に全14区分の一覧を記録。超過幅を勝手に補完しない', async ({ page }) => {
  await ask(page, qs[2], 1280)
  await check(page, '普通車の速度超過の一覧')
  const b = board(page)
  await expect(b.getByRole('table')).toHaveCount(2)
  await expect(b.locator('tbody tr')).toHaveCount(14)
  await b.getByRole('button', { name: '50', exact: true }).press('Enter')
  await expect(b.locator('.vt-try div span')).toHaveText(['対象外 ・ 12点', '対象外 ・ 12点'])
  await b.getByRole('slider').press('Home')
  await expect(b.getByRole('slider')).toHaveValue('1')
  await expect(b.getByRole('button', { name: '超過幅を1キロ減らす' })).toBeDisabled()
  await fit(page)
  await checkA11y(page)
  const log = await saved(page)
  expect(log.schedule.rows).toHaveLength(14)
  expect(log.facts.paceOver).toBeUndefined()
  expect(log.decision.values).toEqual({ streetFrom: 30, expressFrom: 40 })
})
test('条件と車両だけを聞き返す。応答から道路や超過幅を消さない', async ({ page }) => {
  await ask(page, qs[3], 320)
  await expect(page.locator('.ask-options button')).toHaveCount(7)
  await choose(page, '通常の1件として表を見る')
  await expect(page.locator('.ask-options')).toContainText('普通車・軽乗用車')
  await reply(page, '軽自動車')
  await check(page, '反則金15,000円・基礎2点')
  await checkA11y(page)
  expect((await saved(page)).facts).toEqual({
    paceUse: 'plain',
    paceCar: 'car',
    paceRoad: 'street',
    paceMode: 'over',
    paceOver: 20,
  })
})
test('事故の申告時は金額を出さず、最高速度以下なら車種や道路を追加で聞かない', async ({ page }) => {
  await ask(page, qs[4], 390)
  await choose(page, '事故が起きた')
  await expect(page.getByRole('heading', { name: '個別の確認が必要です' })).toBeVisible()
  await expect(page.locator('.ask-result')).toContainText('事故')
  await expect(board(page)).toHaveCount(0)
  await fit(page)
  const review = await saved(page)
  expect(review.decision.status).toBe('review')
  expect(review.schedule).toBeUndefined()
  await ask(page, qs[5], 320)
  await choose(page, '通常の1件として表を見る')
  await check(page, '入力した速度は最高速度を超えていません')
  await expect(law(page)).toHaveText('道路交通法第22条第1項')
  await expect(page.locator('.vt-equation strong')).toHaveText(['45', '50', '-5'])
  await checkA11y(page)
  expect((await saved(page)).schedule).toBeUndefined()
})
test('同じ質問の税・速度、反則金・納付期限を分ける。自転車に免許点数を出さない', async ({ page }) => {
  for (const id of ['speed-tax-road', 'speed-due-high']) {
    await page.goto('about:blank')
    await page.goto('./#ask')
    const { record } = await walkCompound(page, velocityJourneys.find((j) => j.id === id)!)
    expect(record.inputs).toHaveLength(2)
    await fit(page)
  }
  for (const id of ['speedfine-bike', 'speedfine-bike30']) {
    await page.goto('about:blank')
    await page.goto('./#ask')
    const r = await walkConsult(page, velocityExamples.find((e) => e.id === id)!)
    expect(r.reason).toBe('receipt')
    await expect(board(page)).toContainText('免許点数なし')
    await expect(board(page).locator('.vt-links a')).toHaveCount(id === 'speedfine-bike' ? 1 : 0)
    await fit(page)
  }
})

test('「別件」と明示した場合は入力を切り分け、行き来しても速度と年収を混同しない', async ({ page }) => {
  await ask(
    page,
    '年収5000万円でそれぞれの税金は？別件です。普通車で一般道を20キロオーバー。反則金と点数は？',
    390,
  )
  const entries = page.getByRole('group', { name: '別件の切り替え' }).getByRole('button')
  await expect(entries).toHaveCount(2)
  await expect(entries.first()).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.ask-topic')).toContainText('年収')
  await entries.nth(1).click()
  await expect(page.locator('.ask-topic')).toContainText('速度超過')
  await choose(page, '通常の1件として表を見る')
  await check(page, '反則金15,000円・基礎2点')
  await entries.first().press('Enter')
  await expect(page.locator('.ask-topic')).toContainText('年収')
  await expect(board(page)).toHaveCount(0)
  await entries.nth(1).press('Enter')
  await expect(board(page).locator('.vt-pair strong')).toHaveText(['15,000円', '2点'])
  await fit(page)
  await checkA11y(page)
  const log = await saved(page)
  expect(log.facts).toEqual({
    paceUse: 'plain',
    paceMode: 'over',
    paceCar: 'car',
    paceRoad: 'street',
    paceOver: 20,
  })
})

test('食い違う超過幅は先に確認。二つの速度と手入力の差の両方で保存する項目を切り替える', async ({ page }) => {
  const q = '一般道の普通車です。制限50km/hで時速68キロ、15km/h超過。通常の1件で反則金と点数は？'
  for (const pair of [true, false]) {
    await ask(page, q, 320)
    const conflict = page.getByRole('complementary', { name: '速度の食い違い' })
    await expect(conflict).toContainText('68 − 50 ＝ 18 km/h')
    await expect(conflict).toContainText('15 km/h')
    await expect(page.locator('.ask-options button')).toHaveCount(2)
    await expect(page.locator('.ask-result')).toHaveCount(0)
    await fit(page)
    if (pair) await checkA11y(page)
    await conflict.getByRole('button', { name: pair ? '2つの速度から計算' : '超過幅を指定' }).press('Enter')
    if (pair) {
      await conflict.getByRole('button', { name: '走行速度 68 km/h を使う' }).click()
      await conflict.getByRole('button', { name: '最高速度 50 km/h を使う' }).click()
    } else {
      await expect(conflict.getByRole('button', { name: '超過幅 15 km/h を使う' })).toBeVisible()
      await reply(page, '25キロオーバー')
    }
    await check(page, pair ? '反則金12,000円・基礎1点' : '反則金18,000円・基礎3点')
    const log = await saved(page)
    expect(log.facts).toEqual({
      paceRoad: 'street',
      paceCar: 'car',
      paceUse: 'plain',
      ...(pair ? { paceMode: 'pair', paceLimit: 50, paceActual: 68 } : { paceMode: 'over', paceOver: 25 }),
    })
    expect(log.decision.values.excess).toBe(pair ? 18 : 25)
  }
})

test('同時に質問しても一般道30キロ超過に納付の回答を適用せず税額と区別する', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./#ask')
  const { record } = await walkCompound(page, velocityJourneys.find((j) => j.id === 'speed-trio')!)
  expect(record.inputs).toHaveLength(3)
  const note = page.getByRole('region', { name: '速度とほかの回答の関係' })
  await expect(note).toContainText('一般道路でのこの超過幅には、反則金の納付期限や分割の回答は適用できません')
  await expect(note).toContainText('税額とも合算しません')
  await fit(page)
  await checkA11y(page)
})
