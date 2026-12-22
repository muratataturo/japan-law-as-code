import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { digest } from './sampling.ts'
import { checkLabel3, type Label3, type Pair3 } from './third-labels.ts'
import { fifthSections, type Section5 } from './fifth.ts'
import { protocol5 } from '../../scripts/fifth-pages.ts'
import manifest from './fifth.json' with { type: 'json' }
import labels from './fifth-labels/plan.json' with { type: 'json' }

export const fifthSelection = '4e76d8c277bca2c2a121797fd82c8a3ee9af41d8'
export type Original5 = Label3 & {
  section: Section5
  source: { url: string; listing: string; position: number; owner: string; sha256: string; road: boolean }
}
export type Trial5 = Original5 | Pair3
export type Group5 = Trial5['section'] | 'primary' | 'road'
export function readFifthLabels(): Original5[] {
  assert.equal(labels.protocol, protocol5)
  assert.equal(labels.selection, fifthSelection)
  return fifthSections.flatMap((section) => {
    const expected = labels.datasets[section]
    const records = manifest.records.filter((r) => r.section === section && r.status === 'selected')
    const raw = readFileSync(`checks/external/fifth-labels/${section}.jsonl`, 'utf8')
    assert.equal(expected.sha256, digest(raw))
    const lines = raw.trimEnd().split('\n')
    assert.equal(lines.length, records.length)
    const rows = lines.map((s, j) => {
      const row: Label3 = JSON.parse(s)
      const { id, url, listing, position, owner, sha256, road } = records[j]
      checkLabel3(row, id)
      assert(row.note?.trim(), id)
      assert(sha256.match(/^[a-f0-9]{64}$/))
      return { ...row, section, source: { url, listing, position, owner, sha256, road } }
    })
    assert.deepEqual(expected, {
      questions: rows.length,
      calculable: rows.filter((r) => r.expected.length).length,
      multiple: rows.filter((r) => r.expected.length > 1).length,
      mixed: rows.filter((r) => r.tag === 'mixed').length,
      guided: rows.filter((r) => r.guides.length).length,
      withFacts: rows.filter((r) => r.facts).length,
      sha256: digest(raw),
    })
    return rows
  })
}
