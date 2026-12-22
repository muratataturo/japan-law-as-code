import { expect, test, type Page } from '@playwright/test'
import { checkA11y } from './support.ts'

async function ask(page: Page, q: string, width = 390) {
  await page.setViewportSize({ width, height: 844 })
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

test('速度は3列以上。質問の30を指定に使わず、選んだ道路と40km/hの指定を根拠つきで記録する', async ({
  page,
}) => {
  const q = '生活道路の最高速度は30キロ？'
  await ask(page, q, 320)
  await expect(page.locator('[data-fact=posted]')).toContainText('未入力')
  await page
    .locator('.ask-options')
    .getByRole('button', { name: /中央線・車両通行帯も/ })
    .click()
  const choices = page.locator('[data-road-choice="speed"]')
  await expect(choices.locator('button')).toHaveCount(13)
  const signs = choices.locator('.limit-symbol')
  await expect(signs).toHaveCount(11)
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 844 })
    const boxes = await choices
      .locator('button')
      .evaluateAll((btn) => btn.map((el) => el.getBoundingClientRect().toJSON()))
    expect(boxes.every((b) => b.width >= 44 && b.height >= 44)).toBeTruthy()
    expect(boxes[1].top).toEqual(boxes[3].top)
    expect(boxes[0].width).toBeGreaterThan(boxes[2].width)
    expect(boxes.at(-1)!.width).toEqual(boxes[0].width)
    await fit(page)
  }
  await checkA11y(page)
  await reply(page, '40か50')
  await expect(page.locator('#ask-error')).toBeVisible()
  const target = choices.getByRole('button', { name: '40 km/h', exact: true })
  await target.focus()
  await page.keyboard.press('Enter')
  await check(page, '最高速度は 40 km/h です')
  await page.getByRole('button', { name: '判定の詳細・ログを見る' }).click()
  await page.locator('.tabs').getByRole('button', { name: 'JSON', exact: true }).click()
  const text = await page.locator('.tab-body pre').innerText()
  expect(text).not.toContain(q)
  const { record } = JSON.parse(text)
  expect(record.facts).toEqual({ zone: 'local', posted: 'k40' })
  expect(record.decision.values).toEqual({ kph: 40, posted: 1 })
  expect(record.decision.refs).toContain('traffic.22.1')
  expect(record.decision.refs).toContain('traffic.70.1')
})

test('点灯・点滅を色以外でも読める。車両の赤点滅から停止位置の原文へ', async ({ page }) => {
  await ask(page, '黄色信号って止まらないとだめですか', 320)
  await reply(page, '車で直進')
  const choices = page.locator('[data-road-choice="light"]')
  await expect(choices.locator('[data-blink=true]')).toHaveCount(3)
  await expect(choices.getByRole('button', { name: '赤の点滅', exact: true })).toBeVisible()
  await fit(page)
  await checkA11y(page)
  await reply(page, '赤点滅')
  await check(page, '停止位置で一時停止が必要です')
  await page
    .locator('.ask-result')
    .locator('..')
    .getByRole('button', { name: '道路交通法施行令第2条第1項', exact: true })
    .click()
  await expect(page.getByRole('dialog')).toContainText('赤色の灯火の点滅')
  await fit(page)
})

test('一般道でも後部座席の着用を聞き、後退する運転者だけの例外を混ぜない', async ({ page }) => {
  await ask(page, '一般道の後部座席もシートベルトが必要？')
  await expect(page.locator('[data-fact=seat]')).toContainText('後部座席')
  await reply(page, 'バック中')
  await check(page, '運転者は同乗者に着用させる必要があります')
  await expect(page.locator('.ask-result')).toContainText('運転者本人に限られ')
})

test('自転車での画面注視と3台並走を分け、標識不明でも許可にならない', async ({ page }) => {
  await ask(page, '自転車で走りながらスマホの画面を注視するのは違反？ 自転車3台で並走できる？', 320)
  await expect(page.locator('.plan-open')).toHaveCount(2)
  await expect(page.locator('.plan-candidates')).toHaveCount(2)
  await fit(page)
  await page.locator('.plan-open[data-topic="drivephone"]').click()
  await check(page, 'この使い方は走行中に禁止されています')
  await page.locator('.plan-finish').click()
  await page.locator('.plan-open[data-topic="sidebyside"]').click()
  await page.locator('.known-outcome').click()
  await check(page, 'この条件では並進できません')
  await expect(page.locator('.ask-result')).toContainText('3台以上')
})

test('前夜の飲酒は翌朝でも個別確認に止める。経過時間から運転許可を返さない', async ({ page }) => {
  await ask(page, '昨晩お酒を飲みました。翌朝の運転は大丈夫？')
  await expect(page.locator('.ask-result')).toContainText('酒気が抜けたとは判断できません')
  await expect(page.getByRole('button', { name: 'この条件で判定する' })).toHaveCount(0)
  await fit(page)
  await checkA11y(page)
})

test('年収と最高速度を一緒に尋ねても、速度の数字で給与の候補を上書きしない', async ({ page }) => {
  await ask(page, '給与年収5000万円のそれぞれの税金と、生活道路の30キロ制限について教えて。', 390)
  await expect(page.locator('.plan-open')).toHaveCount(2)
  await expect(page.locator('[data-overview=speedlimit]')).toContainText('2026年9月')
  await page.locator('.plan-open[data-topic="salary"]').click()
  await expect(page.locator('[data-fact=gross]')).toContainText('5,000万円')
  await fit(page)
})

test('飲酒と携帯の原則を両方表示し、推測した条件の確認後も運転可とは扱わない', async ({ page }) => {
  await ask(page, 'お酒を飲んだ翌朝、車を運転できる？ 運転中の携帯電話での通話は禁止？', 320)
  await expect(page.locator('.plan-kicker')).toContainText('0 / 2')
  await expect(page.locator('.plan-answers [data-overview]')).toHaveCount(2)
  await page.locator('.plan-start').click()
  await expect(page.locator('.ask-read')).toContainText('翌朝・仮眠後')
  const warning = page.locator('.ask-result')
  await expect(warning).toContainText('酒気が抜けたとは判断できません')
  await page.getByRole('button', { name: '読み取った条件を確認しました' }).click()
  await expect(warning).toContainText('酒気が抜けたとは判断できません')
  await page.getByRole('button', { name: '相談のまとめを見る' }).click()
  await expect(page.locator('.plan-kicker')).toContainText('1 / 2')
  await page.locator('.plan-start').click()
  await expect(page.locator('.ask-topic')).toHaveText('運転中の通話と画面の注視')
  await fit(page)
})
