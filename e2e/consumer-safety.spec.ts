import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { checkA11y } from './support.ts'

async function ask(page: Page, question: string, width = 390) {
  await page.setViewportSize({ width, height: 820 })
  await page.goto('./#ask')
  await page.locator('#consult-input').fill(question)
  await page.locator('#consult-input').press('Enter')
}
async function record(page: Page) {
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: '案内と根拠を保存' }).click(),
  ])
  return JSON.parse(await readFile(await file.path(), 'utf8'))
}
async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
}
test('詐欺の疑いは年収の別件より先に開き、番号を見出しにも案内記録にも出さない', async ({ page }) => {
  await ask(
    page,
    '①年収5000万円の税金はいくら？②還付金があると電話でATMに行くように言われました。番号はテストの987654です。どうすれば？',
  )
  const menu = page.getByRole('group', { name: '別件の切り替え' })
  await expect(menu.getByRole('button')).toHaveCount(2)
  await expect(menu.locator('[aria-pressed=true]')).toContainText('送金や不審な連絡への対応')
  await expect(page.locator('.protection-question')).not.toHaveAttribute('open', '')
  await expect(page.getByText(/987654/)).not.toBeVisible()
  await expect(page.locator('.consumer-help li').first()).toContainText('電話を切る')
  await fits(page)
  await checkA11y(page)
  const data = await record(page)
  expect(data.id).toBe('fraud-refund')
  expect(JSON.stringify(data)).not.toMatch(/987654|5000万円/)
  expect(data.guidance.answer).toContain('#9110')
  await menu.getByRole('button').first().click()
  await expect(page.locator('.payment-heading')).toHaveCount(0)
  await expect(page.locator('main')).toContainText('5000万')
  await menu.getByRole('button').last().click()
  await page.locator('.protection-question summary').click()
  await expect(page.locator('.protection-question')).toContainText('987654')
})
test('同時に事故があれば救護を優先し、別件では入力後の対応を開ける', async ({ page }) => {
  await ask(
    page,
    '①不審なSMSのリンク先でパスワードを入力してしまった。どうする？②今、交通事故でけが人が出た。救急車を呼びたい。どうすればいい？',
    340,
  )
  const menu = page.getByRole('group', { name: '別件の切り替え' })
  await expect(menu.locator('[aria-pressed=true]')).toContainText('救護・緊急通報')
  await expect(page.locator('h2[data-ask-focus]')).toContainText('119')
  await menu.getByRole('button').first().click()
  await expect(page.locator('.payment-heading')).toContainText('入力後')
  await expect(page.locator('.consumer-help li').first()).toContainText('利用停止')
  await fits(page)
})
test('未着は支払方法で絞り込み、保存した案内には他の支払方法と根拠も残す', async ({ page }) => {
  await ask(page, 'ネットショップで注文した財布が届かず振込先は個人名です。電話もつながりません', 320)
  const steps = page.locator('.consumer-help')
  await expect(steps.locator('li')).toHaveCount(4)
  await page.getByRole('button', { name: 'カード等', exact: true }).click()
  await expect(steps).not.toContainText('振込先の銀行')
  await expect(steps).toContainText('カード会社')
  await fits(page)
  await checkA11y(page)
  await page.getByRole('button', { name: '銀行振込', exact: true }).click()
  await expect(steps).toContainText('振込先の銀行')
  await expect(steps).not.toContainText('カード会社')
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  const data = await record(page)
  expect(data.guidance.answer).toContain('カード会社')
  expect(data.guidance.answer).toContain('振込先の銀行')
  expect(data.references).toHaveLength(3)
  await page.getByRole('button', { name: 'すべて', exact: true }).click()
  await expect(steps.locator('li')).toHaveCount(4)
})
test('頼んでいない荷物で配送確認を先に案内し、自己都合返品の起算日は聞かない', async ({ page }) => {
  await ask(page, '注文していない商品が突然届いた。ネット通販の返品は？', 360)
  await expect(page.locator('.consumer-help li').first()).toContainText('誤配送')
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await fits(page)
  const data = await record(page)
  expect(data.id).toBe('consumer-unordered')
  expect(data.references).toHaveLength(3)
  expect(data.guidance.limit).toContain('保管')
})
test('融資前の保証金を求められたら支払を止め、送金済みでは連絡先を先に出す', async ({ page }) => {
  await ask(
    page,
    '①年収5000万円の税金は？②融資の保証金を振り込めと言われた。送金はまだ。受付番号は架空の357177です',
    320,
  )
  const menu = page.getByRole('group', { name: '別件の切り替え' })
  await expect(menu.getByRole('button')).toHaveCount(2)
  await expect(menu.locator('[aria-pressed=true]')).toContainText('送金や不審')
  await expect(page.getByText(/357177/)).not.toBeVisible()
  await expect(page.locator('.consumer-help li').first()).toContainText('信用実績')
  await expect(page.locator('.consumer-help')).not.toContainText('捜査名目')
  await fits(page)
  const before = await record(page)
  expect(before.id).toBe('fraud-loan')
  expect(JSON.stringify(before.sources)).toContain('npa.go.jp/bureau/safetylife/sos47/case/special')
  expect(JSON.stringify(before)).not.toMatch(/5000万円|357177/)
  await menu.getByRole('button').first().click()
  await expect(page.locator('main')).toContainText('5000万')
  await page.goto('about:blank')
  await ask(page, 'ローンのためと言われて保証料を振り込んだら電話がつながらない。どうしよう')
  await expect(page.locator('.consumer-help li').first()).toContainText('振込先の金融機関')
  expect((await record(page)).id).toBe('fraud-transfer')
  await fits(page)
})
test('複数の借金の返済に困ったとき、窓口と相談の準備を示して原文なしの記録を残す', async ({ page }) => {
  await ask(page, 'カードローンと消費者金融の金利が重くて返済が苦しい。毎月84211円です', 352)
  await expect(page.locator('.consumer-help li')).toHaveCount(3)
  await expect(page.locator('.consumer-help li').first()).toContainText('多重債務相談窓口')
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await fits(page)
  await checkA11y(page)
  const log = await record(page)
  expect(log.id).toBe('consumer-debt')
  expect(JSON.stringify(log)).not.toContain('84211')
  expect(JSON.stringify(log.sources)).toContain('www.fsa.go.jp/policy/kashikin/')
})
