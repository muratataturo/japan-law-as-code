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

test('申告の短い質問では選択を待つ。年金400万円を超えれば他の所得は聞かない', async ({ page }) => {
  await ask(page, '確定申告は必要ですか？')
  await expect(page.getByText(/どの収入の申告ですか/).first()).toBeVisible()
  await page
    .getByRole('button', { name: /公的年金等の確定申告不要制度/ })
    .first()
    .click()
  await choose(page, /すべて源泉徴収の対象/)
  await reply(page, '4,000,001円')
  await check(page, '年金収入が400万円を超え、特例は対象外')
  await expect(page.locator('.file-limit')).toContainText('1円超過')
  const log = await saved(page)
  expect(log.facts).toEqual({ pensionKind: 'source', filePension: 4000001 })
  expect(log.decision.refs).toContain('income.121.3')
})
test('年収5千万円の税額、年末調整、申告要否と期限を一度に尋ねる', async ({ page }) => {
  await ask(
    page,
    '2026年分の年収5000万円、所得税と住民税はいくら？ 年末調整と確定申告の要否、申告期限も教えて',
    1280,
  )
  await expect(page.locator('.plan-open')).toHaveCount(4)
  await expect(page.locator('.plan-notices')).toHaveCount(0)
  await page.locator('[data-topic=payfile]').first().click()
  await check(page, '給与収入が2,000万円を超え、申告不要の特例は対象外')
  await expect(page.locator('.file-limit')).toContainText('30,000,000円超過')
  await page.locator('.plan-switch').click()
  await page.locator('[data-topic=yearadjust]').first().click()
  await check(page, '給与の上限を超え、年末調整の対象外')
  await expect(page.locator('.file-compare')).toHaveCount(1)
  await page.locator('.plan-switch').click()
  await page.locator('[data-topic=fileday]').first().click()
  await choose(page, /国内の通常/)
  await check(page, '2027年2月16日から2027年3月15日まで')
  await expect(page.locator('.file-dates time').last()).toHaveAttribute('datetime', '2027-03-15')
})
test('1社からの給与と副業20万円。住民税の手続は独立に確かめる', async ({ page }) => {
  await ask(page, '副業の所得20万円、会社の給与年収600万。所得税と住民税の申告は必要？', 375)
  await expect(page.locator('.plan-open')).toHaveCount(2)
  await page.locator('[data-topic=payfile]').first().click()
  await choose(page, /1か所からの給与/)
  await check(page, 'ほかの所得が20万円以下で、申告不要の特例に該当')
  await expect(page.locator('.file-compare')).toHaveCount(2)
  await page.locator('.plan-switch').click()
  await page.locator('[data-topic=townfile]').first().click()
  await choose(page, /確定申告はせず/)
  await choose(page, /本業のほか/)
  await check(page, '原則として住民税の申告が必要です')
  await expect(page.locator('.file-path')).toContainText('住民税を別に申告')
})
test('2社で20万円を超えても指定控除込みの条件を満たす場合をログからたどる', async ({ page }) => {
  await ask(
    page,
    '給与収入の合計180万円で2か所勤務。副業の所得20万円、従たる給与収入25万です。確定申告は要る？',
    320,
  )
  await choose(page, /2か所以上で給与/)
  await choose(page, '30万円')
  await check(page, '指定の控除を含む金額条件で、申告不要の特例に該当')
  await expect(page.locator('.file-compare')).toHaveCount(4)
  await expect(page.locator('.file-compare').nth(2)).toContainText('250,000円超過')
  await expect(page.locator('.file-compare').last()).toContainText('上限と同額')
  await checkA11y(page)
  const log = await saved(page)
  expect(log.decision.values).toEqual({ eligible: 1, combined: 450000, limit: 1800000 })
  expect(log.decision.refs).toContain('income.121.1')
  expect(log.facts.filingCredits).toBe(300000)
})
test('雑所得では売上から経費を引く。赤字の符号をログにも残す', async ({ page }) => {
  await ask(page, '副業が雑所得です。売上12万円で必要経費が15万円なら赤字？', 320)
  await check(page, '雑所得のうち年金以外の部分は30,000円の赤字')
  await expect(page.locator('.file-sum dd')).toHaveText(['120,000円', '150,000円', '-30,000円'])
  const log = await saved(page)
  expect(log.decision.values.amount).toBe(-30000)
  expect(log.decision.refs).toContain('income.69.1')
})
test('寄附先6団体では申請状態を聞かず、制定時の附則を記録する', async ({ page }) => {
  await ask(page, 'ふるさと納税を6自治体に。ワンストップ特例は使える？', 320)
  await choose(page, /どちらの申告もしない/)
  await check(page, '寄附先が5団体を超え、ワンストップ特例は対象外')
  await expect(page.locator('.file-count')).toContainText('1団体超過')
  const log = await saved(page)
  expect(log.facts).toEqual({ filingRoute: 'none', recipients: 6 })
  expect(log.decision.refs).toContain('localTax.root_7.13')
})
test('寄附が5回でも自治体の数は尋ねる。変更手続まで確認する', async ({ page }) => {
  await ask(page, 'ふるさと納税が5回ならワンストップ特例を使えますか？')
  await choose(page, /どちらの申告もしない/)
  await reply(page, '五自治体')
  await choose(page, /各寄附について申請/)
  await check(page, 'ワンストップ特例の条件に当てはまります')
  await expect(page.locator('.file-count i[data-filled=true]')).toHaveCount(5)
})
test('提出年と所得年を分け、休日を繰り下げた申告期限を見せる', async ({ page }) => {
  await ask(page, '所得税の確定申告はいつまで？', 360)
  await choose(page, /国内の通常/)
  await reply(page, '令和6年分')
  await check(page, '2025年2月16日から2025年3月17日まで')
  await expect(page.locator('.filing-result')).toContainText('2025年3月15日')
  await checkA11y(page)
  const log = await saved(page)
  expect(log.decision.values).toEqual({ first: '2025-02-16', end: '2025-03-15', adjusted: '2025-03-17' })
  expect(log.decision.refs).toContain('tax.10.2')
})
