import { test, expect, type Page } from '@playwright/test'
import { ask, fit } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import { lightingJourneys } from '../checks/lighting-consult.ts'
import { walkCompound } from '../scripts/walk-compound.ts'
const mixed = lightingJourneys.find((x) => x.id === 'light-full')!
const jump = (page: Page) => page.getByRole('group', { name: '要点の目次' })
const active = (page: Page) => page.locator('.topic-note[data-destination]')
const frame = (page: Page) => page.locator('.ask-top h1')
test.beforeEach(({ page }) => page.setDefaultTimeout(25000))

test('4つの要点。画面を移動するだけで判定を始めず、見出し・判定候補・根拠を保つ', async ({ page }) => {
  await ask(page, mixed.question)
  await expect(frame(page)).toHaveText('税金と交通の相談')
  const index = jump(page),
    links = index.getByRole('button')
  await expect(links).toHaveCount(4)
  await expect(links).toHaveText([
    '1税金年収と税額',
    '2税金給与の確定申告',
    '3交通走行時の点灯',
    '4交通泥はね防止',
  ])
  const list = page.locator('.plan-answers [data-overview]')
  const ids = await list.evaluateAll((els) => els.map((x) => x.id))
  expect(ids.length).toBe(4)
  expect(new Set(ids).size).toBe(4)
  expect(await links.evaluateAll((nodes) => nodes.map((n) => n.getAttribute('aria-controls')))).toEqual(ids)
  const values = page.locator('.plan-answers .plan-candidates')
  const before = await values.allTextContents()
  expect(before.length).toBeGreaterThan(1)
  await links.last().focus()
  await links.last().press('Enter')
  const card = active(page)
  await expect(card).toBeFocused()
  await expect(card).toHaveAttribute('data-overview', 'mudsplash')
  await expect(card.getByRole('button', { name: '次の要点' })).toBeDisabled()
  await expect(card.locator('summary')).toHaveText('根拠')
  await card.locator('summary').press('Space')
  await expect(card.locator('.topic-links')).toContainText('道路交通法')
  await card.getByRole('button', { name: '前の要点' }).click()
  await expect(card).toHaveAttribute('data-overview', 'carlamp')
  await expect(card).toBeFocused()
  await expect(links.nth(2)).toHaveAttribute('aria-current', 'location')
  await expect(card).toContainText('50m')
  await checkA11y(page)
  await card.getByRole('button', { name: '目次に戻る' }).click()
  await expect(links.nth(2)).toBeFocused()
  await expect(links.nth(2)).toBeInViewport()
  await expect(card).toHaveCount(0)
  await expect(page.locator('.plan-kicker')).toContainText('0 / 4 確認済み')
  await expect(page.locator('.ask-topic')).toHaveCount(0)
  expect(await values.allTextContents()).toEqual(before)
  await links.first().click()
  await expect(card.getByRole('button', { name: '前の要点' })).toBeDisabled()
  await card.getByRole('button', { name: '次の要点' }).click()
  await expect(card).toHaveAttribute('data-overview', 'payfile')
  await card.locator('.plan-open').click()
  await expect(page.locator('.ask-topic')).toContainText('確定申告')
  await expect(page.locator('.ask-facts')).toContainText('5,000万円')
  await expect(page.locator('[data-guide="car-lights"]')).toHaveCount(0)
  await page.getByRole('button', { name: /相談のまとめ/ }).click()
  await expect(page.locator('[data-guide="car-lights"]')).toHaveCount(1)
  await page.locator('.plan-open[data-topic="mudsplash"]').click()
  await expect(page.locator('[data-guide="car-lights"]')).toHaveCount(0)
  await page.getByRole('button', { name: /相談のまとめ/ }).click()
  await page.locator('.plan-open[data-topic="carlamp"]').click()
  await expect(page.locator('[data-guide="car-lights"]')).toHaveCount(1)
})
const cases = [
  [
    '年収5000万円の会社員の税金は？解雇予告は何日前？普通車で昼間の暗いトンネルでライトが必要？',
    '税金・仕事・交通の相談',
    3,
  ],
  [
    '年収5000万円の会社員です。税金の内訳と確定申告、雇止めの予告と理由証明を知りたい。',
    '税金と仕事の相談',
    4,
  ],
  [
    '普通車は夜間にライトをいつつける？夜の停車中にハザードをつける必要は？対向車とすれ違う時のハイビームはどうする？水たまりでの泥はね防止も教えて',
    '道路・交通の相談',
    4,
  ],
  [
    '普通車は夜にいつ点灯が必要？普通車の無灯火の反則金と点数も教えて。年収5000万の税金は？',
    '交通と税金の相談',
    2,
  ],
] as const
for (const [q, title, n] of cases)
  test('分野をまたぐ相談の目次と狭い画面での操作　' + title, async ({ page }) => {
    await ask(page, q, 320)
    await expect(frame(page)).toHaveText(title)
    const index = jump(page),
      buttons = index.getByRole('button')
    await expect(buttons).toHaveCount(n)
    const ids = page.locator('.plan-answers .topic-note')
    await expect(ids).toHaveCount(n)
    for (const width of [320, 360, 390, 580, 820, 1366]) {
      await page.setViewportSize({ width, height: 780 })
      await fit(page)
      expect(
        await index.evaluate((root) =>
          [root, ...root.querySelectorAll('button')]
            .filter((e) => e.clientWidth < e.scrollWidth - 1 || e.getBoundingClientRect().height < 44)
            .map((x) => x.textContent),
        ),
        String(width),
      ).toEqual([])
      await buttons.last().click()
      await expect(active(page)).toBeInViewport()
      await expect(active(page)).toBeFocused()
      await expect(active(page).locator('h3')).toBeInViewport()
      await expect(active(page).locator('.plan-no')).toBeVisible()
      await active(page).getByRole('button', { name: '前の要点' }).click()
      await expect(active(page)).toHaveAttribute(
        'id',
        (await buttons.nth(n - 2).getAttribute('aria-controls'))!,
      )
      await expect(active(page).locator('h3')).toBeInViewport()
      await fit(page)
      await active(page).getByRole('button', { name: '目次に戻る' }).click()
      await expect(buttons.nth(n - 2)).toBeFocused()
    }
    await checkA11y(page)
    await page.getByRole('button', { name: '要点を閉じる' }).click()
    await expect(index).toHaveCount(0)
    await expect(page.locator('.plan-open')).toHaveCount(n)
    await page.getByRole('button', { name: '要点を開く' }).click()
    await expect(buttons).toHaveCount(n)
  })
test('税金だけの3項目では税目の選択を一つに保ち、給与単独では年収の入力を維持する', async ({ page }) => {
  await ask(page, '年収5000万円で所得税と住民税はいくら？確定申告と年末調整は必要？')
  await expect(frame(page)).toHaveText('税金の相談')
  await expect(jump(page)).toHaveCount(0)
  await expect(page.locator('.tax-agenda button')).toHaveCount(3)
  await ask(page, '年収5000万のそれぞれの税金を教えて')
  await expect(jump(page)).toHaveCount(0)
  await expect(frame(page)).toHaveText('年収と税金の内訳')
  await expect(page.locator('.ask-body')).toContainText('5,000万円')
})
test('目次を経由できる相談の回答を4テーマとも進め、保存したログを照合する', async ({ page }) => {
  await page.goto('./#ask')
  const result = await walkCompound(page, mixed)
  expect(result.turns).toHaveLength(4)
  await fit(page)
})
