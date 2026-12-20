import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { rules } from '../src/registry.ts'
import mutations from '../checks/mutations.json' with { type: 'json' }
import manifest from '../proofs/manifest.json' with { type: 'json' }
import references from '../data/references.lock.json' with { type: 'json' }

// Each rule exercises three full result routes. Bound the work per browser
// context as new rules are added, keeping all links and assertions.
const batchSize = 12
for (let first = 0; first < rules.length; first += batchSize) {
  const group = rules.slice(first, first + batchSize)
  test(
    '対応表の' +
      (first + 1) +
      '〜' +
      (first + group.length) +
      '件で組合せ・誤り検出・証明へのリンクが正しい絞り込みを開く',
    async ({ page }) => {
      test.setTimeout(120000)
      await page.setViewportSize({ width: 390, height: 812 })
      const body = readFileSync('docs/coverage.md', 'utf8')
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      for (const { id } of group) {
        for (const mode of ['rule', 'mutations', 'proofs']) {
          const path = '#results/' + mode + '/' + id
          expect(body).toContain('](https://muratataturo.github.io/japan-law-as-code/' + path + ')')
          await page.goto('./' + path)
          if (mode === 'rule') {
            await expect(page.locator('#check-' + id + '[open] summary')).toBeVisible()
          } else {
            await expect(page.locator('#' + mode + '-rule')).toHaveValue(id)
            if (mode === 'proofs')
              await expect(page.locator('.proof-row')).toHaveCount(
                manifest.filter(([, ids]) => ids.includes(id)).length,
              )
            else {
              const witnesses = mutations.flatMap((m) => m.differences.filter((d) => d.rule === id))
              await expect(page.locator('.mutation-row .witness')).toHaveCount(witnesses.length)
              await expect(page.locator('.mutation-row[open] .witness a').first()).toHaveAttribute(
                'href',
                '#case/' + witnesses[0].id,
              )
            }
          }
          expect(await page.evaluate(() => document.body.scrollWidth), path).toBe(390)
        }
      }
      expect(errors).toEqual([])
    },
  )
}

test('必要な検査と資料だけを開き、閉じて戻っても資料検索を保つ', async ({ page }) => {
  await page.goto('./#results')
  const rows = page.locator('.test-row')
  await expect(rows).toHaveCount(rules.length)
  const bodies = rows.locator('.row-content')
  await expect(bodies).toHaveCount(0)
  const first = page.locator('#check-sick summary'),
    second = page.locator('#check-pensionfee summary')
  await first.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#check-sick a').filter({ hasText: '検査コード' })).toHaveAttribute(
    'href',
    /\/checks\/medical\.ts$/,
  )
  await second.click()
  await expect(bodies).toHaveCount(2)
  await first.click()
  await expect(bodies).toHaveCount(1)
  await expect(page.locator('#check-pensionfee a').filter({ hasText: '検査コード' })).toHaveAttribute(
    'href',
    /\/checks\/scenarios\.ts$/,
  )
  const panel = page.locator('.bibliography')
  await expect(panel.locator('.reference-row')).toHaveCount(0)
  const disclosure = panel.locator(':scope > summary')
  await disclosure.click()
  await panel.locator('input').fill('高知県')
  await panel.locator('.reference-row summary').click()
  await disclosure.click()
  await disclosure.click()
  await expect(panel.locator('input')).toHaveValue('高知県')
  await expect(panel.locator('.reference-row[open]')).toHaveCount(1)
  const url = 'https://www.kyoukaikenpo.or.jp/benefit/injury_and_sickness_allowance/index.html'
  const digest = references.documents.find((doc) => doc.url === url)?.deliverySha256
  expect(digest).toMatch(/^[a-f0-9]{64}$/)
  await panel.locator('input').fill(url)
  await panel.locator('.reference-row summary').click()
  const row = panel.locator('.reference-row[open]')
  await expect(row).toContainText('配信ID・時刻を除く照合用 SHA-256')
  await expect(row).toContainText(digest!)
  await expect(row.locator('a').first()).toHaveAttribute('href', url)
})
