import { test, expect, type Page } from '@playwright/test'
import { ask, fit, saved, check, choose, reply } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import { walkCompound } from '../scripts/walk-compound.ts'
import { permitJourneys } from '../checks/permit-consult.ts'
const queries = [
  '普通車で通常の1件、免許証不携帯・免許条件違反・無免許運転の反則金と点数を比較',
  '免許証を持たずに運転したら罰金はいくら？',
  '普通車で通常の1件、無免許運転の反則金と点数は？',
  '一般原付で通常の1件、免許条件違反の反則金と点数は？',
  '年収5000万の税金と普通車の免許証不携帯の反則金と自転車の信号無視の反則金は？',
]
const normal = '国内の運転者の通常の1件'
const source = (page: Page) =>
  page.getByRole('region', { name: '判断の流れと根拠条文' }).locator('.ref-link:visible').first()
test.beforeEach(({ page }) => page.setDefaultTimeout(17000))

test('現物の有無だけで決めず、違反名を聞き返してから3つの違いを表示する', async ({ page }) => {
  await ask(page, queries[1], 320)
  await choose(page, normal)
  await expect(page.getByRole('heading', { name: 'どの区分を確認しますか？' })).toBeVisible()
  await fit(page)
  await checkA11y(page)
  await choose(page, '3つの違いを比較する')
  await choose(page, /普通車/)
  await check(page, '普通車の免許に関する3つの違反を比較')
  const board = page.locator('.lf-board')
  await expect(board.locator('.lf-name h3')).toHaveText(['免許証不携帯', '免許条件違反', '無免許運転'])
  await expect(board.locator('.lf-penalty dd')).toHaveText([
    /2万円以下.*科料/,
    /3か月以下.*5万円以下/,
    /3年以下.*50万円以下/,
  ])
  await expect(board.locator('.lf-data > div:not(.lf-penalty) dd')).toHaveText([
    '3,000円',
    '記載なし',
    '7,000円',
    '2点',
    '適用なし',
    '25点',
  ])
  await expect(source(page)).toHaveText('道路交通法第121条第1項')
  expect(
    await board.locator('.lf-data a').evaluateAll((els) => els.map((el) => el.getAttribute('href'))),
  ).toEqual([
    '#laws/traffic/f20-2/car',
    '#laws/traffic/f17-17/car',
    '#laws/traffic/p1-10-39',
    '#laws/traffic/p1-1-1',
  ])
  await fit(page)
  await checkA11y(page)
})
test('5車種の反則金を試算しても判定ログは最初の普通車と3区分を保持する', async ({ page }) => {
  await ask(page, queries[0], 390)
  await check(page, '普通車の免許に関する3つの違反を比較')
  const board = page.locator('.lf-board')
  await board.locator('summary').press('Enter')
  const group = board.getByRole('group', { name: '比較する車種' })
  await expect(group.getByRole('button')).toHaveCount(5)
  for (const [label, fee] of [
    ['大型車', '9,000円'],
    ['普通車', '7,000円'],
    ['小型特殊車', '5,000円'],
    ['二輪車', '6,000円'],
    ['一般原付', '5,000円'],
  ]) {
    await group.getByRole('button', { name: label, exact: true }).press('Enter')
    await expect(board.locator('.lf-demo dd')).toHaveText(['3,000円', fee, '適用なし'])
    await fit(page)
  }
  await checkA11y(page)
  const a = await saved(page)
  expect(a.facts).toEqual({ licenceCase: 'plain', licenceIssue: 'compare', licenceCar: 'car' })
  expect(a.decision.values).toEqual({
    forgotYen: 3000,
    forgotMax: 20000,
    conditionMax: 50000,
    conditionMonths: 3,
    conditionPoints: 2,
    conditionYen: 7000,
    absentMax: 500000,
    absentPoints: 25,
    absentMonths: 36,
  })
  expect(a.schedule.rows[0].basePoints).toBeUndefined()
  expect(a.schedule.rows[2].fine).toBeUndefined()
  expect(a.schedule.rows[1].fine.link).toBe('#laws/traffic/f17-17/car')
})
test('無免許運転には反則金を作らず、刑と基礎点数を分けて根拠条文を示す', async ({ page }) => {
  await ask(page, queries[2], 390)
  await check(page, '無免許は反則金の適用なし・基礎25点')
  await expect(page.locator('.lf-entry')).toHaveCount(1)
  await expect(page.locator('.lf-data a')).toHaveCount(1)
  await expect(source(page)).toHaveText('道路交通法第117条の2の2第1項')
  const a = await saved(page)
  expect(a.decision.values).toEqual({ absentPoints: 25, absentMax: 500000, absentMonths: 36 })
})
test('免許条件違反では車種を短く回答できる。区分に対応する根拠を確認', async ({ page }) => {
  await ask(page, '免許条件違反の反則金と点数は？')
  await reply(page, '通常')
  await reply(page, '一般原付')
  await check(page, '条件違反は反則金5,000円・基礎2点')
  await expect(source(page)).toHaveText('道路交通法第119条第1項')
  await expect(page.locator('.lf-data a').first()).toHaveAttribute('href', '#laws/traffic/f17-17/moped')
})
test('事故があるときは先に個別確認。車種を聞かず、反則金を決めない', async ({ page }) => {
  await ask(page, '普通車の免許条件違反の反則金はいくらですか？')
  await choose(page, '事故を起こした')
  await expect(page.getByRole('heading', { name: '個別の確認が必要です' })).toBeVisible()
  await expect(page.locator('.lf-board')).toHaveCount(0)
  const a = await saved(page)
  expect(a.facts).toEqual({ licenceCase: 'injury' })
  expect(a.schedule).toBeUndefined()
})
test('3区分で料金の列がそろい、狭い画面でも文字を切らない', async ({ page }) => {
  await ask(page, queries[0], 1240)
  await check(page, '普通車の免許に関する3つの違反を比較')
  const board = page.locator('.lf-board')
  await page.evaluate(() => document.fonts.ready)
  const starts = await board
    .locator('.lf-data')
    .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().left))
  expect(Math.max(...starts) - Math.min(...starts)).toBeLessThan(2)
  for (const width of [1400, 1100, 980, 800, 685, 514, 420, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 844 })
    await fit(page)
    expect(
      await board
        .locator('dd,.lf-name,.lf-data,.lf-entry')
        .evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).length),
    ).toBe(0)
  }
})
test('年収と普通車の不携帯・自転車の信号無視を別の質問として最後まで表示する', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./#ask')
  const r = await walkCompound(page, permitJourneys.find((j) => j.id === 'permit-trio')!)
  expect(r.turns).toHaveLength(3)
  await fit(page)
})
