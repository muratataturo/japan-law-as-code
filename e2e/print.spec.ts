import { batches, sameRulePairs } from './batches.ts'
import { test, expect } from '@playwright/test'
import { metricValue } from '../web/measurements.ts'
import { statusNames } from '../src/engine.ts'
import { getRule } from '../src/registry.ts'
import { issue } from '../src/receipt.ts'
import { examples } from '../src/examples/index.ts'
import { engineId } from '../scripts/engine-id.ts'

// Keep each print run short even on WebKit with tracing enabled. Wait for
// the expected case via its hash and read the whole sheet in one round trip.
function pagesFor(e: (typeof examples)[number]) {
  return (e.rule === 'taitofee' || (e.rule === 'licfine' && e.facts.licenceIssue === 'compare')) &&
    e.status === 'calculated'
    ? 2
    : 1
}
for (const { rows: group, range } of batches(examples, 140)) {
  test('印刷用の全事例で入力、判定手順、引用と照合用ハッシュを確認する' + range, async ({ page }) => {
    test.setTimeout(180_000)
    await page.setViewportSize({ width: 676, height: 1010 })
    await page.emulateMedia({ media: 'print' })
    const sheet = page.locator('.print-sheet')
    for (const e of group) {
      await page.goto('./#case/' + e.id)
      const { record, sha256 } = await issue(e.rule, e.facts, engineId, e.id)
      const row = await sheet.filter({ has: page.locator('code', { hasText: sha256 }) }).evaluate(
        (el) => ({
          hashes: [...el.querySelectorAll('code')].map((node) => node.textContent),
          folios: [...el.querySelectorAll(':scope > .sheet-page')].map((page) => ({
            id: page.querySelector('.sheet-folio')?.textContent,
            height: Math.ceil(page.getBoundingClientRect().height),
            width: page.scrollWidth,
            digestCount: page.querySelectorAll('code').length,
          })),
          amounts: [...el.querySelectorAll<HTMLElement>('[data-amount]')].map(
            (item) => [item.dataset.amount, item.textContent] as const,
          ),
          facts: [...el.querySelectorAll('tbody tr')].map((tr) => [
            tr.querySelector('th')?.textContent,
            tr.querySelector('td')?.textContent,
          ]),
          status: el.querySelector('.sheet-title span')?.textContent,
          headline: el.querySelector('.sheet-outcome strong')?.textContent,
          example: el.querySelector('.sheet-case')?.textContent,
          steps: [...el.querySelectorAll('li')].map((x) => x.textContent),
          links: [...el.querySelectorAll('p a')].map((x) => x.getAttribute('href')),
          text: (el as HTMLElement).innerText,
          overflow: document.documentElement.scrollWidth > innerWidth,
        }),
        undefined,
        { timeout: 8000 },
      )
      expect(row.hashes, e.id).toEqual([sha256])
      expect(row.overflow, e.id).toBe(false)
      if (pagesFor(e) === 2) {
        expect(row.folios, e.id).toHaveLength(2)
        for (const [index, x] of row.folios.entries()) {
          expect(x.height, e.id).toBeLessThanOrEqual(1007)
          expect(x.width, e.id).toBeLessThanOrEqual(676)
          expect(x.id, e.id).toContain(sha256.slice(0, 12))
          expect(x.id, e.id).toContain(index + 1 + ' / 2')
          expect(x.digestCount, e.id).toBe(index)
        }
        const want = Object.entries(record.decision.values).map(([k, v]) => [k, metricValue(e.rule, k, v)])
        expect([...row.amounts].sort(), e.id).toEqual(want.sort())
      } else expect(row.folios, e.id).toEqual([])
      expect(row.status, e.id).toBe(statusNames[record.decision.status])
      const fields = Object.entries(getRule(e.rule)!.fields)
      expect(
        row.facts.map(([label]) => label),
        e.id,
      ).toEqual(fields.map(([, field]) => field.label))
      for (const [i, [k, field]] of fields.entries()) {
        const v = e.facts[k]
        const shown = row.facts[i][1]!
        if (v === undefined || v === '') expect(shown, e.id).toBe('未入力')
        else if (field.type === 'choice') expect(shown, e.id).toBe(field.choices[v] ?? String(v))
        else expect(shown.replaceAll(',', ''), e.id).toContain(String(v).replaceAll(',', ''))
      }
      expect(row.headline, e.id).toBe(record.decision.headline)
      expect(row.example, e.id).toContain(e.id)
      expect(row.steps, e.id).toEqual(
        record.decision.steps.map(
          (s) =>
            s.label +
            '　' +
            s.detail +
            ' ' +
            s.refs.map((k) => '[' + (record.decision.refs.indexOf(k) + 1) + ']').join(' '),
        ),
      )
      for (const c of record.citations) {
        expect(row.text, e.id).toContain(c.label)
        expect(row.links, e.id).toContain(c.url)
      }
      if (e.source) expect(row.links, e.id).toContain(e.source.url)
    }
    await expect(page.locator('button:visible')).toHaveCount(0)
  })
}

test('比較を印刷すると現在と固定のログを分け、編集した値に元の出典を付けない', async ({ page }) => {
  await page.goto('./#pair/break-eight/break-overtime')
  const sheets = page.locator('.print-sheet')
  const codes = sheets.locator('code')
  const pair = await Promise.all(
    ['break-overtime', 'break-eight'].map(async (id) => {
      const e = examples.find((x) => x.id === id)!
      return (await issue(e.rule, e.facts, engineId, id)).sha256
    }),
  )
  await expect(codes).toHaveText(pair)
  await expect(sheets.first()).toBeHidden()
  await page.getByRole('button', { name: /入れ替え（固定/ }).click()
  await page.emulateMedia({ media: 'print' })
  await expect(codes).toHaveText(pair.reverse())
  await expect(sheets.first()).toBeVisible()
  await expect(sheets.locator('.sheet-title b')).toHaveText(['現在の条件', '固定した条件'])
  await expect(sheets.locator('.sheet-change')).toHaveText(['480分（8時間）', '481分（8時間1分）'])
  await expect(page.locator('.compare')).toBeHidden()
  await page.emulateMedia({ media: 'screen' })
  await page.goto('./#case/income-nta')
  await expect(sheets.locator('.sheet-source')).toHaveCount(1)
  const field = page.locator('.input-card .numeric input').first()
  await field.fill('7100000')
  await expect(page.getByRole('button', { name: '判定を印刷' })).toBeEnabled()
  await page.emulateMedia({ media: 'print' })
  await expect(sheets.locator('.sheet-case')).toHaveText('独自の入力')
  await expect(sheets.locator('.sheet-source')).toHaveCount(0)
  await expect(sheets.locator('table')).toContainText('7,100,000円')
})

for (const { rows: group, range } of batches(sameRulePairs(examples), 500)) {
  test('同じルールの全組で、両側のログとA4印刷の寸法を検査する' + range, async ({ page }) => {
    test.setTimeout(180_000)
    // A4 at 96 CSS pixels per inch, slightly inside 15 mm margins on all sides.
    await page.setViewportSize({ width: 678, height: 1007 })
    await page.emulateMedia({ media: 'print' })
    const sheets = page.locator('.print-sheet')
    const hashes = new Map(
      await Promise.all(
        [...new Set(group.flat())].map(
          async (e) => [e.id, (await issue(e.rule, e.facts, engineId, e.id)).sha256] as const,
        ),
      ),
    )
    await page.goto('./#case/' + group[0][0].id)
    await sheets.waitFor()
    await page.evaluate(() => document.fonts.ready)
    for (const [fixed, current] of group) {
      const route = './#pair/' + fixed.id + '/' + current.id
      await page.goto(route)
      await expect(sheets.locator('code'), route).toHaveText([hashes.get(current.id)!, hashes.get(fixed.id)!])
      // Use a numbered second sheet for annual NHI or three licence offences.
      // Bound each physical page independently, with no dropped
      // children and a mandatory break before the second page.
      const size = await sheets.evaluateAll((els) => {
        const counts: number[] = [],
          pages: Element[] = []
        let complete = true
        for (const el of els) {
          const leaves = Array.from(el.querySelectorAll(':scope>.sheet-page'))
          if (leaves.length) {
            complete &&=
              leaves.length === el.children.length && getComputedStyle(leaves[1]).breakBefore === 'page'
            counts.push(leaves.length)
            pages.push(...leaves)
          } else {
            counts.push(1)
            pages.push(el)
          }
        }
        return {
          counts,
          complete,
          width: Math.max(document.documentElement.scrollWidth, ...pages.map((p) => p.scrollWidth)),
          height: Math.ceil(
            Math.max(...pages.map((p) => Math.max(p.getBoundingClientRect().height, p.scrollHeight))),
          ),
        }
      })
      expect(size.counts, route).toEqual([current, fixed].map(pagesFor))
      expect(size.complete, route).toBe(true)
      expect(size.width, route).toBeLessThanOrEqual(678)
      expect(size.height, route).toBeLessThanOrEqual(1007)
    }
  })
}
