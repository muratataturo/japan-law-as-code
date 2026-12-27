import { test, expect, type Page } from '@playwright/test'
import { ask, choose, fit, reply, saved, check } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import { walkCompound } from '../scripts/walk-compound.ts'
import { walkConsult } from '../scripts/walk-consult.ts'
import { spacingJourneys } from '../checks/spacing-consult.ts'
import { spacingExamples } from '../src/examples/spacing.ts'
const region = (p: Page, name: string) => p.getByRole('region', { name, exact: true })
const law = (p: Page) => region(p, '判断の流れと根拠条文').locator('.ref-link:visible').first()
test.beforeEach(({ page }) => page.setDefaultTimeout(14000))

test('高速の車間距離。目安を比べても実際の速さ、路面、タイヤと証跡が変わらない', async ({ page }) => {
  await ask(page, '高速道路で時速80キロ。雨で濡れた路面をすり減ったタイヤで走る。車間距離は？', 320)
  await check(page, '約160mが必要になることがあります')
  const box = region(page, '高速道路の目安の確認')
  await expect(box.locator('.space-n strong')).toHaveText(['約80m', '約160m'])
  await expect(box.locator('[data-origin=true]')).toContainText('雨でぬれた路面')
  await expect(box).toContainText('法定の最低距離ではありません')
  const hundred = box.getByRole('button', { name: '100 km/h' })
  await hundred.press('Enter')
  await expect(hundred).toHaveAttribute('aria-pressed', 'true')
  await expect(box.locator('.space-n strong')).toHaveText(['約100m', '約200m'])
  await expect(box.locator('[data-origin=true]')).toHaveCount(0)
  await expect(box).toContainText('記録は時速80kmのまま')
  await fit(page)
  await checkA11y(page)
  await expect(law(page)).toHaveText('道路交通法第26条第1項')
  const log = await saved(page)
  expect(log.facts).toEqual({ gapSpeed: 80, gapSurface: 'rain', gapTyres: 'worn' })
  expect(log.decision.values).toEqual({ approx: 160, basis: 80 })
  expect(log.decision.refs).toContain('traffic.26.1')
})
test('路面電車の停止理由から聞き返す。左1.5mで徐行、149cmは停止。比較の試行は保存しない', async ({
  page,
}) => {
  await ask(page, '路面電車が停車中です。後ろで止まるか徐行か教えて。', 320)
  const grid = page.locator('.ask-options[data-road-choice=tramStop]')
  await expect(grid.locator('.pass-cue')).toHaveCount(3)
  await fit(page)
  await checkA11y(page)
  await grid.getByRole('button', { name: '乗客の乗り降りのため' }).press('Enter')
  await choose(page, 'ない')
  await choose(page, 'いない')
  await expect(page.locator('.ask-options')).toContainText('1.49m')
  await reply(page, '1m50cm')
  await check(page, '左側を徐行して通過できる場合です')
  const box = region(page, '路面電車の乗降の確認')
  await expect(box.locator('.space-summary')).toContainText('150cm')
  await expect(box.locator('.space-scene > g').first()).toHaveAttribute(
    'transform',
    'translate(300 0) scale(-1 1)',
  )
  await box.getByRole('button', { name: '149cm' }).press('Enter')
  await expect(box.locator('.space-summary')).toContainText('路面電車の後ろで停止')
  await expect(box).toContainText('今回の記録は150cmのままです')
  await checkA11y(page)
  await fit(page)
  await box.getByRole('button', { name: '元に戻す' }).click()
  await expect(box.locator('.space-summary')).toContainText('徐行')
  await box.getByRole('button', { name: '149cm' }).click()
  await expect(law(page)).toHaveText('道路交通法第31条第1項')
  await law(page).press('Enter')
  const dlg = page.getByRole('dialog')
  await expect(dlg).toHaveAccessibleName('道路交通法第31条第1項')
  await expect(dlg).toContainText('安全地帯')
  await page.keyboard.press('Escape')
  await expect(dlg).toBeHidden()
  const log = await saved(page)
  expect(log.facts.tramGap).toBe(150)
  expect(log.decision.values.action).toBe('slow')
})
test('二つの義務を別々に表示。加速は不可でも左寄りの規定が適用されない場合', async ({ page }) => {
  await ask(page, '普通車を運転しています。後続車に追いつかれたらどうすればいいですか？', 320)
  const pair = region(page, '追い付かれた時の二つの義務')
  await expect(pair.locator('.space-twins b')).toHaveText(['未確認', '未確認'])
  await fit(page)
  await pair.getByRole('button', { name: '加速の禁止を確認' }).click()
  await expect(page.locator('.ask-topic')).toHaveText('追い付かれた側の加速の禁止')
  await page.goto('about:blank')
  await page.goto('./#ask')
  const a = spacingJourneys.find((x) => x.id === 'space-gain-lane')!
  const { record } = await walkCompound(page, a)
  expect(record.inputs).toHaveLength(2)
  await expect(pair.locator('.space-twins b')).toHaveText(['加速しない', 'この義務は適用外'])
  await expect(pair.locator('[data-alert=true]')).toHaveCount(1)
  await expect(pair.getByRole('button')).toHaveCount(0)
  await fit(page)
  await checkA11y(page)
})
test('接近の危険があるときは先に避難と通報を案内し、起きた交通事故はさらに優先する', async ({ page }) => {
  await ask(page, '今、後ろの車に車間距離を詰められて怖い。時速80キロの車間は？', 320)
  await expect(page.getByRole('heading', { name: '安全な場所に避難し、車外に出ず110番へ' })).toBeVisible()
  await expect(page.locator('body')).toContainText('この画面から通報はできません')
  await expect(page.locator('.ask-options,.space-board,.space-card')).toHaveCount(0)
  await fit(page)
  await checkA11y(page)
  await ask(page, '今煽り運転をされて交通事故を起こした。', 320)
  await expect(page.getByRole('heading', { name: /けが人の救急は119番/ })).toBeVisible()
  await expect(page.locator('.space-card')).toHaveCount(0)
  await fit(page)
})
test('安全地帯あり、乗降客あり、バスが発進。途中で不要になった回答を使わない', async ({ page }) => {
  await page.goto('./#ask')
  for (const id of ['tramstop-zone', 'tramstop-cm-149', 'busstart-hand-steer', 'passcut-law-front-cross']) {
    const e = spacingExamples.find((x) => x.id === id)!
    const log = await walkConsult(page, e)
    expect(log.reason).toBe('receipt')
    if (id === 'tramstop-zone') await expect(page.locator('.space-threshold')).toHaveCount(0)
    if (id === 'busstart-hand-steer') await expect(law(page)).toHaveText('道路交通法第31条の2第1項')
    if (id === 'passcut-law-front-cross')
      await expect(page.locator('.ask-result .badge')).toContainText('前を横切るのを禁止')
    await fit(page)
    await page.getByRole('button', { name: '新しい相談', exact: true }).click()
  }
  for (const e of spacingExamples.filter((x) => x.id.includes('-old-'))) {
    const z = await walkConsult(page, e)
    expect(z.reason).toBe('inactive')
    await page.getByRole('button', { name: '新しい相談', exact: true }).click()
  }
})
