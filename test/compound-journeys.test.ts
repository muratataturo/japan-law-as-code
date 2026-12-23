import test from 'node:test'
import assert from 'node:assert/strict'
import { journeys, parts } from '../checks/compound-journeys.ts'
import { replayJourney } from '../checks/replay-journey.ts'
import { engineId, consultId } from '../scripts/engine-id.ts'
import { verifyFile } from '../src/check-log.ts'
import { readRequests } from '../src/consult/plan/requests.ts'
import { rules } from '../src/registry.ts'

test('複合質問から公開事例で回答し、全テーマの判定と引き継ぎ、未確定項目を照合する', async () => {
  assert.equal(new Set(journeys.map((j) => j.id)).size, journeys.length)
  const seen = new Set<string>()
  const states = new Set<string>()
  for (const sample of journeys) {
    const entries = readRequests(sample.question)
    assert.equal(entries.length, 1, sample.id)
    assert.equal(entries[0].initial.kind, 'plan', sample.id)
    const { turns, record } = await replayJourney(sample, engineId, consultId)
    assert.ok(turns.length >= 2)
    const cases = parts(sample)
    assert.equal(new Set(cases.map((e) => e.rule)).size, cases.length)
    assert.equal(record.inputs.length, cases.length)
    for (const e of cases) {
      states.add(e.status)
      const entry = record.inputs.find((p) => p.id === e.rule)!
      if (e.status === 'invalid') {
        assert.deepEqual(entry, { id: e.rule })
        continue
      }
      seen.add(e.rule)
      assert.deepEqual(entry.facts, e.facts, e.id)
      assert.equal(record.topics.find((p) => p.id === e.rule)?.decision?.status, e.status)
      assert.equal(!!entry.origins, !!sample.reuse?.[e.rule])
      const subset = sample.reuseKeys?.[e.rule]
      if (subset) {
        assert.equal(new Set(subset).size, subset.length)
        assert.deepEqual(
          Object.keys(entry.origins ?? {}).sort(),
          [...subset].sort(),
          sample.id + ' ' + e.rule,
        )
      }
    }
    assert.equal(JSON.stringify(record).includes(sample.question), false)
    assert.equal((await verifyFile(record, engineId, undefined, consultId)).result, 'match')
  }
  assert.deepEqual(seen, new Set([...rules.map((r) => r.id), 'salary']))
  assert.deepEqual(states, new Set(['met', 'unmet', 'calculated', 'invalid', 'review']))
})
test('質問と異なるテーマや許可されていない入力の引き継ぎでは検査を止める', async () => {
  const loan = journeys.find((j) => j.id === 'loan')!
  await assert.rejects(replayJourney({ ...loan, question: '贈与税と相続税の違いは？' }, engineId, consultId))
  await assert.rejects(replayJourney({ ...loan, reuse: { damages: 'gift' } }, engineId, consultId))
})
