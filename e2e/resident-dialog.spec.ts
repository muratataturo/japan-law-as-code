import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { checkA11y } from './support.ts'

async function ask(page: Page, q: string, width: number) {
  await page.setViewportSize({ width, height: 794 })
  await page.goto('./#ask')
  const input = page.locator('#consult-input')
  await input.fill(q)
  await input.press('Enter')
}

async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  expect(
    await page
      .locator('.tax-agenda button,.guide summary,.plan-open')
      .evaluateAll((nodes) => nodes.filter((n) => n.scrollWidth > n.clientWidth + 2).length),
  ).toBe(0)
}
const chooseStandard = (page: Page) =>
  page
    .locator('.ask-options')
    .getByRole('button', { name: /国内で1回転居/ })
    .click()
const decide = (page: Page) => page.getByRole('button', { name: 'この条件で判定する', exact: true }).click()

test('転居日と通知年度を維持しつつ、税目に応じて確認先・個人住民税の判定を選ぶ', async ({ page }) => {
  test.setTimeout(92000)
  const q = '2026年1月2日に市外へ引っ越しました。以前の市から令和8年度の納税通知書が届きました。どうして？'
  await ask(page, q, 320)
  const menu = page.getByRole('group', { name: '前提を選ぶ' })
  await expect(menu.getByRole('button')).toHaveCount(4)
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await fits(page)
  await checkA11y(page)
  const back = page.getByRole('button', { name: '前提を選び直す' })
  for (const [label, term] of [
    [/固定資産税/, '資産がある自治体'],
    [/税目が分からない/, '「税目」と対象の年度'],
  ] as const) {
    await menu.getByRole('button', { name: label }).click()
    await expect(page.locator('.guide[open]')).toContainText(term)
    await expect(page.locator('.guide[open] a').first()).toBeVisible()
    await expect(page.locator('#consult-reply')).toHaveCount(0)
    await fits(page)
    await back.click()
  }
  await menu.getByRole('button', { name: /個人住民税/ }).click()
  await expect(page.locator('[data-fact=moved]')).toContainText('2026-01-02')
  await expect(page.locator('[data-fact=fiscal]')).toContainText('2026年度')
  await chooseStandard(page)
  await decide(page)
  await expect(page.locator('.municipal-card [data-active=true]')).toContainText('転居前')
  await expect(page.locator('.ask-references')).toContainText('第318条')
  await fits(page)
})

test('試算と申告、納付先を選んだ順に確認する。年収は候補のまま転居だけを確定', async ({ page }) => {
  test.setTimeout(90000)
  await ask(
    page,
    '年収5000万円です。所得税、住民税、申告の要否と、2026年1月2日に千葉市へ引越した場合の2026年度の納付先も知りたい',
    1180,
  )
  const nav = page.getByRole('navigation', { name: '税金の確認項目' })
  await expect(nav.getByRole('button')).toHaveCount(4)
  await expect(page.locator('.plan-notices')).toContainText('2027年度')
  await expect(page.locator('.plan-answers')).toContainText('5,000万円')
  for (const width of [1100, 390, 320]) {
    await page.setViewportSize({ width, height: 790 })
    await fits(page)
    expect(await nav.evaluate((n) => n.getBoundingClientRect().bottom)).toBeLessThan(725)
    expect(
      await nav.locator('button').evaluateAll((bs) => bs.every((b) => b.clientHeight >= 44)),
    ).toBeTruthy()
  }
  await checkA11y(page)
  await nav.getByRole('button', { name: /転居と課税先/ }).click()
  await chooseStandard(page)
  await decide(page)
  await expect(page.locator('.municipal-card')).toContainText('2025年中')
  await expect(page.locator('.municipal-card [data-active=true]')).toContainText('転居前')
  await page.locator('.plan-finish').click()
  await expect(nav.getByRole('button', { name: '転居と課税先を見直す' })).toBeVisible()
  await expect(page.locator('.plan-kicker')).toContainText('1 / 4 確認済み')
  await nav.getByRole('button', { name: '年収と税額を確認する' }).click()
  await expect(page.locator('[data-fact=gross]')).toContainText('5,000万円')
  await fits(page)
})

test('家族の税の案内に単身の目安を流用しない。保存ログから氏名・相談文を除く', async ({ page }) => {
  const question = '妻はパート勤務です。私と妻の税金はどう変わりますか'
  await ask(page, question, 360)
  const guide = page.locator('.guide[open]')
  await expect(guide).toContainText('夫婦それぞれの合計所得金額')
  await expect(page.locator('.tax-exemption')).toHaveCount(0)
  await expect(guide.locator('a[href*="ogaki"]')).toHaveCount(1)
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await fits(page)
  await checkA11y(page)
  const wait = page.waitForEvent('download')
  await page.getByRole('button', { name: '案内と根拠を保存' }).first().click()
  const raw = await readFile(await (await wait).path(), 'utf8')
  expect(raw).not.toContain(question)
  const data = JSON.parse(raw)
  expect(data.view).toBe('couple-tax')
  expect(data.guidance.answer).toContain('夫婦それぞれの合計所得金額')
  expect(data.references.length).toBeGreaterThanOrEqual(2)
  expect(data.sources.some((s: { url: string }) => s.url.includes('ogaki'))).toBeTruthy()
})
