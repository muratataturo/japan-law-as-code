import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { digest } from '../checks/external/sampling.ts'
import { readFifthLabels } from '../checks/external/fifth-labels.ts'
import { fifthReport, gradeFifth, type Attempt5 } from '../checks/external/fifth-report.ts'
import report from '../checks/external/fifth-report.json' with { type: 'json' }

const raw = readFileSync('checks/external/fifth-observed.jsonl', 'utf8')
const attempts: Attempt5[] = raw
  .trimEnd()
  .split('\n')
  .map((line) => JSON.parse(line))
const { primary, road, two, mixed } = report.groups
test('第5回の対象版・事前の期待値・全74行と採点結果を再現できる', () => {
  assert.equal(attempts.length, 74)
  assert.equal(digest(raw), '205981524c0a23dad38d620a4b60ac1194817a9d792cdabcce357f3a51e0747f')
  assert(!raw.includes('"question":'))
  assert.deepEqual(
    attempts.filter((x) => x.tag !== 'paired').map(({ reference: _a, candidate: _b, ...x }) => x),
    readFifthLabels(),
  )
  assert.deepEqual(fifthReport(attempts, digest(raw), report.advice), report)
  assert.throws(() => fifthReport([...attempts, attempts[0]], '', report.advice))
  assert.throws(() => fifthReport(attempts, '', { ...report.advice, candidate: {} }))
})
test('正例の取りこぼし、対象外の誤開始、直接の回答なしを区別し、交通と合成を相談に足さない', () => {
  for (const [group, total, matched, wanted, extra, outside, noDirect, present, asked] of [
    [primary, 40, 2, 7, 3, 33, 31, 5, 13],
    [road, 28, 1, 5, 0, 23, 22, 4, 10],
  ] as const) {
    const r = group.after
    assert.equal(r.size, total)
    assert.deepEqual([r.inScopeExact.n, r.inScopeExact.total], [matched, wanted])
    assert.deepEqual([r.outOfScopeOpened.n, r.outOfScopeOpened.total], [extra, outside])
    assert.equal(r.noDirectRoute, noDirect)
    assert.deepEqual([r.directExact.n, r.directExact.total], [present, asked])
  }
  assert.equal(report.groups.care.after.inScopeExact.total, 0)
  assert.equal(road.after.factsExplicit.exact.n, 1)
  assert.deepEqual([two.after.bothOrdered.n, two.after.bothOrdered.total], [0, 2])
  assert.deepEqual([mixed.after.bothOrdered.n, mixed.after.bothOrdered.total], [1, 4])
})
test('別件の案内の取り違え、指定されていない入力、入力の誤読と取得漏れを検出する', () => {
  const pair = structuredClone(attempts.find((x) => x.id === 'mixed-labor-3-care-8')!)
  assert(gradeFifth(pair).after.direct)
  pair.candidate.routes.reverse()
  const swapped = gradeFifth(pair).after
  assert(swapped.guides.exact && !swapped.assigned?.guides && !swapped.direct)
  const row = structuredClone(attempts.find((x) => x.id === 'teen-2')!)
  assert.equal(gradeFifth(row).after.facts[0].state, 'correct')
  row.candidate.fields = { bikestrip: { strip: 'left' } }
  assert.equal(gradeFifth(row).after.facts[0].state, 'wrong')
  delete row.candidate.fields
  assert.equal(gradeFifth(row).after.facts[0].state, 'missing')
  row.candidate.fields = { bikestrip: { crowd: 'clear' } }
  assert.throws(() => gradeFifth(row))
})
