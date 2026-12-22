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

test('休みの種類を確かめてから週数を引き継ぎ、24週からの間隔と根拠を見せる', async ({ page }) => {
  await ask(page, '妊娠24週で、どれくらい休める？')
  await expect(page.getByText(/どの休みについて知りたい/).first()).toBeVisible()
  await page
    .getByRole('button', { name: /妊婦健診のための通院時間/ })
    .first()
    .click()
  await choose(page, /別の指示なし/)
  await check(page, '2週間以内ごとに1回、必要な時間を確保')
  const chart = page.getByRole('figure', { name: '妊婦健診のために時間を確保する間隔' })
  await expect(chart.locator('li')).toHaveCount(3)
  await expect(chart.locator('[aria-current]')).toContainText('24〜35週')
  await expect(chart).toContainText('妊娠24週')
  await checkA11y(page)
  const record = await saved(page)
  expect(record.facts).toEqual({ visitAdvice: 'regular', gestation: 24 })
  expect(record.decision.refs).toContain('equalityRules.2_5.1')
  expect(record.decision.values).toEqual({ weeks: 2 })
})
test('入力中も23週と36週の区分を確認し、確定値だけを保存する', async ({ page }) => {
  await ask(page, '妊婦健診のための通院時間を何回確保できる？', 320)
  await choose(page, /別の指示なし/)
  const number = page.locator('#consult-reply'),
    active = page.locator('.visit-schedule [aria-current]')
  await expect(active).toHaveCount(0)
  await number.fill('23')
  await expect(active).toContainText('23週まで')
  await number.fill('36')
  await expect(active).toContainText('36週から')
  await fit(page)
  await number.press('Enter')
  await check(page, '1週間以内ごとに1回、必要な時間を確保')
  expect((await saved(page)).facts.gestation).toBe(36)
})
test('助産師の個別の指示を優先し、妊娠週数の入力や通常の間隔の提案をしない', async ({ page }) => {
  await ask(page, '会社の妊婦健診の時間はどのくらい？')
  await choose(page, /別の指示がある/)
  await expect(page.locator('.ask-result')).toContainText('個別')
  await expect(page.locator('.visit-schedule')).toHaveCount(0)
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await fit(page)
  const record = await saved(page)
  expect(record.decision.status).toBe('review')
  expect(record.facts).toEqual({ visitAdvice: 'directed' })
})
test('未確認の要素を否定として数えず、入力した3つの状態を表示', async ({ page }) => {
  await ask(page, '職場の叱責はどこからパワハラですか', 320)
  await choose(page, '当てはまる')
  await choose(page, '当てはまらない')
  await choose(page, 'まだ判断できない')
  await expect(page.locator('.ask-result')).toContainText('相談できます')
  const check = page.getByRole('region', { name: '3要素の確認内容' })
  await expect(check.locator('li strong')).toHaveText(['当てはまる', '当てはまらない', 'まだ判断できない'])
  await fit(page)
  await checkA11y(page)
  const record = await saved(page)
  expect(record.decision.status).toBe('review')
  expect(record.decision.values).toEqual({})
  expect(record.decision.refs).toContain('employmentMeasures.31.1')
})
test('顧客の要望と業務への影響を分けて確認し、相談の案内を残す', async ({ page }) => {
  await ask(page, '取引先からの暴言はカスハラにあたる？', 1240)
  await reply(page, 'はい')
  await reply(page, 'いいえ')
  await reply(page, 'はい')
  await check(page, '職場のカスハラの3要素のうち2項目を確認')
  await expect(page.locator('.ask-result .badge')).toContainText('3要素の確認結果')
  await expect(page.locator('.ask-result')).toContainText('相談できます')
  await expect(page.locator('.workplace-checklist li[data-finding=no]')).toContainText('社会通念')
  await checkA11y(page)
  const record = await saved(page)
  expect(record.decision.values).toEqual({ count: 2, all: 0 })
  expect(record.decision.refs).toContain('employmentMeasures.33.1')
})
test('スト投票と選挙を区別。10人の過半数・半数・全員を選べる', async ({ page }) => {
  await ask(page, 'ストライキの決議に必要な賛成は何人？')
  await choose(page, /組合員全員が直接無記名/)
  await reply(page, '10人')
  await expect(page.locator('.ask-options')).toContainText('5人')
  await expect(page.locator('.ask-options')).toContainText('6人')
  await expect(page.locator('.ask-options')).toContainText('10人')
  await reply(page, '5票')
  await check(page, '賛成が過半数に達していません')
  expect((await saved(page)).decision.values).toEqual({ minimum: 6, shortfall: 1 })
})
