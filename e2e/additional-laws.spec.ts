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
