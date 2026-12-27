import { test, expect, type Page } from '@playwright/test'
import { ask, reply, fit, saved, check, choose } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import { walkCompound } from '../scripts/walk-compound.ts'
import { mobileJourneys } from '../checks/mobile-consult.ts'
const queries = [
  '普通車で通常の1件、携帯電話使用等の保持と交通の危険を比較。反則金と点数は？',
  '運転中のスマホで罰金はいくら？',
  '普通車で通常の1件、携帯電話使用等（交通の危険）の反則金と点数は？',
  '自転車で通常の1件、携帯電話使用等（保持）の反則金と点数は？',
  '年収5000万の税金と普通車のながらスマホの反則金と自転車の信号無視の反則金は？',
]
const source = (page: Page) =>
  page.getByRole('region', { name: '判断の流れと根拠条文' }).locator('.ref-link:visible').first()
test.beforeEach(({ page }) => page.setDefaultTimeout(17000))

test('漠然とした相談を車種で決めつけず、目的を選んでから必要な条件に進む', async ({ page }) => {
  await ask(page, 'ながらスマホについて教えて', 320)
  await expect(page.getByText('運転中のスマホについて、何を確認しますか？', { exact: true })).toBeVisible()
  await expect(page.getByText('自転車についての質問ですか？', { exact: true })).toHaveCount(0)
  await fit(page)
  await checkA11y(page)
  await page.getByRole('button', { name: /2区分の違い/ }).click()
  await choose(page, '通常の1件として表を見る')
  await choose(page, /普通車/)
  await check(page, '普通車の保持と交通の危険を比較')
  await fit(page)
})
test('保持と交通の危険の上限を区別。根拠表と違反区分をリンクし、車種を試しても原入力を保存', async ({
  page,
}) => {
  await ask(page, queries[0], 390)
  await check(page, '普通車の保持と交通の危険を比較')
  const board = page.locator('.pf-board')
  await expect(board.locator('.pf-figures strong')).toHaveText(['18,000円', '3点', '適用なし', '6点'])
  await expect(board.locator('dd')).toHaveText([/6か月以下.*10万円以下/, /1年以下.*30万円以下/])
  const links = board.locator('.pf-figures a')
  expect(await links.evaluateAll((items) => items.map((a) => a.getAttribute('href')))).toEqual([
    '#laws/traffic/f6-2/car',
    '#laws/traffic/p1-9-5',
    '#laws/traffic/p1-8-3',
  ])
  await expect(source(page)).toHaveText('道路交通法第117条の4第1項')
  await board.locator('summary').press('Enter')
  const group = board.getByRole('group', { name: '比較する車種' })
  await expect(group.getByRole('button')).toHaveCount(6)
  for (const [vehicle, fee] of [
    ['大型車', '25,000円'],
    ['二輪車', '15,000円'],
    ['小型特殊車', '12,000円'],
    ['一般原付', '12,000円'],
    ['自転車', '12,000円'],
  ]) {
    await group.getByRole('button', { name: vehicle, exact: true }).press('Enter')
    await expect(board.locator('.pf-readout a')).toHaveText(fee)
    await fit(page)
  }
  await expect(board.locator('.pf-readout')).toContainText('運転免許の点数は付きません')
  await expect(board.locator('.pf-readout a')).toHaveAttribute('href', '#laws/traffic/f6-2/bike')
  await expect(board.locator('.pf-figures strong')).toHaveText(['18,000円', '3点', '適用なし', '6点'])
  await checkA11y(page)
  const r = await saved(page)
  expect(r.facts).toEqual({ mobileCar: 'car', mobileUse: 'plain', mobileKind: 'compare' })
  expect(r.decision.values).toEqual({
    holdingYen: 18000,
    holdingPoints: 3,
    holdingMax: 100000,
    holdingMonths: 6,
    dangerPoints: 6,
    dangerMax: 300000,
    dangerMonths: 12,
  })
  expect(r.schedule.rows[0].fine.link).toBe('#laws/traffic/f6-2/car')
  expect(r.schedule.rows[1].fine).toBeUndefined()
  await page.goto('./' + r.schedule.rows[0].fine.link)
  await expect(page.locator('.tg-answer')).toContainText('18,000円')
  await fit(page)
})
test('違反名を聞き返し短い日本語で区分と車種を回答。手持ちの反則金を罰金と混同しない', async ({ page }) => {
  await ask(page, queries[1], 320)
  await reply(page, '通常の1件')
  await expect(page.locator('.ask-options .rc-mark')).toHaveCount(5)
  await fit(page)
  await checkA11y(page)
  await reply(page, '保持')
  await reply(page, '普通車')
  await check(page, '保持は反則金18,000円・基礎3点')
  await expect(page.locator('.pf-board')).toContainText('罰金 10万円以下')
  await expect(source(page)).toHaveText('道路交通法第118条第1項')
  await fit(page)
})
test('交通の危険は適用なし。0円や保持の金額を出さず、点数を独立して確認する', async ({ page }) => {
  await ask(page, queries[2], 320)
  await check(page, '交通の危険は反則金の適用なし・基礎6点')
  await expect(page.locator('.pf-section')).toHaveCount(1)
  await expect(page.locator('.pf-figures a')).toHaveCount(1)
  await expect(page.locator('.pf-figures')).not.toContainText('0円')
  await expect(page.locator('.pf-trial')).toHaveCount(0)
  await fit(page)
  await checkA11y(page)
  const r = await saved(page)
  expect(r.decision.values).toEqual({ dangerPoints: 6, dangerMax: 300000, dangerMonths: 12 })
  expect(r.schedule.rows[0].fine).toBeUndefined()
  expect(r.schedule.rows[0].basePoints.code).toBe('p1-8-3')
})
test('自転車は保持に反則金だけがある。免許点数の行を記録しない', async ({ page }) => {
  await ask(page, queries[3], 320)
  await check(page, '保持は反則金12,000円・免許点数なし')
  const board = page.locator('.pf-board')
  await expect(board).toContainText('16歳以上')
  await expect(board.locator('.pf-figures strong')).toHaveText(['12,000円', '対象外'])
  await board.locator('summary').click()
  await board.getByRole('button', { name: '大型車', exact: true }).click()
  await expect(board.locator('.pf-readout a')).toHaveText('25,000円')
  await board.locator('summary').click()
  await board.locator('summary').click()
  await expect(board.locator('.pf-readout a')).toHaveText('12,000円')
  await fit(page)
  const r = await saved(page)
  expect(r.schedule.rows[0].fine.yen).toBe(12000)
  expect(r.schedule.rows[0].basePoints).toBeUndefined()
  expect(r.decision.values.holdingPoints).toBeUndefined()
})
test('固定画面の注視だけのときは車種を聞かず、保持の表を表示しない', async ({ page }) => {
  await ask(page, queries[1])
  await choose(page, '通常の1件として表を見る')
  await choose(page, /固定した画面/)
  await expect(page.getByRole('heading', { name: '個別の確認が必要です' })).toBeVisible()
  await expect(page.locator('.ask-result')).toContainText('「保持」の反則金を当てられません')
  await expect(page.locator('.pf-board')).toHaveCount(0)
  const r = await saved(page)
  expect(r.facts).toEqual({ mobileUse: 'plain', mobileKind: 'fixed' })
  expect(r.decision.status).toBe('review')
  expect(r.schedule).toBeUndefined()
})
test('区分の比較は広い画面では金額が揃い、幅320pxでも根拠と法定刑を切らない', async ({ page }) => {
  await ask(page, queries[0], 1240)
  await check(page, '普通車の保持と交通の危険を比較')
  const figures = page.locator('.pf-figures')
  await expect(figures).toHaveCount(2)
  await page.evaluate(() => document.fonts.ready)
  const aligned = async () => figures.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top))
  const [first, second] = await aligned()
  expect(Math.abs(first - second)).toBeLessThan(2)
  for (const width of [1400, 1140, 980, 768, 620, 415, 375, 320]) {
    await page.setViewportSize({ width, height: 844 })
    await fit(page)
    expect(
      await page
        .locator('.pf-board')
        .evaluate((e) =>
          [...e.querySelectorAll('strong, dd, a, h3')].every((p) => p.scrollWidth <= p.clientWidth + 1),
        ),
    ).toBe(true)
  }
  const [a, b] = await aligned()
  expect(b).toBeGreaterThan(a)
})
test('年収・普通車のスマホ・自転車の信号無視を順に判定し、車種が互いを上書きしない', async ({ page }) => {
  test.setTimeout(90000)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./#ask')
  const r = await walkCompound(page, mobileJourneys.find((j) => j.id === 'mobile-trio')!)
  expect(r.turns).toHaveLength(3)
  await fit(page)
})
