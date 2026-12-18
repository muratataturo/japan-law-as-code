import { test, expect } from '@playwright/test'
import { checkA11y } from './support.ts'
import { issue, digest, replay } from '../src/receipt.ts'
import { engineId } from '../scripts/engine-id.ts'
import { readFileSync } from 'node:fs'
import previous from '../checks/archive/damages-7b38469.json' with { type: 'json' }

const key = 'jp-law-lab/history/v1'
test('実際の前版ログと現行版を見比べ、以前の条件だけを取り込む', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('./#logs')
  await page.getByRole('button', { name: '旧版の判定ログで試す' }).click()
  const pane = page.locator('.import-result')
  await expect(pane.locator('.recheck')).toContainText('版が異なります')
  await pane.getByRole('button', { name: '現在の版と比較' }).click()
  const diff = pane.getByRole('region', { name: '版の比較' })
  await expect(diff).toContainText('判定区分と出力値は同じです')
  await expect(diff.locator('.different')).toHaveText([
    '説明・手順　差あり',
    '法令基準日　差あり',
    '引用条文　差あり',
  ])
  await diff.locator('summary').first().click()
  await expect(diff).toContainText('貸付時点の法令')
  await expect(diff.locator('li')).toHaveCount(4)
  await diff.locator('summary').last().click()
  await expect(diff.locator('pre')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toEqual(320)
  await checkA11y(page)
  const download = page.waitForEvent('download')
  await diff.getByRole('button', { name: '現在の判定 JSON' }).click()
  const record = JSON.parse(readFileSync(await (await download).path(), 'utf8'))
  expect(await replay(record, engineId)).toBe('match')
  expect(record.record.example).toBeUndefined()
  await diff.getByRole('button', { name: '現在の版で条件を開く' }).click()
  await expect(page.locator('#fact-principal')).toHaveValue('5000000')
  await expect(page.locator('#fact-rate')).toHaveValue('29.2')
  await expect(page.locator('.headline h3')).toContainText('個別の確認')
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull()
})
test('版の違う保存記録のメモを読み直せる。編集と上書きは行わない', async ({ page }) => {
  await page.goto('./#logs')
  const at = '2026-12-17T12:00:00Z'
  const entries = JSON.stringify([
    {
      at,
      commit: '7b384695116cd0c48fb28dd430886bb82e289cce',
      receipt: previous,
      review: { at, rating: 'unsure', note: '当時の法令を確認したい', refs: ['interest.4.1'] },
    },
  ])
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, entries])
  await page.reload()
  const log = page.locator('.log-detail')
  await log.getByText('以前のレビュー（照合対象外）').click()
  await expect(log.getByText('当時の法令を確認したい')).toBeVisible()
  await log.getByRole('button', { name: '現在の版と比較' }).click()
  await expect(log.locator('.release-flags .different')).toHaveCount(3)
  await expect(log.locator('textarea')).toHaveCount(0)
  await expect(log.getByRole('button', { name: '以前のレビュー付き JSON' })).toBeVisible()
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toEqual(entries)
})
test('手入力で作った旧記載の差と、ハッシュ不整合を分け、選び直すと比較を閉じる', async ({ page }) => {
  const before = await issue('break', { applicability: 'standard', work: 481, rest: 45 }, '0'.repeat(64))
  before.record.decision.values.required = 45
  before.sha256 = await digest(before.record)
  await page.goto('./#logs')
  const open = (data: unknown) =>
    page.locator('input[type=file]').setInputFiles({
      name: 'old.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(data)),
    })
  await open({ receipt: before, review: { note: '旧記載' } })
  await page.getByRole('button', { name: '現在の版と比較' }).click()
  const pane = page.locator('.import-result')
  await expect(pane.locator('.release-values')).toContainText('45 → 60')
  await expect(pane).toContainText('出力値に差があります')
  await open({ ...before, sha256: 'invalid' })
  await expect(pane).toContainText('ハッシュと内容が一致しません')
  await expect(pane.locator('.release-diff,.compare-release')).toHaveCount(0)
  await page.getByRole('button', { name: '照合結果を閉じる' }).click()
  await expect(pane).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'JSON を選ぶ' })).toBeFocused()
})
