import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { consultProofs, proofTotals } from '../checks/consult-proofs.ts'
import { journeys } from '../checks/compound-journeys.ts'
import { proofLines } from '../scripts/proof-lines.ts'
import catalog from '../proofs/manifest.json' with { type: 'json' }
import { getRule } from '../src/registry.ts'

test('集計に使う証明の版・定理名・行番号・説明文が一致し、再現できる事例がある', () => {
  assert.deepEqual(proofTotals, { theorems: 1311, rows: 4171158 })
  assert.equal(Object.keys(proofLines).length, proofTotals.theorems)
  for (const [name] of catalog) assert.ok(proofLines['JapanLaw.' + name] > 0)
  for (const g of consultProofs) {
    assert.ok(journeys.some((row) => row.id === g.example))
    assert.ok(!getRule(g.id))
    const src = readFileSync('proofs/' + g.module + '.lean', 'utf8')
    assert.equal(createHash('sha256').update(src).digest('hex'), g.report.proofHash)
    assert.deepEqual(Object.keys(g.descriptions).sort(), [...g.report.theorems].sort())
    for (const key of g.report.theorems) {
      assert.ok(g.descriptions[key].length > 0)
      const line = proofLines[g.module + '.' + key]
      assert.equal(src.split('\n')[line - 1].split(' ')[1], key)
    }
  }
})
