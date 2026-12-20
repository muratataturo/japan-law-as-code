import assert from 'node:assert/strict'
import { scoreMatches } from './gold.ts'
import plan from './plan.json' with { type: 'json' }
import { sha } from './material.ts'

export const pins = {
  protocol: '42ef192cf64b65d367c023f4a4ee112e7c0ed061',
  candidate: '5e8481de0e8f01a9b91ac486700f503f149e7c76',
}
export const conditions = ['bigram57', 'candidate57', 'bigram69', 'candidate69'] as const
export type Condition = (typeof conditions)[number]
export type LookupRow = {
  id: string
  querySha256: string
  references: string[]
  results: Record<Condition, string[]>
}
export const sampleId = (index: number) => 'DA-' + String(index + 1).padStart(3, '0')
export function lookupSummary(
  rows: LookupRow[],
  keys: { base: Set<string>; expanded: Set<string> },
  manifestHash: string,
) {
  assert.equal(rows.length, plan.dataset.count)
  assert.equal(keys.base.size, plan.sets.base)
  assert.equal(keys.expanded.size, plan.sets.expanded)
  const check = (values: string[], allowed: Set<string>) => {
    assert.ok(Array.isArray(values))
    assert.equal(new Set(values).size, values.length)
    for (const ref of values) {
      assert.match(ref, /^[A-Za-z][A-Za-z0-9]*\/(?:body|[0-9]+(?:_[0-9]+)*(?::[0-9]+(?:_[0-9]+)*)?)$/)
      assert.ok(allowed.has(ref.split('/')[0]), ref)
    }
  }
  for (const [i, r] of rows.entries()) {
    assert.deepEqual(Object.keys(r), ['id', 'querySha256', 'references', 'results'])
    assert.equal(r.id, sampleId(i))
    assert.match(r.querySha256, /^[0-9a-f]{64}$/)
    check(r.references, keys.expanded)
    assert.deepEqual(Object.keys(r.results), [...conditions])
    for (const k of conditions) check(r.results[k], k.endsWith('57') ? keys.base : keys.expanded)
  }
  const sets = rows.map((row) => row.references)
  const scores = Object.fromEntries(
    conditions.map((key) => [
      key,
      scoreMatches(
        sets,
        rows.map((row) => row.results[key]),
      ),
    ]),
  ) as Record<Condition, ReturnType<typeof scoreMatches>>
  const missing = rows.filter((x) => x.references.length === 0).map((x) => x.id)
  const missed = rows
    .filter(
      (x) => x.references.length > 0 && !x.results.candidate69.some((ref) => x.references.includes(ref)),
    )
    .map((x) => x.id)
  const uniqueQueries = new Set(rows.map((x) => x.querySha256)).size
  return {
    format: 'jp-law-retrieval/first-v1',
    asOf: plan.asOf,
    ...pins,
    base: plan.base,
    source: plan.dataset.revision,
    inputs: plan.dataset.files,
    manifestHash,
    resultsSha256: sha(serializeRows(rows)),
    uniqueQueries,
    primary: { condition: 'candidate69', hits: scores.candidate69.top5, all: scores.candidate69.all },
    scores,
    missing,
    missed,
  }
}
export const serializeRows = (rows: LookupRow[]) => rows.map((row) => JSON.stringify(row) + '\n').join('')
