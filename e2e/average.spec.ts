import { test, expect } from '@playwright/test'
import { ask, check, fit, reply, choose, saved } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import { averageSources } from '../src/rules/average.ts'

test('日給と月額手当を同時に読み取り、未確定の2点だけ聞く。最低保障と一括払いをログまで照合', async ({
  page,
}) => {
  await ask(
    page,
    '日給と月額の通勤手当、固定部分合計2万1000円、日給部分合計39万3600円、暦日数91日、実働日数41日。2日分の休業手当はいくら？',
  )
  await choose(page, /帰すべき終日/)
  await choose(page, /確認済み/)
  await check(page, '2日分で 7,189円以上')
  const panel = page.getByRole('region', { name: '平均賃金と支払額の内訳' })
  await expect(panel.locator('[data-used=true]')).toContainText('最低保障額')
  await expect(panel).toContainText('4,556円04銭')
  await expect(panel).toContainText('5,990円76銭')
  await expect(panel).toContainText('1,434円72銭')
  await expect(panel).toContainText('× 60％ × 2日')
  await expect(panel.locator('a')).toHaveAttribute('href', averageSources.examples.url)
  for (const width of [1150, 390, 320]) {
    await page.setViewportSize({ width, height: 812 })
    await fit(page)
    expect(await panel.evaluate((p) => p.scrollWidth - p.clientWidth)).toBeLessThanOrEqual(0)
  }
  await checkA11y(page)
  const r = await saved(page)
  expect(r.facts).toEqual({
    offScope: 'full',
    offDays: 2,
    payKind: 'mixed',
    check: 'standard',
    spanDays: 91,
    workDays: 41,
    fixedPay: 21000,
    earnedPay: 393600,
  })
  expect(r.decision.values).toEqual({
    ordinarySen: 455604,
    minimumSen: 599076,
    averageSen: 599076,
    days: 2,
    payment: 7189,
  })
  expect(r.decision.refs).toContain('labor.26.1')
  expect(r.decision.refs).toContain('labor.12.1')
})
test('締め日の前後を並べ、月給期間の開始・最終・事由発生日を区別', async ({ page }) => {
  await ask(page, '平均賃金の算定期間は？休業初日は2026年6月29日で毎月20日締め。', 320)
  await choose(page, /雇入れ後/)
  await check(page, '92日間の賃金を使います')
  const panel = page.getByRole('region', { name: '対象期間の内訳' })
  expect(await panel.locator('time').evaluateAll((ts) => ts.map((t) => t.getAttribute('datetime')))).toEqual([
    '2026-03-21',
    '2026-06-20',
    '2026-06-29',
  ])
  await expect(panel.locator('a')).toHaveAttribute('href', averageSources.period.url)
  await checkA11y(page)
  await panel.getByRole('button', { name: '平均賃金の計算へ' }).click()
  await expect(page.locator('.ask-options')).toContainText('固定部分のみ')
  await fit(page)
})
test('給与の銭と予告日数を分離し、予告の不足分を計算', async ({ page }) => {
  await ask(page, '解雇予告手当はいくら？11日前に通告された。平均賃金は9959円11銭です。', 320)
  await choose(page, /適用除外・例外なし/)
  await check(page, '19日分で 189,223円以上')
  await expect(page.locator('.pay-final')).toContainText('9,959円11銭 × 19日')
  const r = await saved(page)
  expect(r.facts).toEqual({
    applicability: 'standard',
    notice: 11,
    payKind: 'fraction',
    dailyYen: 9959,
    dailySen: 11,
  })
  expect(r.decision.values.payment).toBe(189223)
})
test('非常時払いで今後の労働分を混ぜず、帰郷の日数を聞き返す', async ({ page }) => {
  await ask(page, 'やむを得ない帰郷で賃金の非常時払いはできますか？', 320)
  await choose(page, /働いた分の未払賃金/)
  await reply(page, '本人')
  await choose(page, /^7日$/)
  await check(page, '働いた分を給料日前に請求できます')
  const r = await saved(page)
  expect(r.facts).toEqual({ wages: 'earned', purpose: 'return', person: 'self', returnDays: 7 })
  expect(r.decision.refs).toContain('workrules.9.1')
})
test('会社の責任が確定していないとき、金額だけを先に提示しない', async ({ page }) => {
  await ask(page, '会社の都合で休業した。休業手当はいくら？', 320)
  await choose(page, /天災/)
  await expect(page.locator('.ask-body')).toContainText('休業回避')
  await expect(page.locator('.pay-final')).toHaveCount(0)
  await fit(page)
})
