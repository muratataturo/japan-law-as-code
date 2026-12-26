import { expect, test, type Page } from '@playwright/test'
import { ask, choose, check, fit, reply, saved } from './consult-actions.ts'
import { checkA11y } from './support.ts'
const amounts = (page: Page) => page.getByRole('region', { name: '支給残日数と再就職手当の内訳' })
const first = '基本手当日額4000円。所定270日のうち残り178日なら再就職手当いくら？'
const within = 'ほかの条件を満たす前提で金額を試算'
test.beforeEach(({ page }) => page.setDefaultTimeout(9000))
test('再就職手当だけなら何を確認したいかを聞き返す。日数からの率に金額・年齢の入力は不要', async ({
  page,
}) => {
  await ask(page, '再就職手当について教えて', 320)
  await expect(page.getByText('再就職手当のどこを確認しますか？', { exact: true })).toBeVisible()
  await fit(page)
  await checkA11y(page)
  await page.getByRole('button', { name: /支給率だけを確認/ }).click()
  await choose(page, '270日')
  await expect(page.locator('.ask-options button')).toHaveText([
    '0日',
    '89日',
    '90日',
    '179日',
    '180日',
    '270日',
  ])
  await choose(page, '179日')
  await check(page, '残日数による支給率は60％')
  await expect(amounts(page).locator('[aria-current]')).toContainText('90〜179日')
  await expect(amounts(page).locator('.grant-total')).toHaveCount(0)
  await checkA11y(page)
  const log = await saved(page)
  expect(log.facts).toEqual({ applicability: 'rate', benefitDays: 270, daysLeft: 179 })
  expect(log.decision.values).toEqual({ minimumDays: 90, higherDays: 180, rejobRate: 60 })
})
test('奈良労働局の公表例③。仮入力を確認し、178日の位置と根拠を保存する', async ({ page }) => {
  await ask(page, first)
  await expect(page.getByText('質問から3項目を仮入力')).toBeVisible()
  await choose(page, within)
  await expect(page.getByText(/失業給付の金額は算定できません|基本手当の個別の日額・総額/)).toHaveCount(0)
  await check(page, '再就職手当の試算は427,200円')
  const card = amounts(page)
  await expect(card.locator('h3')).toContainText('残り178日')
  await expect(card.locator('[aria-current]')).toContainText('60％')
  await expect(card.locator('.grant-total')).toContainText('4,000円 × 178日 × 60％')
  await checkA11y(page)
  const log = await saved(page)
  expect(log.facts).toEqual({ applicability: 'standard', benefitDays: 270, daysLeft: 178, jobDaily: 4000 })
  expect(log.decision.values).toMatchObject({ rejobRate: 60, rejobYen: 427200, usedDaily: 4000 })
  expect(log.decision.refs).toEqual(
    expect.arrayContaining(['employment.56_3.3', 'employment.56_3.1', 'employment.18.1']),
  )
  expect(JSON.stringify(log)).not.toContain(first)
})
test('日額が二つの上限の間なら離職時の年齢だけを追加確認。賃金日額と現在の年齢を採用しない', async ({
  page,
}) => {
  await ask(page, '現在61歳。賃金日額8,000円。所定給付日数は180日で支給残日数90日。再就職手当の金額は？', 360)
  await choose(page, within)
  await expect(page.locator('main')).toContainText('再就職前の「基本手当日額」はいくら')
  await reply(page, '基本手当日額は７，０００円')
  await expect(page.locator('main')).toContainText('離職時の満年齢')
  await reply(page, '退職したときは60歳')
  await check(page, '再就職手当の試算は294,516円')
  await expect(amounts(page)).toContainText('上限5,454円')
  await expect(amounts(page)).toContainText('基本手当日額7,000円')
  await fit(page)
  await checkA11y(page)
})
test('3分の1に1日不足。金額を0円にせず、日額や年齢を求めない', async ({ page }) => {
  await ask(page, '残り119日、所定360日なら再就職手当はいくら？', 320)
  await choose(page, within)
  await check(page, '再就職手当の残日数の条件に届きません')
  await expect(amounts(page).locator('[aria-current]')).toContainText('不足')
  await expect(amounts(page)).not.toContainText('円')
  await expect(amounts(page).locator('li').last()).toContainText('240〜360日')
  await checkA11y(page)
})
test('残日数は経過日数と別。条件を満たすか未確認なら金額を出さない', async ({ page }) => {
  await ask(page, '所定給付日数270日、受給資格決定日から50日目に就職、基本手当日額4000円、再就職手当は？')
  await choose(page, within)
  await expect(page.locator('main')).toContainText('支給残日数は何日ですか')
  await reply(page, '残りは228日です')
  await check(page, '再就職手当の試算は638,400円')
  await ask(page, '2026年7月に再就職。再就職手当はいくら？')
  await expect(page.locator('main')).toContainText('個別確認')
  await expect(amounts(page)).toHaveCount(0)
  await fit(page)
})
test('決定後の支給と申請期間は別の案内。金額を尋ねていない人には日額を聞かない', async ({ page }) => {
  await ask(page, '再就職手当の申請期限と入金の時期を教えて', 375)
  const file = page.locator('[data-guide=job-bonus-file]')
  const pay = page.locator('[data-guide=job-bonus-paid]')
  for (const [panel, start, period] of [
    [file, '安定した職業に就いた日の翌日から', '原則1か月以内'],
    [pay, '支給を決めた日の翌日から', '7日以内'],
  ] as const) {
    if ((await panel.getAttribute('open')) === null) await panel.locator('summary').first().click()
    await expect(panel.locator('.job-timing')).toContainText(start)
    await expect(panel.locator('.job-timing strong')).toHaveText(period)
  }
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await fit(page)
  await checkA11y(page)
})
test('年収5,000万円の税金と再就職手当は別々に試算する。年収を日額に変換しない', async ({ page }) => {
  await ask(
    page,
    '年収5000万のそれぞれの税金と再就職手当の金額は？基本手当日額4000円、所定90日で残り90日',
    375,
  )
  await expect(page.locator('.plan-open')).toHaveCount(2)
  await page.locator('.plan-open[data-topic=salary]').click()
  await page.getByRole('button', { name: 'この例で試算する', exact: true }).click()
  await expect(page.locator('.tax-total h2')).toContainText('21,989,856')
  await page.locator('.plan-switch').click()
  await page.locator('.plan-open[data-topic=rejob]').click()
  await choose(page, within)
  await check(page, '再就職手当の試算は252,000円')
  await expect(amounts(page)).toContainText('4,000円 × 90日 × 70％')
  await checkA11y(page)
})
test('事例集と公開判定ログでも同じ三つの日数帯を読む', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 })
  await page.goto('./#case/rejob-nara-228')
  await expect(amounts(page)).toContainText('638,400円')
  await fit(page)
  await page.goto('./#case/rejob-no-age')
  await expect(amounts(page)).toHaveCount(0)
  await fit(page)
})
