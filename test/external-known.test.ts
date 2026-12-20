import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compareKnown, knownReport, knownMetrics, type Replay } from '../checks/external/known.ts'
import { digest } from '../checks/external/sampling.ts'
import type { Attempt } from '../checks/external/report.ts'
import type { Reading } from '../checks/external/regression.ts'
import type { SecondAttempt } from '../checks/external/second-report.ts'
import report from '../checks/external/known.json' with { type: 'json' }
import firstReport from '../checks/external/report.json' with { type: 'json' }
import priorReport from '../checks/external/after.json' with { type: 'json' }
import secondReport from '../checks/external/second-report.json' with { type: 'json' }
function read<T>(file: string, hash: string) {
  const raw = readFileSync('checks/external/' + file + '.jsonl', 'utf8')
  assert.equal(digest(raw), hash, file)
  return raw
    .trimEnd()
    .split('\n')
    .map((s) => JSON.parse(s) as T)
}
const first = read<Attempt>('observed', firstReport.sha256)
const prior = read<Reading>('after', priorReport.sha256)
const second = read<SecondAttempt>('second-observed', secondReport.sha256)
const raw = read<Replay>('known', 'cc5d3e9bbf8a88702bcd4a260e4f25ceb7fcf616dc67d234d98ffc3a0bc4de97')
const compare = (rows: Replay[]) => compareKnown(first, prior, second, rows)
const joined = compare(raw)
test('初見の記録と固定された期待値を上書きせず、再検査を全行から再集計する', () => {
  const hashes = {
    first: firstReport.sha256,
    after: priorReport.sha256,
    second: secondReport.sha256,
    replay: digest(raw.map((x) => JSON.stringify(x) + '\n').join('')),
  }
  assert.deepEqual(knownReport(joined, hashes, report.advice), report)
  assert.equal(joined.length, 2022)
  const { first: a, second: b } = report.scores
  assert.deepEqual(
    [a.original.initial, b.original.initial],
    [
      { inScope: 22, falseStarts: 109 },
      { inScope: 15, falseStarts: 32 },
    ],
  )
  assert.deepEqual([a.paired.initial.inScope, b.paired.initial.inScope], [0, 8])
  assert.deepEqual(
    [a.original.coverage, b.original.coverage],
    [
      { opened: 0, guide: 97, article: 66, ask: 1, candidate: 2, none: 1165 },
      { opened: 0, guide: 73, article: 41, ask: 8, candidate: 1, none: 426 },
    ],
  )
  for (const x of [a.original, b.original, a.paired, b.paired]) {
    assert.equal(x.inside + x.outside, x.total)
    assert.equal(x.current.inScope, x.inside)
    assert.equal(x.current.falseStarts, 0)
    assert.equal(
      Object.values(x.coverage).reduce((a, b) => a + b),
      x.outside,
    )
  }
  assert.equal(Object.keys(report.advice).length, 110)
  for (const r of raw) {
    assert(!JSON.stringify(r).includes('"question":'))
    assert.deepEqual(
      Object.keys(r).sort(),
      ['round', 'id', 'observed', 'routes', ...(r.followups ? ['followups'] : [])].sort(),
    )
  }
})
test('別件の担当を反転すると和集合が合っていても両方の回で失点する', () => {
  const data = structuredClone(raw)
  for (const round of ['first', 'second']) {
    const sample = data.find(
      (r) => r.round === round && r.observed.parts?.length === 2 && r.observed.selected.length === 2,
    )!
    sample.observed.parts!.reverse()
    const x = compare(data).find((r) => r.round === round && r.id === sample.id)!
    assert(x.current.exact)
    assert(!x.currentOK)
    assert.equal(knownMetrics([x]).current.inScope, 0)
  }
})
test('回・ID・案内・聞き返し・親子の選択の取り違えを拒否する', () => {
  const changed = structuredClone(raw)
  assert.throws(() => compare(changed.slice(1)), /行数/)
  changed[0].round = 'second'
  assert.throws(() => compare(changed), /行ID/)
  changed[0] = changed[1]
  assert.throws(() => compare(changed), /行ID/)
  changed[0] = raw[0]
  const ask = changed.find((x) => x.id === 'bike-2')!
  ask.followups![0].part = 1
  assert.throws(() => compare(changed), /聞き返し/)
  ask.followups![0].part = 0
  const pair = changed.find((x) => x.observed.parts)!
  pair.routes.pop()
  assert.throws(() => compare(changed), /案内/)
  pair.observed.selected = []
  assert.throws(() => compare(changed), /案内/)
  pair.routes.push({ article: false, guides: [] })
  assert.throws(() => compare(changed), /合算/)
  assert.throws(() => knownReport(joined, report.hashes, {}), /根拠/)
})
