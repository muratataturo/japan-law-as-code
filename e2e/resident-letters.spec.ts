import { expect, test, type Page, type Locator } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { checkA11y } from './support.ts'
import { type GuideRecord } from '../src/guide-record.ts'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
async function start(page: Page, q: string, width = 320) {
  await page.setViewportSize({ width, height: 765 })
  await page.goto('./#ask')
  await page.locator('#consult-input').fill(q)
  await page.locator('#consult-input').press('Enter')
}
async function pick(page: Page, option: string) {
  const target = page
    .getByRole('group', { name: '補足の候補' })
    .getByRole('button', { name: new RegExp('^' + option) })
  await target.click()
  await expect(target).toHaveAttribute('aria-pressed', 'true')
  await button(page, '補足して続ける').click()
}
async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  expect(
    await page
      .locator(
        '.notice-match,.notice-calendar,.refund-delay,.detail-explained,.guide-law-row,.guide-law-row a,.detail-preview',
      )
      .evaluateAll((nodes) => nodes.filter((n) => n.scrollWidth > n.clientWidth + 1).map((n) => n.className)),
  ).toEqual([])
}
async function save(page: Page, item: Locator): Promise<GuideRecord> {
  const pending = page.waitForEvent('download')
  await item.getByRole('button', { name: '案内と根拠を保存' }).click()
  return JSON.parse(await readFile(await (await pending).path(), 'utf8'))
}

const guide = (page: Page, id: string) => page.locator('[data-guide="' + id + '"]')
const three = '給与と年金の両方から住民税が引かれていますが納付書も届いた'
test('3つの通知は年額と期間を照合。初年度の納付書を一律4期に分割せず、確認欄は保存しない', async ({
  page,
}) => {
  await start(page, three)
  const match = page.getByRole('region', { name: '住民税の通知を照合' })
  await expect(match).toContainText('二重払いとは決まりません')
  await expect(page.locator('.guide')).toHaveCount(3)
  await expect(button(page, '普通徴収の4期分を計算')).toHaveCount(0)
  await expect(button(page, '仮徴収後の3回分を計算')).toHaveCount(0)
  const list = match.getByRole('checkbox')
  await expect(list).toHaveCount(3)
  await list.first().focus()
  await page.keyboard.press('Space')
  await expect(match).toContainText('1 / 3')
  await list.nth(1).check()
  await list.nth(2).check()
  await expect(match.getByRole('status')).toContainText('通知元')
  await button(page, 'すべて開く').click()
  const bill = guide(page, 'resident-direct')
  await expect(bill.locator('.notice-calendar b')).toHaveText([
    'いわき市の例 · 天引きの初年度',
    '6月',
    '8月',
    '10月',
    '12月',
    '翌年2月',
  ])
  await expect(bill.locator('a[href="#laws/text/localTax/321_7_2/1"]')).toBeVisible()
  const pension = await save(page, guide(page, 'resident-pension')),
    record = await save(page, bill)
  expect([pension.view, record.view]).toEqual(['tax-annuity-share', 'tax-bill-share'])
  expect(pension.guidance.limit).toContain('各年額')
  expect(record.guidance.answer).toContain('10月・12月・翌年2月')
  expect(record.sources[0].title).toContain('いわき市')
  expect(JSON.stringify([record, pension])).not.toMatch(/給与と年金の両方から|3 \/ 3|checkedItems/)
  await fits(page)
  await checkA11y(page)
  await button(page, 'クリア').click()
  await expect(list.first()).not.toBeChecked()
  await expect(match).toContainText('0 / 3')
  await list.nth(1).check()
  await button(page, '新しい相談').click()
  await page.locator('#consult-input').fill(three)
  await page.locator('#consult-input').press('Enter')
  await expect(match).toContainText('0 / 3')
})

test('発行元を補って処理状況の確認時期と入金を区別し、還付の電話ならATMの注意を優先', async ({ page }) => {
  await start(page, '還付金がいつ振り込まれるか知りたい')
  await expect(page.locator('.guide')).toHaveCount(0)
  await pick(page, '税務署')
  const etax = guide(page, 'tax-credit-status')
  await expect(etax.locator('dd')).toHaveText(['約2週間', '約1か月'])
  await expect(etax).toContainText('入金日は確約できません')
  const saved = await save(page, etax)
  expect(saved.guidance.answer).toContain('電子申告から約2週間')
  expect(saved.sources[0].url).toContain('e-tax.nta.go.jp')
  await fits(page)
  await button(page, '前提を選び直す').click()
  await pick(page, '市区町村')
  await expect(etax).toHaveCount(0)
  await expect(guide(page, 'resident-credit')).toContainText('充当')
  await button(page, '前提を選び直す').click()
  await pick(page, '電話やATM')
  await expect(guide(page, 'fraud-refund')).toContainText('ATM')
  await expect(guide(page, 'resident-credit')).toHaveCount(0)
  await fits(page)
})

test('年収5千万円の試算と故人の通知を切り替え、税目を選び直しても年収を流用しない', async ({ page }) => {
  await start(page, '亡くなった父の納税通知書が届きました。年収5,000万円の税金は？', 390)
  const nav = page.getByRole('group', { name: '別件の切り替え' }).getByRole('button')
  await expect(nav).toHaveCount(2)
  await expect(nav.first()).toContainText('補足待ち')
  await expect(page.getByRole('group', { name: '補足の候補' }).getByRole('button')).toHaveCount(4)
  await nav.last().click()
  await button(page, 'この例で試算する').click()
  await expect(page.locator('.tax-total h2')).toContainText('21,989,856')
  await nav.first().click()
  for (const [i, [text, id]] of [
    ['固定資産税', 'estate-property'],
    ['自動車税', 'estate-auto'],
    ['軽自動車税', 'estate-light'],
    ['個人住民税', 'resident-death'],
  ].entries()) {
    if (i) await button(page, '前提を選び直す').click()
    await pick(page, text)
    await expect(page.locator('.guide')).toHaveCount(1)
    const g = guide(page, id)
    await expect(g).not.toContainText(/5,000万|5000万/)
    const r = await save(page, g)
    expect(r.references.map((x) => x.requestedArticle)).toContain('9')
    expect(JSON.stringify(r)).not.toMatch(/父の納税|50000000/)
    await fits(page)
  }
  await nav.last().click()
  await expect(page.locator('.tax-total h2')).toContainText('21,989,856')
})

test('市税の相談窓口と年収5千万円の試算を一緒に出し、保留した手続も確認できる', async ({ page }) => {
  await start(page, '年収5000万円の税金と、住民税が払えないときの手続きは？', 1152)
  const g = guide(page, 'resident-hardship')
  await expect(g).toContainText('納税相談窓口')
  await expect(guide(page, 'resident-enquiry')).toHaveCount(0)
  await g.locator('summary').click()
  const r = await save(page, g)
  expect(r.references.map((a) => a.requestedArticle)).toEqual(['15', '15_5', '15_6'])
  await button(page, 'この例で試算する').click()
  await expect(page.locator('.tax-total h2')).toContainText('21,989,856')
  await fits(page)
})

test('督促状の発行元に合わせ国民年金と国税、市税の手続を分ける', async ({ page }) => {
  await start(page, '督促状が届きました。どうしたら？')
  for (const [i, [label, id, article]] of [
    ['国民年金保険料', 'pension-late', '96'],
    ['所得税', 'national-late', '37'],
    ['個人住民税', 'resident-late', '326'],
  ].entries()) {
    if (i) await button(page, '前提を選び直す').click()
    await pick(page, label)
    await expect(page.locator('.guide')).toHaveCount(1)
    const g = guide(page, id)
    await expect(g).toBeVisible()
    const record = await save(page, g)
    expect(record.references.map((r) => r.requestedArticle)).toContain(article)
    await fits(page)
  }
})
test('転職時の勤務先の手続と代理人の所得証明書を独立に読む', async ({ page }) => {
  await start(
    page,
    '転職して勤務先が変わります。住民税の手続きは？ 妻の非課税証明書を代理人が取得するには？',
    410,
  )
  await button(page, 'すべて開く').click()
  const job = guide(page, 'resident-retirement')
  await expect(job).toContainText('異動届出書')
  await expect(guide(page, 'resident-certificate-place')).toContainText('委任状')
  expect((await save(page, job)).view).toBe('tax-job-change')
  await expect(page.locator('.municipal-next')).toHaveCount(0)
  await fits(page)
})
