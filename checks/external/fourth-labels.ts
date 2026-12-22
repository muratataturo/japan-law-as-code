import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { digest } from './sampling.ts'
import { checkLabel3, type Label3, type Pair3 } from './third-labels.ts'
import { fourthProtocol, fourthSections, type FourthSection } from './fourth.ts'
import manifest from './fourth.json' with { type: 'json' }
import labels from './fourth-labels/plan.json' with { type: 'json' }

export const fourthSelection = 'edc197636c01ca10b1fcac78218abaa626be335a'
export type Original4 = Label3 & {
  section: FourthSection
  source: { url: string; listing: string; position: number; owner: string; sha256: string; traffic: boolean }
}
export type Trial4 = Original4 | Pair3
export type Group4 = Trial4['section'] | 'primary' | 'traffic'
export function readFourthLabels(): Original4[] {
  assert.equal(labels.protocol, fourthProtocol)
  assert.equal(labels.selection, fourthSelection)
  return fourthSections.flatMap((section, i) => {
    const expected = labels.datasets[section]
    const records = manifest.groups[i].records.filter((r) => r.status === 'selected')
    const raw = readFileSync(`checks/external/fourth-labels/${section}.jsonl`, 'utf8')
    assert.equal(expected.sha256, digest(raw))
    const lines = raw.trimEnd().split('\n')
    assert.equal(lines.length, records.length)
    const rows = lines.map((s, j) => {
      const row: Label3 = JSON.parse(s)
      const { id, url, listing, position, owner, sha256, traffic } = records[j]
      checkLabel3(row, id)
      return { ...row, section, source: { url, listing, position, owner, sha256, traffic } }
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
