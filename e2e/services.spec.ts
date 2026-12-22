import { test, expect } from '@playwright/test'
import { checkA11y } from './support.ts'
import { ask, check, choose, fit, reply, saved } from './consult-actions.ts'
import raw from '../data/service-schedule.json' with { type: 'json' }

test('7つの業種と原文を往復し、回答欄は別に入力する', async ({ page }) => {
  await ask(page, '特定継続的役務の期間と金額の条件は？', 350)
  const panel = page.locator('.course-guide')
  await panel.locator(':scope > summary').click()
  const services = panel.getByRole('group').getByRole('button')
  await expect(services).toHaveCount(7)
  await panel.locator('.course-law summary').click()
  for (const [i, row] of raw.rows.entries()) {
    await services.nth(i).click()
    await expect(services.nth(i)).toHaveAttribute('aria-pressed', 'true')
    await expect(panel.locator('.course-law dd')).toHaveText(row)
    await fit(page)
  }
  await checkA11y(page)
  await panel.locator(':scope > summary').click()
  await reply(page, '英会話')
  await reply(page, '２ヶ月です')
  await reply(page, '5万1円')
  await choose(page, /個人が私用/)
  await check(page, '期間の条件を満たしません')
  const log = await saved(page)
  expect(log.facts).toEqual({ service: 'language', period: 'middle', contractPrice: 50001, usage: 'private' })
  expect(log.decision.refs).toContain('saleOrder.24.2')
})

test('解約時の2種類の上限を比較し、提供済みの対価と根拠を記録', async ({ page }) => {
  await ask(
    page,
    'エステの解約料の上限を教えて。サービス開始後で、サービスの総額は15万円、提供済みの対価は5万円です。',
    320,
  )
  await expect(page.locator('.ask-options')).toContainText('49条')
  await choose(page, /49条/)
  await check(page, '解約に伴う損害額の上限は10,000円')
  await expect(page.locator('.course-compare strong')).toHaveText(['20,000円', '10,000円'])
  await expect(page.locator('.course-compare [data-chosen=true]')).toContainText('残額の10％')
  await expect(page.locator('.course-record:visible dd')).toHaveText(['50,000円', '＋ 10,000円', '60,000円'])
  await checkA11y(page)
  const log = await saved(page)
  expect(log.decision.values).toEqual({ damage: 10000, ceiling: 60000 })
  expect(log.decision.refs).toContain('saleOrder.30.1')
  expect(log.decision.refs).toContain('sale.49.2')
})
test('学習塾の月額と総額を区別し、確認できなければ上限を出さない', async ({ page }) => {
  await ask(page, '学習塾の解約料はいくら？ 授業開始後です。月謝は2万5千円、提供済みの対価は3万1千円。')
  await choose(page, /49条/)
  await check(page, '解約に伴う損害額の上限は20,000円')
  await expect(page.locator('.course-compare strong')).toHaveText(['20,000円', '25,000円'])
  await expect(page.locator('.course-sheet')).toContainText('51,000円')
  await ask(
    page,
    'エステの解約料の上限を教えて。サービス開始後で、サービスの総額は15万円、提供済みの対価は5万円です。',
  )
  await choose(page, /不明点/)
  await expect(page.locator('.ask-result')).toContainText('クーリング・オフ')
  await expect(page.locator('.course-sheet')).toHaveCount(0)
  await page.getByRole('button', { name: '対象の期間・金額を確認' }).click()
  await expect(page.locator('.ask-body h2')).toContainText('サービスの種類')
  await fit(page)
})

test('複合質問で同じ解約に使えない条件を表示し、年収と別の料金を分ける', async ({ page }) => {
  await ask(
    page,
    '結婚相談所の契約期間は4か月で契約総額は49999円。特定継続的役務に当たる？中途解約はできる？',
  )
  await page.locator('[data-topic=svcqual]').first().click()
  await choose(page, /個人が私用/)
  await check(page, '契約総額が5万円以下です')
  await page.locator('.plan-switch').click()
  await expect(page.locator('.plan-notices')).toContainText('同じ契約')
  await page.locator('[data-topic=svcquit]').first().click()
  await expect(page.locator('.plan-notices')).toContainText('同じ契約')
  await ask(page, '年収5000万円の税金と、英会話の中途解約料の上限を教えて。サービス開始前です。', 1140)
  await expect(page.locator('[data-topic=salary]').first()).toBeVisible()
  await page.locator('[data-topic=svcfee]').first().click()
  await choose(page, /49条/)
  await check(page, '提供開始前の上限は15,000円')
  const log = await saved(page)
  expect(log.facts).toEqual({ service: 'language', phase: 'before', applicability: 'standard' })
  expect(log.decision.refs).toContain('saleOrder.31.1')
})
