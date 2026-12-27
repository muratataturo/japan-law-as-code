import { test, expect, type Page } from '@playwright/test'
import { ask, choose, reply, fit, saved, check } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import { walkCompound } from '../scripts/walk-compound.ts'
import { offencesJourneys } from '../checks/offences-consult.ts'
const inputs = [
  '普通車の信号無視、点灯信号と点滅信号を通常の1件で比較。反則金と点数は？',
  '普通車で一時停止違反をした場合の通常の1件の反則金は？',
  '普通車で指定場所一時不停止・踏切不停止・遮断踏切立入りを比較して通常の1件の反則金と点数を教えて',
  '普通車の赤信号無視と自転車の一時停止違反はそれぞれ何円？',
  '自転車の信号無視は何点？',
]
const card = (page: Page) => page.locator('.of-board')
const source = (page: Page) =>
  page.getByRole('region', { name: '判断の流れと根拠条文' }).locator('.ref-link:visible').first()
test.beforeEach(({ page }) => page.setDefaultTimeout(13000))

test('点灯と点滅を比較して自転車に切り替えても、保存するのは普通車の元の2行', async ({ page }) => {
  await ask(page, inputs[0], 390)
  await check(page, '普通車の信号無視を比較')
  const b = card(page)
  await expect(page.locator('.ask-result')).toContainText('反則金の差は2,000円')
  await expect(b.locator('.vt-pair strong')).toHaveText(['9,000円', '2点', '7,000円', '2点'])
  const fees = b.locator('.vt-links').getByRole('link', { name: /反則金表/ })
  await expect(fees.first()).toHaveAttribute('href', '#laws/traffic/f16-2/car')
  await expect(fees.last()).toHaveAttribute('href', '#laws/traffic/f17-1/car')
  await expect(source(page)).toHaveText('道路交通法第7条第1項')
  await b.locator('summary').click()
  await b.getByRole('button', { name: '点滅信号', exact: true }).press('Enter')
  await b.getByRole('button', { name: /自転車/ }).click()
  await expect(b.getByRole('status')).toContainText('5,000円')
  await expect(b.getByRole('status')).toContainText('免許点数なし')
  const url = await b.getByRole('link', { name: /自転車の該当欄/ }).getAttribute('href')
  expect(url).toBe('#laws/traffic/f17-1/bike')
  await checkA11y(page)
  await fit(page)
  const r = await saved(page)
  expect(r.decision.values).toEqual({ redYen: 9000, redPoints: 2, flashYen: 7000, flashPoints: 2 })
  expect(r.schedule.rows.map((x: { fine: { link: string } }) => x.fine.link)).toEqual([
    '#laws/traffic/f16-2/car',
    '#laws/traffic/f17-1/car',
  ])
  await page.goto('./' + url)
  await expect(page.locator('.tg-answer')).toContainText('5,000円')
  await fit(page)
})
test('踏切の3区分の選択。条件を文章で答えると該当の条文だけ先頭に出す', async ({ page }) => {
  await ask(page, inputs[1], 320)
  await expect(page.locator('.ask-options .rc-mark')).toHaveCount(5)
  await checkA11y(page)
  await fit(page)
  await reply(page, '遮断機が下りていた')
  await check(page, '反則金12,000円・基礎2点')
  await expect(source(page)).toHaveText('道路交通法第33条第2項')
  const record = await saved(page)
  expect(record.schedule.rows[0].fine.code).toBe('f12-2')
})
test('3区分を320pxでも表示。選択後の個別参照でログの表は変化しない', async ({ page }) => {
  await ask(page, inputs[2], 320)
  await check(page, '普通車の一時不停止と踏切を比較')
  const b = card(page)
  await expect(b.locator('.vt-pair strong')).toHaveText([
    '7,000円',
    '2点',
    '9,000円',
    '2点',
    '12,000円',
    '2点',
  ])
  await b.locator('summary').click()
  await b.getByRole('button', { name: '遮断・警報時の踏切立入り', exact: true }).click()
  await b.getByRole('button', { name: /大型車/ }).click()
  await expect(b.getByRole('status')).toContainText('15,000円')
  await expect(b.getByRole('status')).toContainText('3,000円高く')
  await fit(page)
  await checkA11y(page)
  const record = await saved(page)
  expect(record.schedule.rows).toHaveLength(3)
})
test('車間距離の一般道路と高速。高速で比較できない車種を金額ゼロにしない', async ({ page }) => {
  await ask(page, '一般道と高速で普通車の車間距離不保持を比較。通常の反則金はいくら？', 1260)
  await check(page, '普通車の車間距離不保持を比較')
  const b = card(page)
  await expect(b.locator('.vt-pair strong')).toHaveText(['6,000円', '1点', '9,000円', '2点'])
  await b.locator('summary').click()
  await expect(b.locator('.of-bars button')).toHaveCount(6)
  await b.getByRole('button', { name: '高速道路', exact: true }).click()
  await expect(b.locator('.of-bars button')).toHaveCount(4)
  await expect(b.getByRole('button', { name: /自転車|原付/ })).toHaveCount(0)
  await expect(b).toContainText('一般原付と自転車')
  await checkA11y(page)
  await fit(page)
})

test('15歳なら車種・区分から反則金を表示しない。未回答時は区分を改めて尋ねる', async ({ page }) => {
  await ask(page, inputs[4], 390)
  await choose(page, '16歳未満')
  await expect(page.getByRole('heading', { name: '個別の確認が必要です' })).toBeVisible()
  await expect(card(page)).toHaveCount(0)
  await fit(page)
  expect((await saved(page)).schedule).toBeUndefined()
  await ask(page, inputs[4], 390)
  await reply(page, '通常')
  await reply(page, '赤の点滅')
  await check(page, '反則金5,000円・免許の点数なし')
  await expect(card(page).getByRole('link', { name: /点数表/ })).toHaveCount(0)
  expect((await saved(page)).schedule.rows[0].basePoints).toBeUndefined()
})
test('普通車と自転車を別に表示し、相談ごとに移動できる', async ({ page }) => {
  await ask(page, inputs[3], 390)
  const list = page.getByRole('complementary', { name: '違反ごとの確認' })
  await expect(list.getByRole('button')).toHaveCount(2)
  await expect(list.getByRole('button').first()).toContainText('普通車')
  await expect(list.getByRole('button').last()).toContainText('自転車')
  await fit(page)
  await checkA11y(page)
  await list.getByRole('button').last().click()
  await expect(page.getByRole('heading', { name: /通常の単独の違反/ })).toBeVisible()
})
test('税金・確定申告・2種類の違反・反則金の分割納付。5論点の全入力とログを照合', async ({ page }) => {
  test.setTimeout(90000)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./#ask')
  const r = await walkCompound(page, offencesJourneys.find((j) => j.id === 'fine-taxfive')!)
  expect(r.turns).toHaveLength(5)
  await fit(page)
})
