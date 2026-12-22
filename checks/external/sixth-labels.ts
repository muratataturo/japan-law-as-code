import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { digest } from './sampling.ts'
import { checkLabel3, type Label3 } from './third-labels.ts'
import { protocol6 } from '../../scripts/sixth-pages.ts'
import manifest from './sixth.json' with { type: 'json' }
import labels from './sixth-labels/plan.json' with { type: 'json' }
import type { Scalar } from '../../src/engine.ts'

export const selection6 = '0e0db362f7c32c67a36f520bcdabff1c56b6bba1'
export type Section6 = keyof typeof labels.datasets
export type Group6 = Section6 | 'consult' | 'road' | 'two' | 'mixed'
export const sections6 = Object.keys(labels.datasets) as Section6[]
export type Fields6 = Record<string, Record<string, Scalar | null>>
export type Target6 = Omit<Label3, 'facts' | 'note'> & { facts?: Fields6; note: string; gap?: string }
export type Original6 = Target6 & {
  section: Section6
  source: {
    url: string
    listing: string
    owner: string
    position: number
    sha256: string
    road: boolean
    page?: number
  }
}
export type Pair6 = {
  id: string
  section: 'two' | 'mixed'
  tag: 'paired'
  title: string
  expected: string[]
  guides: string[]
  parts: [Target6, Target6]
}
export type Trial6 = Original6 | Pair6

export function checkTarget6(row: Target6, wanted: string) {
  const { facts, gap, ...base } = row
  checkLabel3(base, wanted)
  assert(row.note.trim() && row.note.length <= 140, wanted)
  if (gap !== undefined) assert(typeof gap === 'string' && gap.trim() && gap.length <= 70, wanted)
  if (row.tag === 'mixed' || (!row.expected.length && !row.guides.length)) assert(gap, wanted)
  if (facts !== undefined) {
    assert(Object.keys(facts).length && !Array.isArray(facts))
    for (const [topic, fields] of Object.entries(facts)) {
      assert(row.expected.includes(topic) && Object.keys(fields).length && !Array.isArray(fields), wanted)
      for (const [key, value] of Object.entries(fields)) {
        assert.match(key, /^[a-z][a-zA-Z0-9]*$/)
        assert(
          value === null ||
            Number.isSafeInteger(value) ||
            (typeof value === 'string' && /^[a-zA-Z0-9-]+$/.test(value)),
          wanted,
        )
      }
    }
  }
}

export function readSixthLabels(): Original6[] {
  assert.equal(labels.protocol, protocol6)
  assert.equal(labels.selection, selection6)
  assert.deepEqual(
    sections6,
    manifest.groups.map((g) => g.section),
  )
  return sections6.flatMap((section) => {
    const stats = labels.datasets[section]
    const records = manifest.records.filter((r) => r.section === section && r.status === 'selected')
    const raw = readFileSync(`checks/external/sixth-labels/${section}.jsonl`, 'utf8')
    assert.equal(digest(raw), stats.sha256)
    const lines = raw.trimEnd().split('\n')
    assert.equal(lines.length, records.length)
    const rows = lines.map((line, i) => {
      const row: Target6 = JSON.parse(line)
      const { id, url, listing, owner, position, sha256, road, page } = records[i]
      checkTarget6(row, id)
      return {
        ...row,
        section,
        source: { url, listing, owner, position, sha256, road, ...(page ? { page } : {}) },
      }
    })
    const fields = rows.flatMap((r) => Object.values(r.facts ?? {}).flatMap((o) => Object.values(o)))
    assert.deepEqual(stats, {
      questions: rows.length,
      calculable: rows.filter((r) => r.expected.length).length,
      multiple: rows.filter((r) => r.expected.length > 1).length,
      guided: rows.filter((r) => r.guides.length).length,
      unaddressed: rows.filter((r) => !r.guides.length && !r.expected.length).length,
      gaps: rows.filter((r) => r.gap).length,
      explicit: fields.filter((v) => v !== null).length,
      blank: fields.filter((v) => v === null).length,
      sha256: digest(raw),
    })
    return rows
  })
}
