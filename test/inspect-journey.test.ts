import test from 'node:test'
import assert from 'node:assert/strict'
import { engineId, consultId } from '../scripts/engine-id.ts'
import { capture, inspectJourney } from '../checks/inspect-journey.ts'
import { menu, titles } from '../checks/journey-titles.ts'
import { journeys } from '../checks/compound-journeys.ts'

test('ブラウザで実行した複合相談の記録と、現在のコードの全件再生を照合する', async () => {
  assert.equal(capture.format, 'jp-law-compound-replay/v1')
  assert.ok(
    ['https://muratataturo.github.io/japan-law-as-code/', 'http://127.0.0.1:4173/'].includes(capture.base),
  )
  assert.match(capture.commit, /^[a-f0-9]{40}$/)
  assert.deepEqual(
    capture.rows.map((r) => r.id),
    journeys.map((j) => j.id),
  )
  assert.deepEqual(menu.toSorted(), journeys.map((r) => r.id).sort())
  assert.equal(new Set(menu.map((k) => titles[k])).size, menu.length)
  const entries = capture.rows.flatMap((r) => r.turns)
  assert.deepEqual(capture.summary, {
    questions: journeys.length,
    topics: new Set(entries.map((t) => t.rule)).size,
    parts: entries.length,
    turns: entries.reduce((n, t) => n + t.questions.length, 0),
    links: entries.filter((t) => t.from).length,
    review: entries.filter((t) => t.status === 'review').length,
    blocked: entries.filter((t) => t.status === 'invalid').length,
  })
  for (const row of capture.rows) {
    const r = await inspectJourney(row, engineId, consultId)
    assert.equal(r.record.sha256, row.sha256)
    assert.equal(r.segment.length, row.order.length)
    for (const theme of r.segment) {
      assert.equal(theme.questionCount, theme.steps.filter((step) => !step.via).length)
      for (const step of theme.steps) {
        assert.ok(step.label.length > 0)
        assert.ok(step.value.length > 0)
        assert.doesNotMatch(step.value, /undefined|NaN/)
      }
    }
  }
})

test('歩行者の状態は質問から読み取り、信号の有無だけを別に確認した記録を表示する', async () => {
  const row = capture.rows.find((item) => item.id === 'light-walk')!
  const result = await inspectJourney(row, engineId, consultId)
  const walk = result.segment.find((s) => s.id === 'crossyield')!
  assert.equal(walk.questionCount, 1)
  assert.deepEqual(
    walk.steps.map((s) => [s.label, s.via]),
    [
      ['横断歩道の歩行者', '質問から'],
      ['横断歩道の信号と手信号', undefined],
    ],
  )
  assert.match(walk.steps[0].value, /渡ろう|横断しよう/)
  assert.equal(walk.steps[1].value, 'どちらもない')
  assert.equal(new Set(walk.steps.map((s) => s.key)).size, 2)
})
test('内容・質問順・ハッシュ・版が異なるときは一致と表示できない', async () => {
  const ref = capture.rows.find((row) => row.turns[0].questions.length > 1)!
  assert.ok(ref)
  const edited = structuredClone(ref)
  edited.turns[0].questions.reverse()
  for (const bad of [
    edited,
    { ...ref, order: ref.order.slice(1) },
    { ...ref, scenario: '0'.repeat(64) },
    { ...ref, sha256: '0'.repeat(64) },
    { ...ref, id: 'unknown' },
  ])
    await assert.rejects(inspectJourney(bad, engineId, consultId))
  await assert.rejects(inspectJourney(ref, 'old', consultId))
  await assert.rejects(inspectJourney(ref, engineId, 'new'))
})
test('質問文の候補を後の回答で取り下げた理由と、判定に使った値を分ける', async () => {
  const row = capture.rows.find((x) => x.id === 'space-cut-jam')!
  const r = await inspectJourney(row, engineId, consultId)
  const s = r.segment.find((t) => t.id === 'passcut')!.steps.find((s) => s.key === 'queueMove')!
  assert.match(s.value, /割/)
  assert.match(s.via ?? '', /最終判定では不使用/)
  const facts = r.record.inputs.find((i) => i.id === 'passcut')?.facts
  assert.ok(facts)
  assert.equal(Object.hasOwn(facts, 'queueMove'), false)
})
