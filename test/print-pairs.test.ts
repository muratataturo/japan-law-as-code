import assert from 'node:assert/strict'
import test from 'node:test'
import { examples } from '../src/examples/index.ts'
import { batches, sameRulePairs } from '../e2e/batches.ts'

test('印刷の検査区間をまたいでも同じルールの全組を元の順序でちょうど1回ずつ調べる', () => {
  const counts = new Map<string, number>()
  const positions = new Map(examples.map((e, i) => [e, i]))
  for (const { rule } of examples) counts.set(rule, (counts.get(rule) ?? 0) + 1)
  const expected = [...counts.values()].reduce((sum, n) => sum + (n * (n - 1)) / 2, 0)
  const pairs = sameRulePairs(examples)
  for (const size of [37, 500]) {
    const seen = new Set<number>()
    for (const { rows } of batches(pairs, size)) {
      assert.ok(rows.length && rows.length <= size)
      for (const [fixed, current] of rows) {
        assert.equal(current.rule, fixed.rule)
        const a = positions.get(fixed)!,
          b = positions.get(current)!
        assert.ok(a < b)
        const id = a * examples.length + b
        assert.ok(!seen.has(id))
        seen.add(id)
      }
    }
    assert.equal(seen.size, expected)
  }
})
