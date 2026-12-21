import assert from 'node:assert/strict'
import { scoreMatches } from './gold.ts'
import { sampleId, type LookupRow } from './report.ts'
import { sha } from './material.ts'
import report from './first.json' with { type: 'json' }
import plan from './plan.json' with { type: 'json' }
export const pinned = {
  first: 'f24bbf2bd3253919e0ba9d5be005ab35c1905cd8',
  expanded: '2cb47379e72e695cdfc583ecd8b96af84b398410',
}
export const methods = ['same69', 'expanded146', 'bigram146'] as const
export type Method = (typeof methods)[number]
export type ExpandedRow = Record<Method, string[]> & {
  id: string
  querySha256: string
  references146: string[]
}
export const lines = (rows: ExpandedRow[]) => rows.map((r) => JSON.stringify(r) + '\n').join('')
export function compareExpanded(
  original: LookupRow[],
  rows: ExpandedRow[],
  slices: { old: Set<string>; all: Set<string> },
  manifestHash: string,
) {
  assert.equal(original.length, plan.dataset.count)
  assert.equal(sha(original.map((x) => JSON.stringify(x) + '\n').join('')), report.resultsSha256)
  assert.equal(rows.length, original.length)
  assert.match(manifestHash, /^[a-f\d]{64}$/)
  const prior = original.map((r) => r.results.candidate69)
  const fixed = original.map((r) => r.references)
  const updated = rows.map((r) => r.references146)
  for (const [i, r] of rows.entries()) {
    assert.deepEqual(Object.keys(r).sort(), ['id', 'querySha256', 'references146', ...methods].sort())
    assert.equal(r.id, sampleId(i))
    assert.equal(r.querySha256, original[i].querySha256)
    assert.deepEqual(r.references146, [...new Set(r.references146)].sort())
    for (const m of [...methods, 'references146'] as const) {
      assert.ok(Array.isArray(r[m]))
      const pool = m === 'same69' ? slices.old : slices.all
      for (const id of r[m]) assert.ok(pool.has(id), r.id + ' ' + id)
    }
    for (const id of [...prior[i], ...fixed[i]]) assert.ok(slices.old.has(id))
  }
  const compare = (a: string[][], b: string[][], gold: string[][]) => {
    const gained: string[] = [],
      lost: string[] = [],
      both: string[] = [],
      neither: string[] = [],
      changed: string[] = []
    for (const [i, r] of rows.entries()) {
      const hit = (ranking: string[]) => ranking.some((id) => gold[i].includes(id))
      const group = hit(a[i]) ? (hit(b[i]) ? both : lost) : hit(b[i]) ? gained : neither
      group.push(r.id)
      if (JSON.stringify(a[i]) !== JSON.stringify(b[i])) changed.push(r.id)
    }
    return { gained, lost, both, neither, changed }
  }
  const current = rows.map((r) => r.expanded146)
  const small = rows.map((r) => r.same69)
  const simple = rows.map((r) => r.bigram146)
  const score = (ref: string[][]) => ({
    first69: scoreMatches(ref, prior),
    same69: scoreMatches(ref, small),
    expanded146: scoreMatches(ref, current),
    bigram146: scoreMatches(ref, simple),
  })
  return {
    format: 'jp-law-retrieval/expanded-v1',
    pins: pinned,
    firstSha256: report.resultsSha256,
    resultsSha256: sha(lines(rows)),
    manifestHash,
    originalReferences: score(fixed),
    expandedReferences: score(updated),
    revisedReference: rows
      .filter((_, i) => JSON.stringify(fixed[i]) !== JSON.stringify(updated[i]))
      .map((r) => r.id),
    combined: compare(prior, current, fixed),
    algorithm: compare(prior, small, fixed),
    corpus: compare(small, current, fixed),
    baseline: compare(simple, current, fixed),
  }
}
