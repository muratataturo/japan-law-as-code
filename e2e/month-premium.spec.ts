import { test, expect } from '@playwright/test'
import { ask, check, choose, fit, reply, saved } from './consult-actions.ts'
import { checkA11y } from './support.ts'

const details =
  '月給３０万円、毎月の所定労働時間１６０時間、法定時間外労働が月６５時間、法定休日労働８時間、うち深夜２時間の割増賃金を計算して'
const method = '月給制で働いていますが、割増賃金の計算方法を教えてください。'

test('月給・法定休日と深夜。5項目の仮入力を確認し、重なる2時間を一度だけ数える', async ({ page }) => {
  await ask(page, details, 390)
  await expect(page.getByText('質問から5項目を仮入力')).toBeVisible()
  await choose(page, /毎月の所定時間/)
  await choose(page, /両方/)
  await check(page, '月給への加算は175,875円です')
  const card = page.getByRole('region', { name: '月給に加わる賃金の内訳' })
  await expect(card).toContainText('136,875円')
  await expect(card.locator('.month-part[data-extra]')).toContainText('39,000円')
  await expect(card.locator('.month-band')).toHaveCount(4)
  for (const [i, amount] of ['28,125円', '4,687.5円', '5,250円', '937.5円'].entries())
    await expect(card.locator('.month-band').nth(i)).toContainText(amount)
  await checkA11y(page)
  const log = await saved(page)
  expect(log.facts).toEqual({
    basis: 'month',
    work: 'mixed',
    basePay: 300000,
    monthMinutes: 9600,
    nightMinutes: 120,
    overtimeMinutes: 3900,
    holidayMinutes: 480,
  })
  expect(log.decision.values).toMatchObject({
    addition: 175875,
    premiumPay: 39000,
    first: 3600,
    over: 300,
    duration: 4380,
  })
  expect(log.decision.refs).toEqual(
    expect.arrayContaining([
      'labor.37.1',
      'workrules.19.1',
      'workrules.21.1',
      'labor.37.4',
      'workrules.20.1',
      'workrules.20.2',
    ]),
  )
  expect(JSON.stringify(log)).not.toContain(details)
})

test('一般の残業代は先に目的を選ぶ。自分の条件で月の試算へ進み、1分の端数は式で残す', async ({ page }) => {
  await ask(page, '今月の残業代を計算して', 320)
  await page.getByRole('button', { name: /月給で試算する/ }).click()
  await choose(page, /毎月の所定時間/)
  await choose(page, '法定時間外だけ')
  await choose(page, '24万円')
  await choose(page, '160時間')
  await reply(page, '法定時間外1分')
  await reply(page, '深夜なし')
  await check(page, '月給への加算は31.25円です')
  await expect(page.locator('.month-pay')).toContainText('6.25円')
  const log = await saved(page)
  expect(log.decision.values.additionRatio).toBe('30000000/960000')
  expect(log.decision.values.addition).toBeUndefined()
})

test('計算方法を先に読み、例の数値を取り込まず自分の計算へ進む。分からない場合は保留', async ({ page }) => {
  await ask(page, method, 390)
  await expect(page.locator('.month-method')).toContainText('37,500円')
  await expect(page.locator('.ask-options')).toHaveCount(0)
  await page.locator('[data-guide="pay-month"] summary').first().click()
  await expect(page.locator('[data-guide="pay-month"]')).toContainText('第19条')
  await fit(page)
  await page.locator('.month-next').click()
  await expect(page.locator('[data-guide="pay-month"]')).not.toHaveAttribute('open', '')
  await expect(page.getByText(/質問から[0-9]項目を仮入力/)).toHaveCount(0)
  await choose(page, /固定残業代/)
  await expect(page.locator('.ask-result h2')).toBeVisible()
  await expect(page.locator('.month-pay')).toHaveCount(0)
  await fit(page)
})

test('川崎北の例。年所定1,920時間の月給制なら1時間の法定時間外と深夜が重なると2,250円', async ({ page }) => {
  await ask(
    page,
    '月給24万円、年間の所定労働時間1,920時間で、法定時間外1時間のうち深夜が1時間。残業代を計算して',
    320,
  )
  await choose(page, /年間から/)
  await choose(page, '法定時間外だけ')
  await check(page, '月給への加算は2,250円です')
  await expect(page.locator('.month-pay header')).toContainText('1,500円')
  await expect(page.locator('.month-band')).toHaveCount(2)
  await expect(page.locator('.month-total')).toContainText('2,250円')
  await checkA11y(page)
})

test('所定内深夜は月給で支払う通常分を表示しても再び加算しない', async ({ page }) => {
  await ask(page, '月給17万円、所定170時間、所定内の深夜10時間。深夜手当を計算して', 375)
  await choose(page, /毎月の所定時間/)
  await choose(page, /所定内の深夜/)
  await check(page, '月給への加算は2,500円です')
  await expect(page.locator('.month-part[data-paid=true]')).toContainText('10,000円')
  await expect(page.locator('.month-total')).toContainText('深夜の割増分のみ')
  const log = await saved(page)
  expect(log.decision.values).toMatchObject({ grossPay: 12500, addition: 2500, premiumPay: 2500 })
})

test('年収と月給を別のテーマに束ね、年の給与を月割りしない', async ({ page }) => {
  await ask(
    page,
    '月給24万円、年間所定1,920時間、法定時間外1時間、深夜1時間の残業代はいくら？年収5000万の所得税と住民税も教えて',
    390,
  )
  await expect(page.locator('.plan-open')).toHaveCount(2)
  await expect(page.locator('.plan-candidates')).toContainText([
    /割増の基礎に入る月給\s*24万円/,
    /給与年収\s*5,000万円/,
  ])
  await page.locator('.plan-open[data-topic=paymonth]').click()
  await choose(page, /年間から/)
  await choose(page, '法定時間外だけ')
  await check(page, '月給への加算は2,250円です')
  await page.locator('.plan-switch').click()
  await page.locator('.plan-open[data-topic=salary]').click()
  await expect(page.locator('.ask-body')).toContainText(/5,?000万円/)
  await fit(page)
})

test('読点を挟んだ定義と、制度をまたぐ手当の質問。別の計算を起動しない', async ({ page }) => {
  await ask(page, '一般に時間外労働といいますが、労働基準法ではどのような場合を言うのですか？', 320)
  await expect(page.locator('[data-overview=hours]')).toContainText('週40時間')
  await expect(page.locator('[data-overview=hours]')).toContainText('二重に数えません')
  await fit(page)
  await ask(page, '休日労働とはどのような場合ですか？', 320)
  await expect(page.locator('[data-overview=dayoff]')).toContainText('法定休日')
  await fit(page)
  for (const [question, id, words] of [
    ['シフトが決まった後は有休を使わせないと言われました', 'shift-leave', '勤務日'],
    ['残業代の基礎賃金に一律の通勤手当も入る？', 'pay-items', '一律'],
    ['毎日残業時間を15分単位で切り捨てるのは適法ですか', 'pay-rounding', '1日ごと'],
  ]) {
    await ask(page, question, 320)
    await expect(page.locator('[data-guide="' + id + '"]')).toContainText(words)
    await expect(page.locator('.ask-options')).toHaveCount(0)
    await fit(page)
  }
})

test('原資料の式の再計算と掲載額を分け、原資料のページを直接開ける', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('./#case/paymonth-gifu-expression')
  const box = page.getByRole('complementary', { name: '掲載額と再計算の違い' })
  await expect(box).toContainText('10,000円')
  await expect(box).toContainText('12,500円')
  await expect(box.getByRole('link')).toHaveAttribute('href', /gifu-roudoukyoku.+\.pdf#page=34$/)
  await expect(page.locator('.example-audit button')).toContainText('再計算と一致')
  await fit(page)
  await checkA11y(page)
})

test('月給が抜けた設例では金額の代わりに不足欄を示し、そこに移動できる', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('./#case/paymonth-missing')
  const target = page.getByRole('complementary', { name: '不足している情報' })
  const button = target.getByRole('button', { name: '割増の基礎に入る月給' })
  await expect(button).toBeVisible()
  await button.click()
  await expect(page.locator('#fact-basePay')).toBeFocused()
  await fit(page)
})
