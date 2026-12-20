import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { rules } from '../src/registry.ts'
import mutations from '../checks/mutations.json' with { type: 'json' }
import manifest from '../proofs/manifest.json' with { type: 'json' }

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
