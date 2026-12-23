import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { checkA11y } from './support.ts'
async function send(page: Page, q: string, width: number) {
  await page.setViewportSize({ width, height: 800 })
  await page.goto('./#ask')
  const box = page.locator('#consult-input')
  await box.fill(q)
  await box.press('Enter')
}
async function fit(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
}
const options = (page: Page) => page.getByRole('group', { name: '前提を選ぶ' })
const back = (page: Page) => page.getByRole('button', { name: '前提を選び直す' }).click()
async function pick(page: Page, name: RegExp) {
  await options(page).getByRole('button', { name }).click()
}
async function download(page: Page) {
  const wait = page.waitForEvent('download')
  await page.getByRole('button', { name: '案内と根拠を保存' }).first().click()
  return await readFile(await (await wait).path(), 'utf8')
}
const sheet = (p: Page, name: string) => p.locator('[data-analysis="' + name + '"]')
async function fits(p: Page) {
  await fit(p)
  expect(
    await p
      .locator(
        '.tax-sheet,.tax-share,.tax-sheet label,.tax-sheet dd,.tax-sheet dt,.tax-sheet-top,.guide-summary',
      )
      .evaluateAll((nodes) => nodes.filter((n) => n.scrollWidth - n.clientWidth > 1).map((n) => n.tagName)),
  ).toEqual([])
}
test.beforeEach(({ page }) => page.setDefaultTimeout(7600))
test('市県民税の呼称を比較図で説明。給与額を聞かず根拠と表示内容を保存する', async ({ page }) => {
  await send(page, '市県民税と住民税って同じ税金なの？', 320)
  const card = sheet(page, 'resident-groups')
  await expect(card.getByRole('term')).toHaveText(['市区町村分', '都道府県分'])
  await expect(card).toContainText('個人住民税は同じ')
  await expect(page.locator('#consult-reply,.salary-result')).toHaveCount(0)
  await expect(page.locator('a[href="#laws/text/localTax/41/1"]')).toBeVisible()
  const raw = await download(page)
  const data = JSON.parse(raw)
  expect(data.view).toBe('resident-groups')
  expect(raw).not.toContain('って同じ税金')
  for (const label of await card.locator('dd').allTextContents())
    expect(data.guidance.answer).toContain(label)
  await fits(page)
  await checkA11y(page)
  await page.setViewportSize({ width: 1140, height: 810 })
  await fits(page)
  const top = await card.locator('dt').evaluateAll((nodes) => nodes.map((x) => x.getBoundingClientRect().y))
  expect(Math.abs(top[0] - top[1])).toBeLessThanOrEqual(2)
})
test('郵送の確認項目は保存せず、同じ画面の住所例、資料名と三つの確認項目を案内に残す', async ({ page }) => {
  await send(page, '住民税申告書は郵送でも大丈夫？必要な添付書類も知りたい', 320)
  const card = sheet(page, 'resident-post')
  await expect(card).toContainText('横浜市旭区')
  const list = card.getByRole('checkbox')
  await expect(list).toHaveCount(3)
  await list.first().focus()
  await page.keyboard.press('Space')
  await expect(card.getByRole('status')).toHaveText('1 / 3')
  const first = await download(page)
  await list.nth(1).check()
  await list.nth(2).check()
  await expect(card.getByRole('status')).toHaveText('3 / 3')
  expect(await download(page)).toEqual(first)
  expect(first).not.toMatch(/大丈夫|3 \/ 3|checkedItems|添付書類も知りたい/)
  const data = JSON.parse(first)
  expect(data.id).toBe('resident-post')
  expect(data.sources).toHaveLength(2)
  for (const label of ['申告書', '所得・控除', '番号確認']) expect(data.guidance.answer).toContain(label)
  await fits(page)
  await checkA11y(page)
})
test('給与年収と住民税の郵送申告。説明だけの保存には給与額を含めず、給与試算は4税目を出せる', async ({
  page,
}) => {
  await send(page, '年収５０００万円の手取りと、個人住民税を郵送で申告するときの添付書類は？', 390)
  const help = page.locator('.guide-brief')
  await expect(help).toContainText('郵送')
  await expect(page.locator('main')).toContainText('5,000万円')
  const boxes = help.getByRole('checkbox', { includeHidden: true })
  await expect(boxes).toHaveCount(3)
  await expect(boxes.first()).toBeHidden()
  await expect(help.locator('summary')).toContainText('確認リストと根拠')
  await help.locator('summary').click()
  await expect(boxes.first()).toBeVisible()
  await boxes.last().check()
  await fits(page)
  expect(await download(page)).not.toMatch(/5000万|50000000|５０００万|5,000万円/)
  await help.locator('summary').click()
  await page.getByRole('button', { name: 'この例で試算する' }).click()
  for (const label of ['所得税', '復興特別所得税', '住民税', '森林環境税'])
    await expect(page.locator('.salary-result')).toContainText(label)
  await fits(page)
})
test('同一生計の制度を選ぶ。住民税と国税の根拠、医療費、被扶養者を別に扱う', async ({ page }) => {
  await send(page, '生計を一にするって何ですか？', 360)
  await expect(options(page).getByRole('button')).toHaveCount(5)
  await expect(page.locator('.guide')).toHaveCount(0)
  await pick(page, /^所得税の扶養控除/)
  const view = sheet(page, 'resident-common-life')
  await expect(view.getByRole('term')).toHaveText(['別居', '同居'])
  await expect(view).toContainText('送金')
  await fits(page)
  await back(page)
  for (const [label, id] of [
    [/^住民税の扶養控除/, 'resident-separate'],
    [/^医療費控除/, 'resident-medical'],
    [/^健康保険の扶養/, 'member-family'],
  ] as const) {
    await pick(page, label)
    await expect(view).toHaveCount(0)
    await expect(page.locator('[data-guide="' + id + '"]')).toBeVisible()
    await fits(page)
    await back(page)
  }
})
test('勤務先は特別徴収の報告、納入、異動を分ける。個人の税額や所得を質問しない', async ({ page }) => {
  await send(page, '給与計算担当です。特別徴収の手順について知りたい', 1120)
  const desk = sheet(page, 'tax-employer')
  await expect(desk.getByRole('checkbox')).toHaveCount(3)
  await expect(desk).toContainText('翌月10日')
  await desk.getByRole('checkbox').first().check()
  await expect(desk.getByRole('status')).toContainText('1 / 3')
  const record = JSON.parse(await download(page))
  expect(record.view).toBe('tax-employer')
  expect(record.sources[0].url).toContain('yokohama.lg.jp')
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await page.setViewportSize({ width: 321, height: 795 })
  await fits(page)
})
test('切替え、年金と収入・所得。手続・所得控除・課税対象を別々に並べる', async ({ page }) => {
  for (const [q, k, items] of [
    ['普通徴収を給与天引きに切り替えたい', 'tax-switch', ['普通徴収', '特別徴収', '給与への切替え']],
    ['年金だけなのに住民税の通知が来たのはなぜ？', 'tax-pension-income', ['老齢年金', '遺族・障害年金']],
    ['所得と収入ってどう違うの？', 'resident-income-words', ['給与', '公的年金等', '事業']],
  ] as const) {
    await send(page, q, 335)
    const card = sheet(page, k)
    await expect(card.getByRole('term')).toHaveText([...items])
    const raw = await download(page)
    for (const line of await card.locator('dd').allTextContents())
      expect(JSON.parse(raw).guidance.answer).toContain(line)
    await fits(page)
    await page.goto('about:blank')
  }
})
test('申告書を送ってほしい場合や保険料の徴収を、郵送申告・住民税の切替えに送らない', async ({ page }) => {
  await send(page, '住民税申告書の用紙を郵送してほしい', 340)
  await expect(page.locator('[data-guide="resident-form"]')).toBeVisible()
  await expect(sheet(page, 'resident-post')).toHaveCount(0)
  await page.goto('about:blank')
  await send(page, '後期高齢者医療保険料の普通徴収と特別徴収の違いは？', 360)
  await expect(page.getByText(/まだ自動で判定できません/)).toBeVisible()
  await expect(sheet(page, 'tax-switch')).toHaveCount(0)
  await fits(page)
})
