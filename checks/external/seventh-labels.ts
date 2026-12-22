import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { digest } from './sampling.ts'
import { checkTarget6, type Target6 } from './sixth-labels.ts'
import { protocol7 } from '../../scripts/seventh-pages.ts'
import manifest from './seventh.json' with { type: 'json' }
import labels from './seventh-labels/plan.json' with { type: 'json' }

export const selection7 = 'a90ee63592ccb5386b0dd43b4d07aebe96c9e637'
export type Section7 = keyof typeof labels.datasets
export type Corpus7 = 'work' | 'life' | 'road'
export type Group7 = Corpus7 | 'two' | 'mixed'
export const sections7 = Object.keys(labels.datasets) as Section7[]
export const groups7: Group7[] = ['work', 'life', 'road', 'two', 'mixed']
export type Target7 = Target6 & { area: string }
type Source7 = Pick<
  (typeof manifest.records)[number],
  'url' | 'listing' | 'owner' | 'position' | 'sha256' | 'page'
>
export type Original7 = Target7 & { section: Section7; group: Corpus7; source: Source7 }
export type Pair7 = {
  id: string
  section: 'two' | 'mixed'
  group: 'two' | 'mixed'
  tag: 'paired'
  title: string
  expected: string[]
  guides: string[]
  parts: [Target7, Target7]
}
export type Trial7 = Original7 | Pair7

export function checkTarget7(row: Target7, wanted: string) {
  const { area, ...other } = row
  assert(typeof area === 'string' && area.trim() && area.length < 32, wanted)
  checkTarget6(other, wanted)
}
export function labelSummary(rows: Target7[]) {
  const fields = rows.flatMap((r) => Object.values(r.facts ?? {}).flatMap((o) => Object.values(o)))
  return {
    questions: rows.length,
    calculable: rows.filter((r) => r.expected.length).length,
    multiple: rows.filter((r) => r.expected.length > 1).length,
    guided: rows.filter((r) => r.guides.length).length,
    unaddressed: rows.filter((r) => !r.guides.length && !r.expected.length).length,
    gaps: rows.filter((r) => r.gap).length,
    explicit: fields.filter((v) => v !== null).length,
    blank: fields.filter((v) => v === null).length,
  }
}
export function readSeventhLabels(): Original7[] {
  assert.equal(labels.protocol, protocol7)
  assert.equal(labels.selection, selection7)
  assert.deepEqual(
    sections7,
    manifest.groups.map((g) => g.section),
  )
  const gold = sections7.flatMap((section) => {
    const stats = labels.datasets[section]
    const records = manifest.records.filter((r) => r.section === section && r.status === 'selected')
    const raw = records.length ? readFileSync(`checks/external/seventh-labels/${section}.jsonl`, 'utf8') : ''
    assert.equal(digest(raw), stats.sha256, section)
    const lines = raw ? raw.trimEnd().split('\n') : []
    assert.equal(lines.length, records.length, section)
    const rows = lines.map((line, i) => {
      const row: Target7 = JSON.parse(line)
      const { id, url, listing, owner, position, sha256, page, group } = records[i]
      checkTarget7(row, id)
      assert(group === 'work' || group === 'life' || group === 'road')
      const source = { url, listing, owner, position, sha256, ...(page ? { page } : {}) }
      return { ...row, section, group, source } satisfies Original7
    })
    assert.deepEqual(stats, { ...labelSummary(rows), sha256: digest(raw) }, section)
    return rows
  })
  assert.deepEqual(labelSummary(gold), labels.total)
  return gold
}
