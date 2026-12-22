import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { parseDocument, type Snapshot } from './source-format.ts'
import { find, render } from './law-text.ts'

export const selectedDates = ['2026-03-31', '2026-04-01'] as const
export const periods = {
  civil: { '768': ['2'] },
  employeePension: { '78_2': ['1'] },
  employeeRules: { '78_3': ['1', '2', '3'], '78_17': ['1', '2', '3'] },
} as const
type Act = keyof typeof periods
type Page = { revision: string; effectiveFrom: string; asOf: string; sha256: string }
type History = { before: Page & { text: string }; after: Page }
export type Transitions = Record<string, History>
const digest = (s: string) => createHash('sha256').update(s).digest('hex')
export function collectDates(key: Act, ledger: Snapshot, inputs: unknown[]) {
  const current = ledger.laws[key]
  assert.equal(inputs.length, 2)
  const dated = inputs.map((raw, i) => {
    const { law_info: info, revision_info: rev, law_full_text: tree } = parseDocument(raw)
    const asOf = selectedDates[i]
    assert.equal(info.law_id, current.id)
    assert.equal(info.law_num, current.number)
    assert.equal(rev.law_title, current.title)
    assert.equal(rev.repeal_status, 'None')
    assert.ok(rev.amendment_enforcement_date <= asOf)
    assert.ok(
      rev.law_revision_id.startsWith(
        current.id + '_' + rev.amendment_enforcement_date.replaceAll('-', '') + '_',
      ),
    )
    const main = [...find(tree, 'MainProvision')]
    assert.equal(main.length, 1)
    const values: Record<string, Page & { text: string }> = {}
    for (const [article, paras] of Object.entries(periods[key])) {
      const acts = [...find(main[0], 'Article')].filter((a) => a.attr.Num === article)
      assert.equal(acts.length, 1)
      assert.ok(acts[0].attr.Delete !== 'true' && acts[0].attr.Hide !== 'true')
      for (const p of paras) {
        const items = [...find(acts[0], 'Paragraph')].filter((a) => a.attr.Num === p)
        assert.equal(items.length, 1)
        const text = render(items[0])
        const sha256 = digest(text)
        assert.ok(text.length)
        if (i === 1) assert.equal(text, current.articles[article].paragraphs[p].text)
        values[[key, article, p].join('.')] = {
          asOf,
          revision: rev.law_revision_id,
          effectiveFrom: rev.amendment_enforcement_date,
          text,
          sha256,
        }
      }
    }
    return values
  })
  const result: Transitions = {}
  for (const [name, before] of Object.entries(dated[0])) {
    const { text, ...after } = dated[1][name]
    assert.equal(before.text.replaceAll('二年', '五年'), text)
    result[name] = { before, after }
  }
  return result
}
export function verifyDates(ledger: Snapshot, history: Transitions) {
  const expected = Object.entries(periods).flatMap(([k, rows]) =>
    Object.entries(rows).flatMap(([num, paras]) => paras.map((p: string) => [k, num, p].join('.'))),
  )
  assert.deepEqual(Object.keys(history), expected)
  for (const [key, { before, after }] of Object.entries(history)) {
    const [name, num, p] = key.split('.')
    const law = ledger.laws[name]
    const current = law.articles[num].paragraphs[p]
    assert.equal(before.asOf, selectedDates[0])
    assert.equal(after.asOf, selectedDates[1])
    assert.ok(before.effectiveFrom <= before.asOf)
    assert.equal(after.effectiveFrom, after.asOf)
    for (const item of [before, after]) {
      const parts = item.revision.split('_')
      assert.equal(parts.length, 3)
      assert.equal(parts[0], law.id)
      assert.equal(parts[1], item.effectiveFrom.replaceAll('-', ''))
      assert.match(parts[2], /^\d[A-Z0-9]{14}$/)
    }
    assert.notEqual(before.text, current.text)
    assert.equal(digest(before.text), before.sha256)
    assert.equal(before.text.replaceAll('二年', '五年'), current.text)
    assert.equal(digest(current.text), after.sha256)
    assert.equal(current.sha256, after.sha256)
  }
  return expected.length
}
