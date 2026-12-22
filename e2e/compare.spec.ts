import { batches } from './batches.ts'
import { expect, test } from '@playwright/test'
import { checkA11y } from './support.ts'
import { readFileSync } from 'node:fs'
import { decide, rules } from '../src/registry.ts'
import { examples } from '../src/examples/index.ts'
import { replay } from '../src/receipt.ts'
import { engineId } from '../scripts/engine-id.ts'

test('比較表の左右を入れ替えても事実と出典が対応し、編集した入力が公開事例に戻らない', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./#pair/break-eight/break-overtime')
  const table = page.getByRole('table', { name: '変わった入力、判定、差のある出力' })
  const swap = page.getByRole('button', { name: /入れ替え（固定した条件と現在の条件）/ })
  const link = table.getByRole('link', { name: '固定した条件の事例を開く' })
  const row = table.getByRole('row').filter({ hasText: '実労働時間' })
  const headline = page.locator('.headline h3')
  await expect(row.locator('td span')).toHaveText(['480分', '481分'])
  await expect(row.locator('td small')).toHaveText(['8時間', '8時間1分'])
  await expect(link).toHaveAttribute('href', '#case/break-eight')
  await swap.click()
  await expect(headline).toHaveText('最低時間を満たしています')
  await expect(row.locator('td span')).toHaveText(['481分', '480分'])
  await expect(link).toHaveAttribute('href', '#case/break-overtime')
  async function log() {
    const result = page.waitForEvent('download')
    await page.getByRole('button', { name: 'JSON をダウンロード', exact: true }).click()
    const raw = JSON.parse(readFileSync(await (await result).path(), 'utf8'))
    expect(await replay(raw, engineId)).toBe('match')
    return raw.record
  }
  expect((await log()).example.id).toBe('break-eight')
  await page.locator('#fact-work').fill('509')
  await page.getByRole('button', { name: '比較表を見る' }).click()
  await expect(page.locator('#comparison')).toBeFocused()
  await swap.click()
  await expect(link).toHaveCount(0)
  await expect(row.locator('td span')).toHaveText(['509分', '481分'])
  expect((await log()).example.id).toBe('break-overtime')
  await swap.click()
  const edited = await log()
  expect(edited.example).toBeUndefined()
  expect(edited.facts.work).toBe(509)
  expect(page.url().includes('509')).toBe(false)
  await page.getByRole('button', { name: '比較を解除' }).click()
  await expect(table).toHaveCount(0)
  await expect(page.locator('.judgement')).toBeFocused()
  await expect(page.locator('#fact-work')).toHaveValue('509')
})
test('320px幅で時給、期間、異常、未入力、保留を比較できる', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  for (const [pair, expected] of [
    ['wage-tokyo-before/wage-tokyo', '1,280円'],
    ['building-short/building-year', '12か月'],
    ['break-eight/break-overtime', '481分'],
  ]) {
    await page.goto('./#pair/' + pair)
    await expect(page.locator('.facts-table')).toContainText(expected)
    if (pair.startsWith('building-')) {
      await expect(page.locator('.facts-table')).toContainText('いいえ')
      await expect(page.locator('.facts-table tbody svg')).toHaveCount(0)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    expect(
      await page.locator('.facts-table').evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
    ).toBeTruthy()
  }
  const table = page.locator('.facts-table')
  await page.locator('#fact-work').fill('invalid')
  await expect(table).toContainText('文字列 "invalid"')
  await expect(table).toContainText('入力を確認してください')
  await page.locator('#fact-work').fill('')
  await expect(table).toContainText('未入力')
  await expect(table).toContainText('判定に必要な情報が足りません')
  await page.locator('#fact-applicability').selectOption('review')
  await expect(table).toContainText('個別の確認が必要です')
  await expect(table).toContainText('出力なし')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await checkA11y(page)
})

// Keep the 320px swap checks in small, individually replayable groups.
for (const { rows: group, range } of batches(rules, 45)) {
  test(
    '全ルールで通常の入力と入力不足を左右に並べ、入れ替え後も両方の見出しと事例リンクを照合' + range,
    async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 820 })
      for (const { id } of group) {
        const a = examples.find((e) => e.rule === id && ['met', 'unmet', 'calculated'].includes(e.status))!
        const b = examples.find((e) => e.rule === id && e.status === 'missing')!
        await page.goto('./#pair/' + a.id + '/' + b.id)
        const before = decide(id, a.facts)
        const after = decide(id, b.facts)
        const cells = page.locator('.facts-table .conclusions td')
        const source = page.locator('.comparison-caption a')
        await expect(source, id).toHaveAttribute('href', '#case/' + a.id)
        await expect(cells, id).toHaveText([before.headline, after.headline])
        expect(await page.evaluate(() => document.documentElement.scrollWidth), id).toBe(320)
        await page.getByRole('button', { name: /入れ替え（固定した条件/ }).click()
        await expect(source, id).toHaveAttribute('href', '#case/' + b.id)
        await expect(cells, id).toHaveText([after.headline, before.headline])
        expect(await page.evaluate(() => document.documentElement.scrollWidth), id).toBe(320)
      }
    },
  )
}
