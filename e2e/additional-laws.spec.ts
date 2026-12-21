import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { checkA11y } from './support.ts'
import manifest from '../data/articles.lock.json' with { type: 'json' }

const fit = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)

test('正式名の中の条番号を区別し、指定した府令だけを保存する', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 })
  const order = manifest.entries.find((v) => v.key === 'marketTerms')!
  await page.goto('./#ask')
  const box = page.locator('#consult-input')
  await box.fill(order.title + '第１条')
  await box.press('Enter')
  const card = page.locator('.law-excerpt')
  await expect(card).toHaveCount(1)
  await expect(page.locator('.law-excerpt-box header strong')).toHaveText(order.title)
  await expect(card.getByRole('link', { name: /e-Gov/ })).toHaveAttribute('href', new RegExp(order.id))
  await expect(page.locator('.article-foot')).toContainText('個別の適用')
  const save = page.waitForEvent('download')
  await card.getByRole('button', { name: '参照記録' }).click()
  const raw = readFileSync(await (await save).path(), 'utf8')
  expect(raw).toContain(order.revision)
  expect(raw).not.toContain('323AC0000000025_')
  await fit(page)
  await checkA11y(page)
})

test('法令索引に原文参照専用の法令を示し、最初の条と本則検索を開ける', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 })
  await page.goto('./#laws')
  const search = page.getByRole('searchbox', { name: /法令名・略称/ })
  await page.getByRole('combobox', { name: '法令の対象' }).selectOption('all')
  await search.fill('335AC0000000145')
  const row = page.locator('.law-row')
  await expect(row).toContainText('個別判定なし')
  await fit(page)
  await row.getByRole('link', { name: /本則.*項を読む/ }).click()
  await expect(page.locator('.law-excerpt')).toContainText('第一条')
  await fit(page)
  await page.goto('./#laws/text')
  await page.locator('.text-seek select').selectOption('importantInfo')
  await fit(page)
  await checkA11y(page)
})

test('道路法と道交法、子の監護費用の省令と民法を混ぜずに読み、複数の法令の共通略称は聞き返す', async ({
  page,
}) => {
  test.setTimeout(70000)
  await page.setViewportSize({ width: 320, height: 754 })
  await page.goto('./#ask')
  const send = async (q: string) => {
    const input = page.locator('#consult-input')
    await input.fill(q)
    await input.press('Enter')
  }
  const cards = page.locator('.law-excerpt-box')
  for (const [q, keys] of [
    ['道路法第32条と道交法第77条', ['roadlaw', 'traffic']],
    ['法定養育費省令第2条と民法第766条の3', ['childSupport', 'civil']],
    ['家事事件手続法244条と個情法第27条', ['familyProcedure', 'privacy']],
    ['著作権法30条と特許法第48条の3', ['copyright', 'patent']],
  ] as const) {
    await send(q)
    await expect(cards).toHaveCount(keys.length)
    for (const [pos, key] of keys.entries()) {
      const v = manifest.entries.find((x) => x.key === key)!
      await expect(cards.nth(pos).locator('header strong')).toHaveText(v.title)
      await expect(cards.nth(pos).locator('.law-excerpt-status')).toContainText('本文照合済み')
      await expect(cards.nth(pos).getByRole('link', { name: /e-Gov/ })).toHaveAttribute(
        'href',
        new RegExp(v.id),
      )
    }
    await fit(page)
    await page.getByRole('button', { name: '新しい相談', exact: true }).click()
  }
  await send('情報公開法第1条')
  const pick = page.locator('.law-pick select')
  await expect(pick.locator('option')).toHaveCount(3)
  await expect(cards).toHaveCount(0)
  await fit(page)
  const choice = manifest.entries.find((v) => v.key === 'disclosureAct')!
  await pick.selectOption(choice.id)
  await expect(cards.locator('header strong')).toHaveText(choice.title)
  await expect(cards.locator('.law-excerpt-status')).toContainText('本文照合済み')
  await fit(page)
  await checkA11y(page)
})
