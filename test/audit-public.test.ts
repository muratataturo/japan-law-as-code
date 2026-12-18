import test from 'node:test'
import assert from 'node:assert/strict'
import { checkAll, checkPublication, summarize } from '../src/audit-public.ts'
import { examples } from '../src/examples/index.ts'
import type { Example } from '../src/examples/types.ts'
import { engineId } from '../scripts/engine-id.ts'
import { issue } from '../src/receipt.ts'
import matrix from '../checks/matrix.json' with { type: 'json' }

const read = (e: Example) => issue(e.rule, e.facts, engineId, e.id)
test('並行取得しても事例順に全ログを再計算し、欠落・入替え・ハッシュの違いを検出する', async () => {
  const seen = new Set<string>()
  const report = await checkAll({ engine: engineId, read, onResult: (r) => seen.add(r.id) })
  assert.equal(seen.size, examples.length)
  assert.equal(report.ok, true)
  assert.equal(report.digest, matrix.exampleDigest)
  assert.equal((await summarize(report.checks.slice(1), engineId)).ok, false)
  assert.equal((await summarize(report.checks.toReversed(), engineId)).ok, false)
  assert.equal((await summarize(report.checks, 'another-version')).ok, false)
  const changed = structuredClone(report.checks)
  changed[0].sha256 = 'b'.repeat(64)
  assert.equal((await summarize(changed, engineId)).ok, false)
})
test('別事例、取得不能、JSON 破損、判定の変更を見分け、残りの事例も続ける', async () => {
  const report = await checkAll({
    engine: engineId,
    read: async (e) => {
      if (e === examples[0]) return read(examples[1])
      if (e === examples[1]) throw Error('404')
      if (e === examples[2]) return JSON.parse('{')
      const r = await read(e)
      if (e === examples[3]) r.record.decision.headline = '編集後'
      return r
    },
  })
  assert.equal(report.ok, false)
  assert.equal(report.matched, examples.length - 4)
  assert.equal(report.digest, null)
  assert.deepEqual(
    report.checks.slice(0, 4).map((x) => x.result),
    ['case', 'unavailable', 'invalid', 'modified'],
  )
  const e = examples[0]
  assert.equal(
    (await checkPublication({ ...e, expected: { unknown: 123 } }, await read(e), engineId)).result,
    'expectation',
  )
})
test('中止した照合を完了扱いにしない', async () => {
  const controller = new AbortController()
  let n = 0
  await assert.rejects(
    checkAll({
      engine: engineId,
      signal: controller.signal,
      read,
      onResult: () => {
        n++
        controller.abort()
      },
    }),
    { name: 'AbortError' },
  )
  assert.equal(n, 1)
})
