import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { digest } from '../checks/external/sampling.ts'
import { groups4, type Attempt4 } from '../checks/external/fourth-report.ts'
import { knownReport4, review4 } from '../checks/external/fourth-known.ts'
import type { Retry3 } from '../checks/external/third-known.ts'
import first from '../checks/external/fourth-report.json' with { type: 'json' }
import report from '../checks/external/fourth-known-report.json' with { type: 'json' }

const raw = (s: string) => readFileSync('checks/external/fourth-' + s + '.jsonl', 'utf8')
const read = <T>(name: string): T[] =>
  raw(name)
    .trimEnd()
    .split('\n')
    .map((x) => JSON.parse(x))
const initial = read<Attempt4>('observed')
const readings = read<Retry3>('known')
const hashes = { initial: digest(raw('observed')), recheck: digest(raw('known')) }
const { introduced, advice, sources, groups } = report
const all = review4(initial, readings, introduced)
const get = (id: string) => all.find((x) => x.sample.id === id)!

test('第4回の初見135問・クイズ8問・合成7組の期待と採点の分母を変えない', () => {
  assert.equal(first.sha256, hashes.initial)
  assert.equal(hashes.recheck, 'c7feb7d3cf38e3b7b813ba8470baeead7795d5abfc96e591b69efdb213d86b90')
  assert.equal(first.candidate, report.pins.before)
  assert.deepEqual(knownReport4(initial, readings, hashes, introduced, advice, sources), report)
  assert.doesNotMatch(raw('known'), /"(?:question|answer|text|expected|note|title)":/)
  assert.deepEqual(
    all.map(({ sample: { candidate: _, reference, ...s } }) => ({ ...s, candidate: reference })),
    initial.map(({ reference: _, ...x }) => x),
  )
  for (const k of groups4) {
    assert.deepEqual(groups[k].before, first.groups[k].after, k)
    const { extra: e, after: a } = groups[k]
    assert.equal(e.choices + e.prompts + e.suggestions + e.nothing, a.noDirectRoute)
    assert.equal(e.originalPrecision.total + e.newAdviceIds, a.guidePrecision.total)
    assert.equal(e.originalPrecision.n, a.guidePrecision.n)
    assert.equal(a.inScopeExact.total, groups[k].before.inScopeExact.total)
  }
})
test('追加案内の妥当性、入力候補、聞き返しは判定テーマの一致と別に数える', () => {
  const { after: g, extra: e } = groups.primary
  assert.deepEqual(
    [g.inScopeExact.n, g.outOfScopeOpened.n, g.directExact.n, g.guidePrecision.n, g.guidePrecision.total],
    [5, 0, 13, 12, 54],
  )
  assert.deepEqual(
    [e.stopped, e.recovered, e.newAdviceIds, e.newAdviceRows, g.noDirectRoute, e.choices, e.nothing],
    [25, 2, 42, 42, 80, 3, 77],
  )
  assert.equal(groups.traffic.after.inScopeExact.total, 2)
  assert.equal(groups.police.after.noDirectRoute, 47)
  assert.equal(groups.quiz.after.inScopeExact.n, 3)
  assert.equal(groups.two.after.pairsOrdered.n, 2)
  assert.equal(groups.mixed.after.pairsOrdered.n, 5)
  assert.equal(groups.mixed.after.directExact.n, 4)
  assert.deepEqual(get('labour-25').sample.candidate.fields, { premium: { night: 'yes' } })
  assert.equal(get('labour-9').recovered, true)
  assert.equal(get('city-64').stopped, true)
  assert.deepEqual(get('cycle-7').added, ['bike-parking'])
  assert.deepEqual(get('cycle-3').followups[0].choices, ['自転車', '徒歩'])
  assert.deepEqual(get('police-31').followups[0].choices, ['自転車'])
  assert.equal(get('police-31').after.noDirect, true)
})
test('原問や未知の列、順番違い、期待からのすり替え、根拠の脱落を拒む', () => {
  assert.throws(() => review4(initial, readings.slice(1), introduced))
  assert.throws(() => review4(initial, [...readings].reverse(), introduced))
  assert.throws(() => review4(initial, readings, [...introduced, 'pay-method']))
  assert.throws(() =>
    review4(
      initial,
      readings.map((r) => ({ ...r, question: '例' })),
      introduced,
    ),
  )
  assert.throws(() =>
    review4(
      initial,
      readings.map((r) => ({ ...r, routes: r.routes.map((v) => ({ ...v, answer: '例' })) })),
      introduced,
    ),
  )
  const duplicate = readings.map((r) =>
    r.followups ? { ...r, followups: [...r.followups, ...r.followups] } : r,
  )
  assert.throws(() => review4(initial, duplicate, introduced))
  assert.throws(() => knownReport4(initial, readings, hashes, introduced, advice, {}))
  assert.throws(() => knownReport4(initial, readings, hashes, introduced, {}, {}))
})
