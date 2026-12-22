import { batches } from './batches.ts'
import { test, expect } from '@playwright/test'
import { statusNames } from '../src/engine.ts'
import { getRule } from '../src/registry.ts'
import { issue } from '../src/receipt.ts'
import { examples } from '../src/examples/index.ts'
import { engineId } from '../scripts/engine-id.ts'

// Keep each print run short even on WebKit with tracing enabled. Wait for
// the expected case via its hash and read the whole sheet in one round trip.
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

for (const { rows: group, range } of batches([...new Set(examples.map((e) => e.rule))], 20)) {
  test('同じルールの全組で、両側のログとA4印刷の寸法を検査する' + range, async ({ page }) => {
    test.setTimeout(300_000)
    // A4 at 96 CSS pixels per inch, slightly inside 15 mm margins on all sides.
    await page.setViewportSize({ width: 678, height: 1007 })
    await page.emulateMedia({ media: 'print' })
    const sheets = page.locator('.print-sheet')
    const rows = await Promise.all(
      examples
        .filter((e) => group.includes(e.rule))
        .map(async (e) => ({
          id: e.id,
          rule: e.rule,
          hash: (await issue(e.rule, e.facts, engineId, e.id)).sha256,
        })),
    )
    await page.goto('./#case/' + rows[0].id)
    await sheets.waitFor()
    await page.evaluate(() => document.fonts.ready)
    for (const [i, fixed] of rows.entries()) {
      for (const current of rows.slice(i + 1)) {
        if (current.rule !== fixed.rule) continue
        const route = './#pair/' + fixed.id + '/' + current.id
        await page.goto(route)
        await expect(sheets.locator('code'), route).toHaveText([current.hash, fixed.hash])
        const size = await sheets.evaluateAll((els) => ({
          width: document.documentElement.scrollWidth,
          height: Math.ceil(Math.max(...els.map((el) => el.getBoundingClientRect().height))),
        }))
        expect(size.width, route).toBeLessThanOrEqual(678)
        expect(size.height, route).toBeLessThanOrEqual(1007)
      }
    }
  })
}
