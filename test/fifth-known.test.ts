import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { digest } from '../checks/external/sampling.ts'
import { groups5, type Attempt5 } from '../checks/external/fifth-report.ts'
import { knownReport5, review5, unresolved5 } from '../checks/external/fifth-known.ts'
import type { Retry3 } from '../checks/external/third-known.ts'
import blind from '../checks/external/fifth-report.json' with { type: 'json' }
import report from '../checks/external/fifth-known-report.json' with { type: 'json' }

const raw = (which: string) => readFileSync('checks/external/fifth-' + which + '.jsonl', 'utf8')
const read = <T>(which: string): T[] =>
  raw(which)
    .trimEnd()
    .split('\n')
    .map((x) => JSON.parse(x))
const initial = read<Attempt5>('observed')
const readings = read<Retry3>('known')
const hashes = { initial: digest(raw('observed')), recheck: digest(raw('known')) }
const { advice, sources, groups } = report
test('第5回の初見の対象版を比較元に固定し、共通の採点器から全74件を復元する', () => {
  assert.equal(initial.length, 74)
  assert.equal(hashes.initial, blind.sha256)
  assert.equal(hashes.recheck, '882695d4e9e8928e793d975d5e061c8856536b0b59ce99a1e78b33463b454a74')
  assert.doesNotMatch(raw('known'), /"(?:question|answer|text|expected|note|title)":/)
  assert.deepEqual(knownReport5(initial, readings, hashes, [], advice, sources), report)
  assert.equal(report.pins.before, blind.candidate)
  for (const key of groups5) {
    const g = groups[key]
    assert.deepEqual(g.before, blind.groups[key].after)
    assert.equal(
      Object.values(g.extra.remaining).reduce((a, b) => a + b, 0),
      g.after.noDirectRoute,
    )
    assert.equal(g.extra.directRegressed, 0)
    assert.equal(g.after.missedDirect, 0)
  }
  assert.match(advice['bike-stop'].title, /押して歩く/)
  assert.match(advice['bike-stop'].answer, /側車.*けん引.*歩行者/)
})
test('既知の設問から対応できる範囲だけを集計し、個別の案内がなかった45問を成功に足さない', () => {
  const { primary, road, two, mixed, care } = groups
  for (const [g, n, total, none] of [
    [primary, 5, 13, 27],
    [road, 4, 10, 18],
  ] as const) {
    assert.deepEqual(g.before.directExact, { n, total })
    assert.deepEqual(g.after.directExact, { n: total, total })
    assert.equal(g.after.size, total + none)
    assert.equal(g.extra.remaining.none, none)
    assert.equal(g.after.outOfScopeOpened.n, 0)
  }
  assert.equal(care.extra.stopped, 2)
  assert.equal(care.extra.remaining.none, 14)
  assert.equal(care.after.inScopeExact.total, 0)
  assert.deepEqual(road.after.factsExplicit.exact, { n: 1, total: 1 })
  assert.deepEqual(two.after.bothOrdered, { n: 2, total: 2 })
  assert.deepEqual(mixed.after.bothOrdered, { n: 4, total: 4 })
  const rows = review5(initial, readings)
  assert.equal(rows.filter((x) => x.sample.tag !== 'paired' && unresolved5(x) === 'none').length, 45)
  const x = rows.find((x) => x.sample.id === 'care-12')!
  assert.ok(x.stopped)
  assert.equal(unresolved5(x), 'none')
  assert.equal(unresolved5({ ...x, followups: [{ part: 0, prompt: '確認', choices: ['A', 'B'] }] }), 'choice')
  assert.equal(unresolved5({ ...x, followups: [{ part: 0, prompt: '入力', choices: [] }] }), 'prompt')
})
test('初見のID・順番、原文非収集、根拠の指紋を守り、片方の相談だけ正しい場合を区別する', () => {
  assert.throws(() => review5(initial, readings.slice(1)))
  assert.throws(() => review5(initial, readings.toReversed()))
  const bad = structuredClone(readings)
  Object.assign(bad[0], { question: '保存しない' })
  assert.throws(() => review5(initial, bad))
  assert.throws(() => knownReport5(initial, readings, hashes, ['bike-stop'], advice, sources))
  assert.throws(() => knownReport5(initial, readings, hashes, [], advice, {}))
  const altered = structuredClone(readings)
  const pair = altered.find((x) => x.id.startsWith('two-'))!
  pair.routes.reverse()
  const result = review5(initial, altered).find((x) => x.sample.id === pair.id)!
  assert.ok(result.after.row.exact)
  assert.ok(result.after.guides.exact)
  assert.equal(result.after.assigned?.guides, false)
  assert.equal(result.after.direct, false)
})
