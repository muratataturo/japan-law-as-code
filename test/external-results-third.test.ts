import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { digest } from '../checks/external/sampling.ts'
import { readThirdLabels } from '../checks/external/third-labels.ts'
import { gradeThird, scoreThird, thirdReport, type Attempt3 } from '../checks/external/third-report.ts'
import report from '../checks/external/third-report.json' with { type: 'json' }
import { thirdInputs } from '../scripts/third-inputs.ts'
const raw = readFileSync('checks/external/third-observed.jsonl', 'utf8')
const rows: Attempt3[] = raw
  .trimEnd()
  .split('\n')
  .map((x) => JSON.parse(x))
const find = (id: string) => rows.find((x) => x.id === id)!
test('第3回の初見記録は見直し前の全448行で、採点時に見出しも元のラベルも変えない', () => {
  assert.equal(rows.length, 448)
  assert.equal(digest(raw), '103e6422088f4a16cf640297cb9da3a89aac72829680f4b15ee8fd298f68c653')
  assert.deepEqual(thirdReport(rows, digest(raw), report.advice), report)
  assert.deepEqual(
    rows.filter((r) => r.tag !== 'paired').map(({ reference, candidate, ...r }) => r),
    readThirdLabels(),
  )
  assert(!raw.includes('"question":'))
  const { before, after } = report.main
  assert.equal(after.size, 357)
  assert.deepEqual(
    [before.inScopeExact, after.inScopeExact],
    [
      { n: 3, total: 12 },
      { n: 5, total: 12 },
    ],
  )
  assert.deepEqual(
    [before.outOfScopeOpened, after.outOfScopeOpened],
    [
      { n: 20, total: 345 },
      { n: 20, total: 345 },
    ],
  )
  assert.deepEqual(after.exactWhenOpened, { n: 5, total: 26 })
  assert.deepEqual(after.guidePrecision, { n: 0, total: 1 })
  assert.deepEqual(after.guideRecall, { n: 0, total: 8 })
  assert.equal(after.noDirectRoute, 329)
  assert.deepEqual(after.naturalMultiple, { n: 0, total: 1 })
  assert.equal(report.groups.road.after.size, 87)
  assert.deepEqual(report.groups.road.after.inScopeExact, { n: 0, total: 0 })
  assert.deepEqual(report.groups.road.after.guideRecall, { n: 0, total: 5 })
  assert.deepEqual(report.pairs.after.pairsOrdered, { n: 2, total: 4 })
  assert.equal(report.pairs.after.naturalMultiple.total, 0)
  assert.deepEqual(after.factsExplicit, { exact: { n: 0, total: 1 }, missing: 1, wrong: 0 })
})
test('想定した入力値の欠落・誤読・一致を分離し、指定外の項目は採点しない', () => {
  const row = find('work-16')
  const { after } = gradeThird(row)
  assert(after.row.exact)
  assert.equal(after.facts[0].state, 'missing')
  const withMonths = (months: number) => scoreThird(row, { ...row.candidate, fields: { leave: { months } } })
  assert.equal(withMonths(16).facts[0].state, 'wrong')
  assert.equal(withMonths(192).facts[0].state, 'correct')
  assert.throws(() => scoreThird(row, { ...row.candidate, fields: { leave: { days: 200 } } }), /入力/)
})
test('合成元の逆転・案内数の違い・原問の重複採点を検出する', () => {
  const row = find('mixed-work-25-work-6')
  const inverse = structuredClone(row.candidate)
  inverse.observed.parts!.reverse()
  const result = scoreThird(row, inverse)
  assert(result.row.exact)
  assert.equal(result.assigned, false)
  assert.equal(result.success, false)
  inverse.routes.pop()
  assert.throws(() => scoreThird(row, inverse), /案内/)
  assert.throws(() => thirdReport([...rows, row], report.sha256, report.advice), /重複/)
  assert.throws(() => thirdReport(rows, report.sha256, { ...report.advice, candidate: {} }), /案内/)
})
test(
  '第3回の全行が原本と採点前の期待値から生成した問いに対応する',
  { skip: process.env.VERIFY_THIRD !== '1' },
  async () => {
    const prompts = await thirdInputs()
    assert.deepEqual(
      rows.map(({ reference, candidate, ...r }) => r),
      prompts.map(({ question, ...r }) => r),
    )
  },
)
