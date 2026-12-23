import { test, expect } from '@playwright/test'
import { ask, choose, check, reply, saved, fit } from './consult-actions.ts'
import { checkA11y } from './support.ts'
test.beforeEach(({ page }) => page.setDefaultTimeout(9500))
test('資格喪失届の保険を先に聞き返す。選択しても退職日を推定しない', async ({ page }) => {
  await ask(page, '資格喪失届はいつまで？', 320)
  const choices = page.getByRole('group', { name: '前提を選ぶ' })
  await expect(choices.getByRole('button')).toHaveCount(3)
  await expect(choices).toContainText('健康保険・厚生年金')
  await fit(page)
  await checkA11y(page)
  await choices.getByRole('button', { name: /雇用保険/ }).click()
  await choose(page, /通常の退職日から数える/)
  await expect(page.getByText('通常の退職日はいつですか？', { exact: true })).toBeVisible()
  await expect(page.locator('.ask-options')).toContainText('先月末')
  await expect(page.locator('.ask-options')).toContainText('今月1日')
  await reply(page, '令和8年3月31日')
  await check(page, '通常の届出期限は2026年4月13日')
})
test('退職→資格喪失→1日目→10日目→休日明けの期限と根拠を追える', async ({ page }) => {
  await ask(page, '退職日2026年3月31日。雇用保険の資格喪失届の期限は？', 390)
  await check(page, '通常の届出期限は2026年4月13日')
  const line = page.locator('.filing-line')
  await expect(line.locator('li>span')).toHaveText([
    '退職日',
    '資格喪失日',
    '1日目',
    '10日目',
    '休日明けの期限',
  ])
  expect(await line.locator('time').evaluateAll((a) => a.map((x) => x.getAttribute('datetime')))).toEqual([
    '2026-03-31',
    '2026-04-01',
    '2026-04-02',
    '2026-04-11',
    '2026-04-13',
  ])
  await page.locator('.filing-count summary').click()
  await expect(page.locator('.filing-count li')).toHaveCount(10)
  await expect(page.locator('.filing-count [data-off]')).toHaveCount(3)
  await expect(page.locator('.filing-count li').last()).toContainText('4/11')
  await fit(page)
  await checkA11y(page)
  const log = await saved(page)
  expect(log.facts).toEqual({ basis: 'leaving', eventDay: '2026-03-31' })
  expect(log.decision.values).toEqual({
    lost: '2026-04-01',
    firstDay: '2026-04-02',
    nominal: '2026-04-11',
    deadline: '2026-04-13',
  })
  expect(log.decision.refs).toEqual(expect.arrayContaining(['employmentRules.7.1', 'adminHoliday.2.1']))
})
test('離職票を希望しない人の添付要否。58歳と59歳で切り替わり、書類名を区別する', async ({ page }) => {
  for (const age of [58, 59]) {
    await ask(page, '本人が離職票を希望しないとき離職証明書の添付は必要？', 320)
    await choose(page, age + '歳')
    await check(
      page,
      age === 58 ? 'この場合、離職証明書の添付を省けます' : '資格喪失届に離職証明書を添付します',
    )
    await expect(page.locator('.document-flow strong')).toHaveText(['離職証明書', '離職票'])
    await expect(page.locator('.document-flow li>span')).toHaveText(['事業主', 'ハローワーク'])
    const log = await saved(page)
    expect(log.facts).toEqual({ request: 'decline', age })
    expect(log.decision.values).toEqual({ attach: Number(age === 59) })
    expect(log.decision.refs).toContain('employmentRules.7.3')
  }
})
test('健保と厚年の届出について、暦日上の5日目を比較。受付期限を決めつけない', async ({ page }) => {
  await ask(page, '2026年3月31日退職。社会保険の資格喪失届はいつまで？', 320)
  await check(page, '事実発生から5日以内。早い方の5日目は2026年4月5日')
  await expect(page.locator('.filing-options strong')).toHaveText(['初日を含める', '初日を含めない'])
  await expect(page.locator('.filing-options time').last()).toHaveAttribute('datetime', '2026-04-06')
  await expect(page.locator('.ask-result')).toContainText('未確定')
  await checkA11y(page)
  const log = await saved(page)
  expect(log.decision.values).toEqual({ event: '2026-04-01', included: '2026-04-05', excluded: '2026-04-06' })
  expect(log.decision.refs).not.toContain('adminHoliday.2.1')
})
test('年をまたぐ転勤届と、同じ適用事業所の場合を分ける', async ({ page }) => {
  await ask(page, '2026年12月19日に転勤。雇用保険の転勤届をいつまでに提出しますか？', 375)
  await choose(page, /別の雇用保険適用事業所/)
  await check(page, '通常の届出期限は2027年1月4日')
  await expect(page.locator('.filing-note')).toContainText('転勤後の事業所')
  await page.locator('.filing-count summary').click()
  await expect(page.locator('.filing-count li').last()).toContainText('12/29')
  await fit(page)
  await ask(page, '社内の雇用保険の転勤届を出す必要はある？', 320)
  await reply(page, '同じ適用事業所')
  await check(page, '事業所間の転勤届の対象にはなりません')
  await expect(page.locator('.filing-count')).toHaveCount(0)
})
test('雇用保険は取得月の翌月、特例なら保留。想定していない日付を聞かない', async ({ page }) => {
  await ask(page, '2026年4月1日入社。雇用保険の取得届はいつまで？', 320)
  await choose(page, /雇用保険の資格取得日を確認した/)
  await check(page, '通常の届出期限は2026年5月11日')
  await expect(page.locator('.filing-line time').nth(1)).toHaveAttribute('datetime', '2026-05-10')
  await ask(page, '厚生年金の資格取得届の提出期限は？', 320)
  await choose(page, /確認が必要/)
  await expect(page.locator('.ask-result h2')).toHaveText('個別の確認が必要です')
  await expect(page.locator('.filing-panel')).toHaveCount(0)
  await fit(page)
})
test('年収5000万の税金と雇用保険と社保。加入条件や保険料の計算と取り違えない', async ({ page }) => {
  await ask(page, '年収5000万の税金と、社員の雇用保険と社会保険の資格取得届はいつまでですか', 375)
  await expect(page.locator('[data-overview]')).toHaveCount(3)
  await expect(page.locator('[data-overview=salary]')).toContainText('5,000万円')
  await expect(page.locator('[data-overview=jobenter]')).toContainText('翌月10日')
  await expect(page.locator('[data-overview=hirein]')).toContainText('5日以内')
  await expect(page.locator('body')).not.toContainText('保険料そのもの')
  await fit(page)
})
