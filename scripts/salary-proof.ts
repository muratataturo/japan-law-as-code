import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { estimate } from '../src/consult/salary/tax.ts'

export const salaryProof = 'proofs/Salary.lean'
const body = readFileSync(salaryProof, 'utf8')
export const salaryNames = Array.from(body.matchAll(/^theorem (\w+)/gm), (m) => m[1])
assert.equal(new Set(salaryNames).size, 6)
assert.doesNotMatch(body, /\b(sorry|admit|axiom|unsafe|native_decide)\b/)

export function checkSalaryProof(vectors: string) {
  const rows = vectors.trim().split('\n')
  assert.ok(rows.length > 32_000)
  let holds = 0
  for (const line of rows) {
    const values = line.split(',').map(Number)
    assert.equal(values.length, 11)
    assert.ok(values.every((n) => Number.isSafeInteger(n) && n >= 0))
    const [g, s] = values
    const t = estimate(g, s, 'taito')
    if (!t.local) holds++
    assert.deepEqual(
      [
        t.earned,
        t.basic,
        t.base / 1000,
        t.income,
        t.surtax,
        t.local ? 1 : 0,
        t.local?.ward ?? 0,
        t.local?.metro ?? 0,
        t.local?.forest ?? 0,
      ],
      values.slice(2),
      line,
    )
    if (t.local) assert.equal(t.total, values[5] + values[6] + values[8] + values[9] + values[10])
    else assert.equal(t.total, undefined)
  }
  assert.ok(holds > 0)
  const sha = (s: string) => createHash('sha256').update(s).digest('hex')
  const path = 'proofs/salary-results.json'
  const report =
    JSON.stringify(
      { theorems: salaryNames, rows: rows.length, holds, proofHash: sha(body), witnessHash: sha(vectors) },
      null,
      2,
    ) + '\n'
  if (process.argv.includes('--update')) writeFileSync(path, report)
  assert.equal(readFileSync(path, 'utf8'), report, 'Review salary proof and witness changes.')
  console.log('Salary', report)
}
