import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { digest } from './sampling.ts'
import { thirdSections, thirdProtocol, type ThirdSection } from './third.ts'
import { type Reason } from './report.ts'
import type { Facts } from '../../src/engine.ts'
import first from './labels/plan.json' with { type: 'json' }
import manifest from './third.json' with { type: 'json' }
import labels from './third-labels/plan.json' with { type: 'json' }

export const thirdSelection = 'f15318094bee69b578105e126cc0ac419ccf3e56'
export type Target3 = {
  id: string
  title: string
  expected: string[]
  guides: string[]
  facts?: Record<string, Facts>
}
export type Label3 = Target3 & { tag: Reason; note?: string }
export type Group3 = ThirdSection | 'two' | 'mixed'
export type Original3 = Label3 & {
  section: ThirdSection
  source: { url: string; position: number; owner: string; sha256: string }
}
export type Pair3 = Omit<Target3, 'facts'> & {
  section: 'two' | 'mixed'
  tag: 'paired'
  parts: [Target3, Target3]
}
export type Trial3 = Original3 | Pair3
export function checkLabel3(row: Label3, wanted: string) {
  assert.equal(row.id, wanted)
  assert.deepEqual(
    Object.keys(row).sort(),
    [
      'id',
      'title',
      'expected',
      'guides',
      'tag',
      ...('note' in row ? ['note'] : []),
      ...('facts' in row ? ['facts'] : []),
    ].sort(),
  )
  assert.equal(typeof row.title, 'string')
  assert(row.title.trim() && row.title.length <= 53 && !/[<>。?？]/.test(row.title))
  assert(Object.hasOwn(first.definitions, row.tag))
  assert.equal(['in', 'mixed'].includes(row.tag), !!row.expected.length)
  if (row.tag === 'mixed') assert(row.note?.trim())
  for (const ids of [row.expected, row.guides]) {
    assert(Array.isArray(ids))
    assert.equal(new Set(ids).size, ids.length)
    for (const id of ids) assert.match(id, /^[a-z]+(?:-[a-z]+)*$/)
  }
  if ('facts' in row) {
    const facts = Object.entries(row.facts!)
    assert(facts.length)
    for (const [rule, values] of facts) {
      assert(row.expected.includes(rule) && Object.keys(values).length)
      for (const [k, v] of Object.entries(values)) {
        assert.match(k, /^[a-z][a-zA-Z0-9]*$/)
        assert(typeof v === 'string' || Number.isSafeInteger(v))
      }
    }
  }
}
export function readThirdLabels(): Original3[] {
  assert.equal(labels.protocol, thirdProtocol)
  assert.equal(labels.selection, thirdSelection)
  return thirdSections.flatMap((section, i) => {
    const expected = labels.datasets[section]
    const records = manifest.groups[i].records.filter((r) => r.status === 'selected')
    const raw = readFileSync(`checks/external/third-labels/${section}.jsonl`, 'utf8')
    assert.equal(expected.sha256, digest(raw))
    const rows = raw
      .trimEnd()
      .split('\n')
      .map((s, j) => {
        const row: Label3 = JSON.parse(s)
        const { id, url, position, owner, sha256 } = records[j]
        checkLabel3(row, id)
        return { ...row, section, source: { url, position, owner, sha256 } }
      })
    assert.equal(rows.length, records.length)
    assert.deepEqual(expected, {
      questions: rows.length,
      calculable: rows.filter((x) => x.expected.length).length,
      multiple: rows.filter((x) => x.expected.length > 1).length,
      mixed: rows.filter((x) => x.tag === 'mixed').length,
      guided: rows.filter((x) => x.guides.length).length,
      withFacts: rows.filter((x) => x.facts).length,
      sha256: digest(raw),
    })
    return rows
  })
}
