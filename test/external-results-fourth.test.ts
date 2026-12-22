import { readFileSync } from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import report from '../checks/external/fourth-report.json' with { type: 'json' }
import { digest } from '../checks/external/sampling.ts'
import { readFourthLabels } from '../checks/external/fourth-labels.ts'
import { gradeFourth, fourthReport, type Attempt4 } from '../checks/external/fourth-report.ts'
import { fourthInputs } from '../scripts/fourth-inputs.ts'
const text = readFileSync('checks/external/fourth-observed.jsonl', 'utf8')
const rows: Attempt4[] = text
  .trimEnd()
  .split('\n')
  .map((s) => JSON.parse(s))

test('第4回の初見検査で判定、案内、原問、内訳、クイズ、合成を分けて再集計する', () => {
  assert.equal(rows.length, 150)
  const parsed = fourthReport(rows, digest(text), report.advice)
  assert.deepEqual(parsed, report)
  const original = rows
    .filter((x) => x.tag !== 'paired')
    .map(({ reference: _, candidate: __, ...row }) => row)
  assert.deepEqual(original, readFourthLabels())
  const { primary, traffic, city, two, mixed, quiz } = parsed.groups
  assert.deepEqual(primary.before.outOfScopeOpened, { n: 28, total: 130 })
  assert.deepEqual(primary.after.inScopeExact, { n: 3, total: 5 })
  assert.deepEqual(primary.after.outOfScopeOpened, { n: 25, total: 130 })
  assert.deepEqual(primary.after.exactWhenOpened, { n: 3, total: 28 })
  assert.deepEqual(primary.after.directExact, { n: 5, total: 13 })
  assert.deepEqual(primary.after.noUnrequestedRoute, { n: 95, total: 122 })
  assert.deepEqual(primary.after.factsExplicit, { exact: { n: 0, total: 1 }, missing: 1, wrong: 0 })
  assert.equal(primary.after.noDirectRoute, 101)
  assert.equal(primary.after.missedDirect, 6)
  assert.deepEqual(primary.after.naturalMultiple, { n: 0, total: 0 })
  assert.equal(traffic.after.size, 14)
  assert.deepEqual(traffic.after.outOfScopeOpened, { n: 1, total: 12 })
  assert.equal(city.after.inScopeExact.total, 0)
  assert.equal(quiz.after.size, 8)
  assert.deepEqual(two.after.pairsOrdered, { n: 1, total: 2 })
  assert.deepEqual(two.after.pairedGuidesOrdered, { n: 1, total: 2 })
  assert.equal(two.after.directExact.n, 0)
  assert.equal(mixed.after.directExact.n, 2)
})
test('判定や案内が別件に移っても、全体の集合だけで正解にしない', () => {
  const pair = structuredClone(
    rows.find((r) => r.section === 'two' && gradeFourth(r).after.assigned?.topics)!,
  )
  const x = pair.candidate
  x.observed.parts!.reverse()
  const swapped = gradeFourth(pair).after
  assert.equal(swapped.row.exact, true)
  assert.equal(swapped.topics, false)
  assert.equal(swapped.direct, false)
  const guides = structuredClone(
    rows.find((r) => r.section === 'mixed' && r.guides.length === 1 && gradeFourth(r).after.direct)!,
  )
  guides.candidate.routes.reverse()
  const misplaced = gradeFourth(guides).after
  assert.equal(misplaced.guides.exact, true)
  assert.equal(misplaced.assigned?.guides, false)
  assert.equal(misplaced.direct, false)
})
test('行の水増し、指定外の入力値、部分の欠落、案内本文の欠落を拒む', () => {
  assert.throws(() => fourthReport([...rows, rows[0]], report.sha256, report.advice))
  const fake = structuredClone(rows[0])
  fake.candidate.fields = { income: { amount: 1 } }
  assert.throws(() => gradeFourth(fake), /指定/)
  const pair = structuredClone(rows.find((r) => r.section === 'mixed')!)
  pair.reference.routes.pop()
  assert.throws(() => gradeFourth(pair), /割り当て/)
  assert.throws(() => fourthReport(rows, report.sha256, { ...report.advice, candidate: {} }), /案内/)
})
test(
  '設問と別件をすべて復元し、入力原文は採点記録に含めない',
  { skip: process.env.VERIFY_FOURTH !== '1' },
  async () => {
    const originals = await fourthInputs()
    for (const [i, r] of rows.entries()) {
      const { question, ...wanted } = originals[i]
      const { candidate: _, reference: __, ...sample } = r
      assert.deepEqual(sample, wanted)
      assert.ok(!text.includes(question), r.id)
    }
  },
)
