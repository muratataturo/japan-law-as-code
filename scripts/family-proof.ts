import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { familyEstimate } from '../src/consult/plan/family.ts'

export const familyProof = 'proofs/Family.lean'
const body = readFileSync(familyProof, 'utf8')
export const familyNames = Array.from(body.matchAll(/^theorem (\w+)/gm), (m) => m[1])
assert.equal(new Set(familyNames).size, 6)
assert.doesNotMatch(body, /\b(sorry|admit|axiom|unsafe|native_decide)\b/)

export function checkFamilyProof(vectors: string) {
  const rows = vectors.trim().split('\n')
  assert.equal(rows.length, 99 * (2 * 7 + 3 * 7 * 5))
  let zero = 0
  const families = new Set<string>()
  for (const row of rows) {
    const ns = row.split(',').map(Number)
    assert.equal(ns.length, 6)
    assert.ok(ns.every((n) => Number.isSafeInteger(n) && n >= 0))
    const [s, n, net] = ns
    assert.ok(s === 1 || s === 0)
    const f = familyEstimate({ spouse: s ? 'yes' : 'no', children: n, net })
    assert.deepEqual([f.amount, f.taxable, f.tax], ns.slice(3), row)
    if (!f.tax) zero++
    families.add(s + '-' + n)
  }
  assert.equal(families.size, 198)
  const sha = (s: string) => createHash('sha256').update(s).digest('hex')
  const report =
    JSON.stringify(
      {
        theorems: familyNames,
        rows: rows.length,
        families: families.size,
        zero,
        proofHash: sha(body),
        witnessHash: sha(vectors),
      },
      null,
      2,
    ) + '\n'
  const path = 'proofs/family-results.json'
  if (process.argv.includes('--update')) writeFileSync(path, report)
  assert.equal(readFileSync(path, 'utf8'), report, 'Review changes to the family calculation.')
  console.log('Family', report)
}
