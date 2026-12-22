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

test('車体の図、実測値、端数のエラー、60cmと61cmの境界を狭い画面から確認する', async ({ page }) => {
  await ask(page, '普通自転車の寸法に制限はありますか', 320)
  await expect(page.locator('.bike-dimension')).toContainText('前端から後端')
  await expect(page.locator('.ask-options button')).toHaveText(['170cm', '180cm', '190cm', '191cm'])
  await fit(page)
  await reply(page, '1.905m')
  await expect(page.locator('#ask-error')).toContainText('端数')
  await reply(page, '1m90cm')
  await expect(page.locator('.bike-dimension')).toContainText('左右の端')
  await expect(page.locator('#consult-reply')).toHaveAttribute('placeholder', /55cm/)
  await checkA11y(page)
  await fit(page)
  await choose(page, '61cm')
  await expect(page.locator('.known-outcome')).toContainText('未確認')
  await page.locator('.known-outcome').click()
  await check(page, '普通自転車の条件から外れます')
  await ask(page, '普通自転車の寸法に制限はありますか', 390)
  await choose(page, '190cm')
  await choose(page, '60cm')
  await expect(page.locator('.known-outcome')).toHaveCount(0)
  await choose(page, /すべて満たし/)
  await check(page, '普通自転車に当たります')
})

test('ブレーキの前後輪の絵と文言。片方だけなら未確認の性能をログでも保持する', async ({ page }) => {
  const q = '自転車のブレーキにはどんな基準があるの？'
  await ask(page, q)
  const choices = page.locator('[data-road-choice=braking]')
  await expect(choices.locator('button')).toHaveCount(5)
  await expect(choices.getByRole('button', { name: '前輪だけ' }).locator('.wheel-selected')).toHaveAttribute(
    'cx',
    '55',
  )
  await expect(choices.getByRole('button', { name: '後輪だけ' }).locator('.wheel-selected')).toHaveAttribute(
    'cx',
    '14',
  )
  await checkA11y(page)
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 844 })
    await fit(page)
  }
  await reply(page, '前輪のみ')
  const leave = page.locator('.known-outcome')
  await leave.focus()
  await page.keyboard.press('Enter')
  await check(page, '制動装置の基準を満たしません')
  await page.getByRole('button', { name: '判定の詳細・ログを見る' }).click()
  await page.locator('.tabs').getByRole('button', { name: 'JSON', exact: true }).click()
  const raw = await page.locator('.tab-body pre').innerText()
  expect(raw).not.toContain(q)
  const { record } = JSON.parse(raw)
  expect(record.facts).toEqual({ braking: 'front', performance: 'review' })
  expect(record.decision.refs).toContain('traffic.63_9.1')
  expect(record.decision.refs).toContain('trafficRules.9_3.1')
})

test('点灯と反射材を区別。選択後も参照元を開ける', async ({ page }) => {
  await ask(page, '自転車のライトは何時から必要ですか')
  await expect(page.locator('.topic-overview')).toContainText('日没から日出まで')
  await expect(page.locator('[data-road-choice=phase] button')).toHaveCount(3)
  await expect(page.locator('.guide-list')).toBeHidden()
  await page.locator('.topic-overview summary[aria-label$="の根拠"]').click()
  await expect(page.locator('.guide-list')).toBeVisible()
  await choose(page, /夜間（日没時/)
  await choose(page, /トンネル以外で/)
  await check(page, '走行中は点灯が必要です')
  await ask(page, '自転車の尾灯と反射材は必要？')
  await reply(page, '夜間で尾灯なし')
  await reply(page, '赤色')
  await expect(page.locator('#ask-error')).toBeVisible()
  await reply(page, '反射板なし')
  await check(page, 'この装備では夜間等の運転は禁止です')
})
test('横断の判断を右折や歩道の可否と混同しない', async ({ page }) => {
  await ask(page, '自転車で横断歩道を渡るときは降りるの？', 320)
  await choose(page, /横断帯はなく、横断歩道/)
  await choose(page, /歩行者の正常な通行/)
  await check(page, '乗ったまま横断してはいけません')
  await ask(page, '自転車の右折と左折の方法を教えて', 390)
  await expect(page.locator('[data-road-choice=turn] button')).toHaveCount(3)
  await choose(page, '右折する')
  await choose(page, /信号あり・交差点/)
  await check(page, '左に寄って二段階で右折します')
})
