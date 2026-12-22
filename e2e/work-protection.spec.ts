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

test('減給の上限は1円ずつの超過を別々に表示。選択していない月給や年収をログに入れない', async ({ page }) => {
  const q = '平均賃金1万円、賃金総額20万円、減給最大5001円、減給合計2万1円。減給の上限は？'
  await ask(page, q, 320)
  await expect(page.locator('.ask-options')).toContainText('就業規則の制裁')
  await fit(page)
  await choose(page, /就業規則の制裁/)
  await check(page, '1件と支払期の両方で上限を超えます')
  const chart = page.getByRole('figure', { name: '減給額と2つの上限' })
  await expect(chart.locator('li')).toHaveCount(2)
  await expect(chart.locator('li').first()).toContainText('5,001円')
  await expect(chart.locator('li').last()).toContainText('20,001円')
  await expect(chart.getByText('1円超過', { exact: true })).toHaveCount(2)
  await expect(chart).toContainText('上限 5,000円')
  await expect(chart).toContainText('上限 20,000円')
  await expect(page.locator('.ask-result .badge')).toHaveText('上限を超過')
  await checkA11y(page)
  const log = await saved(page)
  expect(log.decision.refs).toContain('labor.91.1')
  expect(log.decision.values).toEqual({ singleLimit: 5000, totalLimit: 20000, singleOver: 1, totalOver: 1 })
  expect(log.facts).toEqual({
    cutScope: 'discipline',
    avgDaily: 10000,
    grossPeriod: 200000,
    largestCut: 5001,
    allCuts: 20001,
  })
  expect(JSON.stringify(log)).not.toContain(q)
})

test('1件と同額の合計を提示し、上限ちょうどの2つの入力で超過ゼロを確認する', async ({ page }) => {
  await ask(page, '就業規則による減給。平均賃金10001円、賃金総額200009円で確認したい', 1280)
  await choose(page, /就業規則の制裁/)
  await choose(page, /5,000円/)
  await expect(page.locator('.ask-options')).toContainText('5,000円')
  await expect(page.locator('.ask-options')).toContainText('20,001円')
  await reply(page, '2万円')
  await check(page, '1件・支払期ともに金額の上限以内です')
  await expect(page.locator('.cut-difference')).toHaveText(['上限と同額', '上限と同額'])
  await checkA11y(page)
})
test('懲戒でない減額は金額入力もグラフも出さず個別確認に移る', async ({ page }) => {
  await ask(page, '懲戒による減給の上限', 360)
  await reply(page, '欠勤控除')
  await expect(page.locator('.ask-result h2')).toContainText('個別の確認')
  await expect(page.locator('.cut-comparison')).toHaveCount(0)
  await expect(page.locator('.ask-reply')).toHaveCount(0)
  await fit(page)
})
test('定額の賠償予定と通常の給与天引きを、別の根拠条文で検査する', async ({ page }) => {
  await ask(page, '仕事でミスをしたらあらかじめ決めた額を弁償する約束は有効？')
  await reply(page, '労働契約の不履行')
  await reply(page, 'あらかじめ賠償額を決めた')
  await check(page, '労働基準法16条で禁止される事前の定めです')
  expect((await saved(page)).decision.refs).toContain('labor.16.1')
  await ask(page, '給料から親睦会費を天引きできる？', 320)
  await reply(page, '一部控除')
  await checkA11y(page)
  await fit(page)
  await choose(page, /慣行だけ/)
  await check(page, '全額払いの例外となる根拠を満たしません')
  expect((await saved(page)).decision.refs).toContain('labor.24.1')
})
test('給料日の曜日指定は一定期日だけを満たさない。法定の例外に未確認の支払日を補わない', async ({ page }) => {
  await ask(page, '給料日を毎月第4金曜日にしてよい？')
  await reply(page, '通常の給与')
  await check(page, '一定期日払いの条件を満たしません')
  expect((await saved(page)).decision.values).toEqual({ applies: 1, monthly: 1, fixed: 0 })
  await ask(page, '賃金の支払いは毎月1回以上の一定期日？')
  await choose(page, /臨時の賃金/)
  await expect(page.locator('.ask-options button').first()).toContainText('分からない')
  await choose(page, /分からない/)
  await check(page, '毎月払い・一定期日払いの例外です')
  const record = await saved(page)
  expect(record.facts.payPattern).toBe('review')
  expect(record.decision.values).toEqual({ applies: 0 })
})
test('証明してほしい項目と請求していない項目、退職前と退職後の請求を区別する', async ({ page }) => {
  await ask(page, '退職証明書に退職理由を記載できる？', 350)
  await reply(page, '請求していない')
  await check(page, 'この項目は記載してはいけません')
  expect((await saved(page)).decision.refs).toContain('labor.22.3')
  await ask(page, '解雇の予告を受けたので理由を書面で出してほしい')
  await reply(page, '予告期間内')
  await reply(page, 'まだ在職中')
  await check(page, '解雇理由の証明書を遅滞なく交付する必要があります')
  expect((await saved(page)).decision.refs).toContain('labor.22.2')
})
