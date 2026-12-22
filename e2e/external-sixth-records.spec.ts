import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import type { Attempt6 } from '../checks/external/sixth-report.ts'
const data: Attempt6[] = readFileSync('checks/external/sixth-observed.jsonl', 'utf8')
  .trimEnd()
  .split('\n')
  .map((s) => JSON.parse(s))
const sources = new Map(data.flatMap((r) => (r.tag === 'paired' ? [] : [[r.id, r.source] as const])))

test('347件の初回記録をすべて展開し、順番・原典・指紋・採点欄・表示幅を照合する', async ({ page }) => {
  test.setTimeout(160000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  const observed: string[] = []
  for (const group of ['consult', 'road', 'two', 'mixed']) {
    const rows = data.filter((r) =>
      r.tag === 'paired' ? r.section === group : (r.source.road ? 'road' : 'consult') === group,
    )
    await page.setViewportSize({ width: group === 'consult' || group === 'two' ? 320 : 390, height: 832 })
    await page.goto('./#results/unknown/sixth/' + group)
    for (let j = 0; j < rows.length; j += 8) {
      const expected = rows.slice(j, j + 8)
      await expect(page.locator('.s6-record').first()).toHaveAttribute('data-case', expected[0].id)
      await page
        .locator('.s6-row h3 button')
        .evaluateAll((nodes) => nodes.forEach((el) => (el as HTMLButtonElement).click()))
      await expect(page.locator('.s6-body')).toHaveCount(expected.length)
      const actual = await page.locator('.s6-record').evaluateAll((list) =>
        list.map((box) => {
          const lookup = (s: string) => [...box.querySelectorAll(s)]
          for (const el of lookup('details')) (el as HTMLDetailsElement).open = true
          return {
            id: box.getAttribute('data-case'),
            title: box.querySelector('h3 strong')?.textContent,
            links: lookup('.s6-source a').map((a) => a.getAttribute('href')),
            fingerprints: lookup('.s6-source code').map((el) => el.textContent?.replace('SHA-256　', '')),
            fields: lookup('.s6-piece tbody').map((el) => el.children.length - 2),
            tooWide: lookup('.s6-row,.s6-body,.s6-table,.s6-stack,.s6-source')
              .filter((el) => el.scrollWidth > el.clientWidth + 2)
              .map((el) => el.className),
          }
        }),
      )
      expect(actual).toEqual(
        expected.map((x) => {
          const parts = x.tag === 'paired' ? x.parts : [x]
          return {
            id: x.id,
            title: x.title,
            links: parts.map((p) => sources.get(p.id)!.url),
            fingerprints: parts.map((p) => sources.get(p.id)!.sha256),
            fields: parts.map((p) =>
              Object.values(p.facts ?? {}).reduce((n, o) => n + Object.keys(o).length, 0),
            ),
            tooWide: [],
          }
        }),
      )
      observed.push(...actual.map((x) => x.id!))
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      ).toBeLessThanOrEqual(0)
      if (j + 8 < rows.length) await page.locator('.s6-pages').getByRole('button', { name: '次へ' }).click()
    }
  }
  expect(observed).toEqual(data.map((x) => x.id))
  expect(errors).toEqual([])
})
