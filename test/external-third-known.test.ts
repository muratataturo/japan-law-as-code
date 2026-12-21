import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { digest } from '../checks/external/sampling.ts'
import { groups3, type Attempt3 } from '../checks/external/third-report.ts'
import { knownReport3, replayRows, reviewRows, type Retry3 } from '../checks/external/third-known.ts'
import report from '../checks/external/third-known-report.json' with { type: 'json' }
import first from '../checks/external/third-report.json' with { type: 'json' }

const raw = (name: string) => readFileSync('checks/external/third-' + name + '.jsonl', 'utf8')
const parse = <T>(s: string): T[] =>
  s
    .trimEnd()
    .split('\n')
    .map((x) => JSON.parse(x))
const initial = parse<Attempt3>(raw('observed'))
const readings = parse<Retry3>(raw('known'))
const hashes = { initial: digest(raw('observed')), recheck: digest(raw('known')) }
const { introduced, advice, sources } = report
const analysis = reviewRows(initial, readings, introduced)
const get = (id: string) => analysis.find((r) => r.sample.id === id)!

test('再検査が初見の候補版・期待値・並び順を保ち、原問や回答文を追記していない', () => {
  assert.equal(readings.length, 448)
  assert.equal(hashes.initial, first.sha256)
  assert.equal(hashes.recheck, 'edf15e85eaa4aedcfffa17d97dbdb25da78e7dad79964f51924cf76e10ca7fb1')
  assert.equal(report.pins.before, first.pins.candidate)
  assert.deepEqual(
    analysis.map(({ sample: { reference, candidate: _, ...s } }) => ({ ...s, candidate: reference })),
    initial.map(({ reference: _, ...r }) => r),
  )
  assert.deepEqual(knownReport3(initial, readings, hashes, introduced, advice, sources), report)
  assert.deepEqual(report.main.before, first.main.after)
  for (const g of groups3) assert.deepEqual(report.groups[g].before, first.groups[g].after)
  assert.deepEqual(report.pairs.before, first.pairs.after)
  assert.equal(introduced.length, 48)
  assert.equal(Object.keys(sources).length, 52)
  assert.doesNotMatch(raw('known'), /"(?:question|answer|text|expected|note)":/)
})

test('計算・案内・条件・別件の割り当て・案内なしは別々の指標にする', () => {
  const { after: a, extra } = report.main
  assert.deepEqual(a.inScopeExact, { n: 12, total: 12 })
  assert.deepEqual(a.outOfScopeOpened, { n: 0, total: 345 })
  assert.deepEqual(a.exactWhenOpened, { n: 12, total: 12 })
  assert.deepEqual(a.guidePrecision, { n: 8, total: 51 })
  assert.equal(a.noDirectRoute, 302)
  assert.deepEqual(extra, {
    stopped: 20,
    recovered: 7,
    newAdviceIds: 43,
    newAdviceRows: 43,
    oldUnmatched: 0,
    questions: 1,
    nothing: 301,
  })
  assert.deepEqual(get('work-16').after.facts, [
    { topic: 'leave', key: 'months', expected: 192, actual: 192, state: 'correct' },
  ])
  assert.equal(get('work-49').recovered, true)
  assert.deepEqual(get('work-5').added, ['trial-grounds'])
  assert.ok(!get('work-5').after.guides.exact)
  const item = get('tax-3')
  assert.equal(item.after.noDirect, true)
  assert.equal(item.followups[0].choices.length, 5)
  assert.deepEqual(report.groups.road.after.guideRecall, { n: 4, total: 5 })
  assert.deepEqual(get('road-3550').after.guides.missed, ['road-office'])
  assert.deepEqual(report.pairs.after.pairsOrdered, { n: 4, total: 4 })
})

test('設問の取り替え、初見にあった案内の付け替え、不要な追記、資料の欠落を拒む', () => {
  assert.throws(() => replayRows(initial, readings.slice(1)), /行数/)
  assert.throws(() => replayRows(initial, readings.toReversed()), /順序/)
  assert.throws(() => replayRows(initial.with(2, initial[1]), readings), /重複/)
  const inScope = readings.findIndex((r) => r.id === 'work-16')
  const prompt = get('tax-3').followups
  assert.throws(
    () => replayRows(initial, readings.with(inScope, { ...readings[inScope], followups: prompt })),
    /聞き返し/,
  )
  assert.throws(
    () => replayRows(initial, readings.with(0, { ...readings[0], question: '本文' } as Retry3)),
    /指定外/,
  )
  assert.throws(() => reviewRows(initial, readings, [...introduced, 'leave-wage']), /初見/)
  assert.throws(() => reviewRows(initial, readings, introduced.concat(introduced)), /ID/)
  assert.throws(() => knownReport3(initial, readings, hashes, introduced, advice, {}), /資料/)
  assert.throws(() => knownReport3(initial, readings, hashes, introduced, {}, {}), /本文/)
  assert.throws(
    () => knownReport3(initial, readings, { ...hashes, recheck: '00' }, introduced, advice, sources),
    /指紋/,
  )
})
