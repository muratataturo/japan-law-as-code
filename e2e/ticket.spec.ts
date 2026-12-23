import { test, expect, type Page } from '@playwright/test'
import { ask, reply, choose, check, fit, saved } from './consult-actions.ts'
import { checkA11y } from './support.ts'

const compare = async (page: Page, pattern: RegExp) => {
  const region = page.locator('.ticket-panel')
  await region.locator('summary').click()
  await fit(page)
  await region.getByRole('button', { name: pattern }).click()
  await page.locator('.tabs').getByRole('button', { name: 'JSON', exact: true }).click()
  return JSON.parse(await page.locator('.tab-body pre').innerText()).record
}
test.beforeEach(({ page }) => page.setDefaultTimeout(8500))
test('15歳なら年齢だけで終了。未確認の欄を残し、別の16歳の例をログで照合する', async ({ page }) => {
  await ask(page, '青切符の対象から外れるのはどんな場合？', 320)
  await choose(page, '15歳')
  await check(page, '確認した条件では、青切符の対象から外れます')
  const region = page.getByRole('region', { name: '反則者の要件の内訳' })
  await expect(region.locator('li strong')).toHaveText(['未確認', '未確認', '未確認', '未確認', '除外'])
  await checkA11y(page)
  const row = await compare(page, /16歳・事故なし/)
  expect(row.decision.status).toBe('met')
  expect(row.facts.age).toBe(16)
  expect(row.decision.refs).toContain('traffic.125.2')
})
test('16歳の自転車で事故なし。免許の質問を飛ばし、行為の区分が不明なら保留', async ({ page }) => {
  await ask(page, '自転車の交通違反で16歳、事故なし。反則者の要件は？')
  await expect(page.locator('[aria-current="step"]')).toHaveAttribute('data-fact', 'condition')
  await reply(page, 'いずれもなし')
  await choose(page, /種別や事実関係が未確認/)
  await expect(page.locator('.ask-result h2')).toHaveText('個別の確認が必要です')
  await expect(page.locator('.ticket-scope li strong')).toHaveText([
    '未確認',
    '除外なし',
    '除外なし',
    '除外なし',
    '除外なし',
  ])
  await fit(page)
  const r = await saved(page)
  expect(r.facts).toEqual({ age: 16, vehicle: 'cycle', condition: 'clear', cause: 'none', basis: 'unsure' })
  expect(r.decision.values).toEqual({})
})
test('必要な免許の停止だけで終了し、他の条件には答えていないことがログに残る', async ({ page }) => {
  await ask(page, '普通乗用車の青切符の対象から外れる条件を教えて')
  await reply(page, '29歳')
  await choose(page, /必要な免許の効力が停止中/)
  await check(page, '確認した条件では、青切符の対象から外れます')
  const r = await saved(page)
  expect(r.facts).toEqual({ age: 29, vehicle: 'car', permit: 'suspended' })
  expect(r.decision.refs).toContain('traffic.125.2')
  expect(r.decision.refs).toContain('traffic.107_2.1')
})
test('居所が分からないときは氏名や住所の入力を求めず、告知の例外を確認', async ({ page }) => {
  await ask(page, '居所が不明でも青切符を交付しますか？', 360)
  await check(page, '警察官が書面で告知する原則の例外です')
  await expect(page.locator('.ticket-papers [data-active=true] b')).toHaveText(['告知書'])
  const r = await saved(page)
  expect(r.facts).toEqual({ identity: 'place' })
  expect(r.decision.refs).toContain('traffic.130.1')
})
test('通告書の費用を確認。出頭した例の比較と、通告書・通知書の区別', async ({ page }) => {
  await ask(page, '反則金の通告書の郵送料は誰が負担するの？', 320)
  await reply(page, '同じ種別')
  await choose(page, 'いずれもしていない')
  await check(page, '通告書の送付費用も併せて通告されます')
  await expect(page.locator('.ticket-papers [data-active=true] b')).toHaveText(['通告書'])
  await checkA11y(page)
  const r = await compare(page, /指定の期日と場所に出頭/)
  expect(r.decision.values).toEqual({ charge: 0 })
  expect(r.facts.appearance).toBe('attended')
})
test('別の種別で通告を受けた場合は元の返還と次の手続を分け、通知書の条文を表示', async ({ page }) => {
  await ask(page, '反則金の仮納付はいつ返還されますか？', 390)
  await choose(page, /別の種別の通告/)
  await check(page, '元の仮納付額は速やかに返還されます')
  const area = page.locator('.ticket-papers')
  await expect(area.locator('[data-active=true] b')).toHaveText(['通告書', '通知書'])
  await area.getByRole('button', { name: /^通知書/ }).click()
  await expect(page.getByRole('dialog')).toContainText('第127条第2項')
  await page.keyboard.press('Escape')
  const r = await saved(page)
  expect(r.decision.values).toEqual({ counts: 0, refund: 1, separate: 1 })
})
test('免許停止が後で判明した仮納付は公示だけで自動処理しない', async ({ page }) => {
  await ask(page, '青切符を仮納付して同じ種別で公示された後に告知是正。返金される？', 340)
  await expect(page.locator('.ask-result h2')).toHaveText('個別の確認が必要です')
  const r = await saved(page)
  expect(r.facts).toEqual({ after: 'disputed' })
  expect(r.decision.values).toEqual({})
})
