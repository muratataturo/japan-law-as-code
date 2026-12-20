import assert from 'node:assert/strict'
import test from 'node:test'
import { studies, studyCount, studyFor } from '../checks/readings.ts'
import observed from '../checks/readings-2026-12-18.json' with { type: 'json' }
import { examples } from '../src/examples/index.ts'
import { kindNames } from '../src/examples/types.ts'
import { cite } from '../src/source.ts'
import { issue } from '../src/receipt.ts'
import { engineId } from '../scripts/engine-id.ts'

test('公開画面から記録した20件の出典・入力・判定・根拠と検討文を突き合わせる', async () => {
  const ids = studies.flatMap((s) => s.cases.map(([id]) => id))
  assert.equal(new Set(ids).size, studyCount)
  assert.equal(studyCount, 20)
  assert.deepEqual(
    ids,
    observed.entries.map((e) => e.id),
  )
  assert.equal(observed.entries.filter((o) => o.source).length, 15)
  for (const s of studies) {
    const rule = examples.find((e) => e.id === s.cases[0][0])!.rule
    for (const [id, , headline] of s.cases) {
      const e = examples.find((x) => x.id === id)!
      assert.equal(e.rule, rule, id)
      assert.equal(studyFor(id), s, id)
      const row = observed.entries.find((o) => o.id === id)!
      const log = await issue(e.rule, e.facts, engineId, id)
      const d = log.record.decision
      assert.deepEqual(row.facts, e.facts, id)
      assert.equal(row.source, e.source?.url ?? null, id)
      assert.equal(row.category, kindNames[e.kind], id)
      assert.equal(row.status, d.status, id)
      assert.equal(d.headline, headline, id)
      assert.equal(row.headline, d.headline, id)
      // The Dec 18 capture recorded only the base and main tax.
      // Check it verbatim, then validate the additional 2026 subtotal separately.
      const recovery = id === 'income-nta'
      if (recovery) assert.deepEqual(row.values, { base: 7000000, tax: 974000 })
      assert.deepEqual(
        recovery ? { ...row.values, surtax: 20454, national: 994454 } : row.values,
        d.values,
        id,
      )
      assert.ok(d.refs.includes(s.ref), id)
      const refs = recovery
        ? ['recovery.9.1', 'recovery.10.1', 'recovery.12.1', 'recovery.13.1', 'recovery.17.1']
        : []
      assert.deepEqual(
        new Set([...row.shownCitations, ...refs.map((k) => cite(k).label)]),
        new Set(d.refs.map((key) => cite(key).label)),
        id,
      )
      if (engineId === observed.engine) assert.equal(log.sha256, row.sha256, id)
    }
  }
})
