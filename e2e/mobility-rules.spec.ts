import { expect, test, type Page } from '@playwright/test'
import { checkA11y } from './support.ts'

async function ask(page: Page, q: string, width = 390) {
  await page.setViewportSize({ width, height: 844 })
  if (page.url() !== 'about:blank') await page.goto('about:blank')
  await page.goto('./#ask')
  const f = page.locator('#consult-input')
  await f.fill(q)
  await f.press('Enter')
}
async function reply(page: Page, word: string) {
  const f = page.locator('#consult-reply')
  await f.fill(word)
  await f.press('Enter')
}
async function check(page: Page, title: string) {
  await page.getByRole('button', { name: 'この条件で判定する', exact: true }).click()
  await expect(page.locator('.ask-result h2')).toHaveText(title)
  await fit(page)
}
async function fit(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
}

async function choose(page: Page, label: string | RegExp) {
  await page
    .locator('.ask-options')
    .getByRole('button', { name: label, exact: typeof label === 'string' })
    .click()
}

async function saved(page: Page) {
  await page.getByRole('button', { name: '判定の詳細・ログを見る' }).click()
  await page.locator('.tabs').getByRole('button', { name: 'JSON', exact: true }).click()
  return JSON.parse(await page.locator('.tab-body pre').innerText()).record
}

test('比較スライダーで速度を動かしても判定と実測値、記録の入力は変わらない', async ({ page }) => {
  await ask(page, '電動アシスト自転車の時速17km、補助力が人力の1.2倍では基準を満たす？', 360)
  await expect(page.locator('.ask-options')).toHaveAttribute('data-road-choice', 'assistKind')
  await checkA11y(page)
  await choose(page, /一般の二輪/)
  await check(page, 'この速度で補助比率の上限を超えています')
  const chart = page.locator('.assist-plot')
  await expect(chart).toContainText('時速17km')
  await expect(chart).toContainText('1倍')
  await expect(chart).toContainText('120%')
  await expect(page.locator('.ask-result.tone-outside')).toContainText('条件を満たしません')
  await chart.locator('summary').click()
  const cursor = chart.getByRole('slider')
  await cursor.focus()
  await cursor.press('ArrowLeft')
  await expect(chart).toContainText('比較中　時速16km')
  await expect(chart).toContainText('8/7倍')
  await expect(chart).not.toContainText('120%')
  await cursor.press('End')
  await expect(chart).toContainText('0倍')
  await expect(page.locator('.ask-result')).toContainText('上限を超えています')
  await chart.getByRole('button', { name: /入力した時速17kmに戻す/ }).click()
  await expect(chart).toContainText('120%')
  await checkA11y(page)
  await fit(page)
  await cursor.press('Home')
  const row = await saved(page)
  expect(row.facts).toEqual({ assistSpeed: 17, assistPercent: 120, assistKind: 'ordinary' })
  expect(row.decision.refs).toContain('trafficRules.1_3.1')
  expect(row.decision.values).toEqual({ limit: '1倍', within: 0 })
})
test('小画面のグラフ、時速24kmで車体の特例を確認しない場合をログに残す', async ({ page }) => {
  await ask(page, '電動アシスト自転車の補助力は何倍まで？', 320)
  const chart = page.locator('.assist-plot')
  await expect(chart).toContainText('けん引の特例')
  await page.locator('#consult-reply').fill('時速17キロ')
  await expect(chart).toContainText('3/2倍')
  await fit(page)
  await checkA11y(page)
  await reply(page, '17.5km/h')
  await expect(page.locator('#ask-error')).toContainText('整数')
  await reply(page, '２４ｋｍ／ｈ')
  await page.locator('.known-outcome').click()
  await check(page, 'この速度では補助を加えられません')
  await expect(chart).toContainText('0倍')
  await checkA11y(page)
  const row = await saved(page)
  expect(row.facts).toEqual({ assistSpeed: 24, assistKind: 'review' })
})
test('乗車速度を上限と決めつけず、表示灯の状態と標識等を分ける', async ({ page }) => {
  await ask(page, '特定小型原付で時速6kmを守っています。歩道を通れますか？', 390)
  const choices = page.locator('.ask-options')
  await expect(choices).toHaveAttribute('data-road-choice', 'slowMode')
  await expect(choices.getByRole('button')).toHaveCount(4)
  await fit(page)
  await checkA11y(page)
  await reply(page, '時速6km')
  await expect(page.locator('#ask-error')).toContainText('特定できません')
  await choose(page, /点滅していても/)
  await choose(page, /側車・けん引・遠隔操作機能なし/)
  await page.locator('.known-outcome').click()
  await check(page, 'この条件では歩道を走行できません')
  const row = await saved(page)
  expect(row.facts).toEqual({ slowMode: 'faster', safeBody: 'ready', walkPermit: 'review' })
  expect(row.decision.refs).toEqual(expect.arrayContaining(['traffic.17_2.1', 'trafficRules.5_6_2.2']))
})
test('車体の条件でkWをWに変換。定格の端数を丸めず、その場で訂正できる', async ({ page }) => {
  await ask(page, '特定小型原付になる車体の条件を教えて', 375)
  await reply(page, '1.9m')
  await choose(page, '60cm')
  await reply(page, '0.6001kW')
  await expect(page.locator('#ask-error')).toContainText('丸めない')
  await reply(page, '0.60kW')
  await choose(page, '時速20km')
  await choose(page, /走行中に最高速度の変更不可/)
  await check(page, '特定小型原付の寸法・構造の条件を満たします')
  const row = await saved(page)
  expect(row.facts).toEqual({
    motorLength: 190,
    motorWidth: 60,
    motorWatts: 600,
    motorTop: 20,
    motorGear: 'ready',
  })
  expect(row.decision.refs).toContain('trafficRules.1_2_2.1')
})
test('年齢は質問から読み取り、区分だけを確認。ペダルだけで走る場合の運転免許を根拠で追う', async ({
  page,
}) => {
  await ask(page, '特定小型原付は15歳の中学生でも運転できますか？', 390)
  await choose(page, /特定小型原動機付自転車と確認済み/)
  await check(page, '16歳未満は特定小型原付を運転できません')
  const row = await saved(page)
  expect(row.facts).toEqual({ smallClass: 'small', riderAge: 15 })
  expect(row.decision.refs).toContain('traffic.64_2.1')
  await ask(page, 'モペットの電源を切った場合も運転免許が必要？', 320)
  await reply(page, '一般原付')
  await expect(page.locator('.ask-options')).toHaveAttribute('data-road-choice', 'pedalMotion')
  await fit(page)
  await checkA11y(page)
  await reply(page, 'ペダルだけ')
  await check(page, '運転に当たり、対応する免許が必要です')
  const end = await saved(page)
  expect(end.facts).toEqual({ pedalClass: 'licensed', pedalMotion: 'human' })
  expect(end.decision.refs).toEqual(expect.arrayContaining(['traffic.2.1', 'traffic.84.1']))
})
