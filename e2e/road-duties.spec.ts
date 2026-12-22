import { expect, test, type Page } from '@playwright/test'
import { checkA11y } from './support.ts'

async function submit(page: Page, question: string, width = 390) {
  await page.setViewportSize({ width, height: 844 })
  await page.goto('./#ask')
  const box = page.locator('#consult-input')
  await box.fill(question)
  await box.press('Enter')
}
async function respond(page: Page, text: string) {
  const field = page.locator('#consult-reply')
  await field.fill(text)
  await field.press('Enter')
}
async function decide(page: Page, expected: string) {
  await page.getByRole('button', { name: 'この条件で判定する', exact: true }).click()
  await expect(page.locator('.ask-result h2')).toHaveText(expected)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
}

test('走行車の追抜き。手前30mの質問から条件を聞き、原文と判断のログを確認する', async ({ page }) => {
  const question = '横断歩道の手前３０ｍで普通車を追い抜いてもいい？'
  await submit(page, question, 320)
  await expect(page.locator('[data-fact=distance] b')).toHaveText('30m')
  const sources = page.locator('[data-overview=crosspass] .note-sources')
  await sources.locator('summary').click()
  await sources.getByRole('button', { name: '道路交通法第38条第3項', exact: true }).click()
  await expect(page.getByRole('dialog')).toContainText('三十メートル以内')
  await page.getByRole('dialog').getByRole('button', { name: '閉じる' }).click()
  await respond(page, '信号なしで追い抜く')
  await decide(page, 'その場所で走行車の側方を通って前に出てはいけません')
  await page.getByRole('button', { name: '判定の詳細・ログを見る' }).click()
  await page.locator('.tabs').getByRole('button', { name: 'JSON', exact: true }).click()
  const serialized = await page.locator('.tab-body pre').innerText()
  expect(serialized).not.toContain(question)
  const { record } = JSON.parse(serialized)
  expect(record.facts).toEqual({ distance: 3000, action: 'straight' })
  expect(record.decision.values).toEqual({ limit: 3000, banned: 1 })
  expect(record.decision.refs).toContain('traffic.38.3')
})

test('見えないことと明らかな不在を区別し、曖昧な返事だけで判断しない', async ({ page }) => {
  await submit(page, '信号のない横断歩道に接近したら減速する？')
  await expect(page.locator('[data-overview=crossyield]')).toContainText('直前で止まれる速度')
  await expect(page.locator('.guide[open]')).toHaveCount(0)
  const evidence = page.locator('.note-sources')
  await evidence.locator(':scope > summary').click()
  const guide = evidence.locator('.guide')
  await guide.locator('summary').click()
  await expect(guide).toContainText('案内と根拠を保存')
  await evidence.locator(':scope > summary').click()
  await respond(page, 'いない')
  await expect(page.locator('#ask-error')).toBeVisible()
  await respond(page, '見えません')
  await decide(page, '直前で停止できる速度で近づきます')
  await checkA11y(page)
})

test('警報中は信号を補わずに禁止を伝え、未確認を選んでも安全側の結論を保つ', async ({ page }) => {
  await submit(page, '踏切の警報機が鳴っているとき、そのまま進入していい？', 320)
  await expect(page.locator('[data-ask-focus]')).toContainText('進入禁止')
  await expect(page.locator('.ask-options button').first()).toContainText('分からない')
  await page.locator('.ask-options button.known-outcome').click()
  await decide(page, '踏切に入ってはいけません')
})

test('横断歩道の歩行者、停止車、走行中の車に対する義務を同じ質問の中で分ける', async ({ page }) => {
  await submit(
    page,
    '横断歩道で歩行者がいたら一時停止は必要？ 横断歩道の直前で止まっている車の前に出る時と、横断歩道の手前で走行中の車を追い抜く時は？',
  )
  await expect(page.locator('.plan-open')).toHaveCount(3)
  for (const id of ['crossyield', 'crossblind', 'crosspass'])
    await expect(page.locator('[data-overview=' + id + ']')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
})

test('緊急車両への対応で一方通行かだけを答えても寄せる側を決めない', async ({ page }) => {
  await submit(page, '交差点で救急車が近づいたら、どうやって道を譲る？')
  await respond(page, '一方通行')
  await expect(page.locator('#ask-error')).toBeVisible()
  await expect(page.locator('.known-outcome')).toHaveCount(0)
  await respond(page, '一方通行で左に寄ると妨げる')
  await decide(page, '交差点を避け、右側に寄って一時停止します')
})

test('歩道でベルを鳴らすときは理由を確認し、単なる催促を区別する', async ({ page }) => {
  await submit(page, '自転車で歩道を走っているとき、ベルを鳴らしていいですか？', 320)
  await expect(page.locator('body')).toContainText('危険防止')
  await expect(page.locator('#consult-reply')).toBeVisible()
  await respond(page, '道を譲らせるため')
  await decide(page, '警音器を鳴らしてはいけません')
  await expect(page.locator('.ask-result')).toContainText('減速や停止')
})
