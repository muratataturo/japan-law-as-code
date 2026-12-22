import test from 'node:test'
import assert from 'node:assert/strict'
import { readFourthLabels } from '../checks/external/fourth-labels.ts'
import { fourthInputs } from '../scripts/fourth-inputs.ts'
import { guides } from '../src/consult/guides.ts'
import { rules } from '../src/registry.ts'
import { checkLabel3 } from '../checks/external/third-labels.ts'

test('第4回の全設問に事前指定した判定・案内・明示入力の期待値があり、原文、解答、実測を含まない', () => {
  const rows = readFourthLabels()
  const ids = rules.map((x) => x.id).concat('salary')
  const main = rows.filter((x) => x.section !== 'quiz')
  const road = main.filter((r) => r.source.traffic)
  assert.equal(rows.length, 143)
  assert.equal(main.length, 135)
  assert.equal(main.filter((x) => x.expected.length).length, 5)
  assert.equal(main.filter((x) => x.guides.length).length, 11)
  assert.equal(main.filter((x) => x.facts).length, 1)
  assert.equal(road.length, 14)
  assert.equal(road.filter((x) => x.expected.length).length, 2)
  assert.equal(rows.filter((x) => x.section === 'quiz' && x.expected.length).length, 3)
  for (const row of rows) {
    for (const id of row.expected) assert.ok(ids.includes(id), id)
    for (const id of row.guides)
      assert.ok(
        guides.some((g) => g.id === id),
        id,
      )
    assert.equal('question' in row, false)
    assert.equal('answer' in row, false)
  }
  const { section: _, source: __, ...row } = rows[0]
  for (const bad of [
    { ...row, tag: 'in' as const },
    { ...row, actual: [] },
    { ...row, guides: ['bike-lane', 'bike-lane'] },
    { ...row, facts: { unknown: { count: 1 } } },
  ])
    assert.throws(() => checkLabel3(bad, row.id))
})
test(
  '合成は単独の質問から再現する。交通クイズと別件を混ぜず、前後の割当てを保つ',
  { skip: process.env.VERIFY_FOURTH !== '1' },
  async () => {
    const rows = await fourthInputs()
    assert.equal(rows.length, 150)
    assert.equal(rows.filter((r) => r.section === 'two').length, 2)
    assert.equal(rows.filter((r) => r.section === 'mixed').length, 5)
    for (const row of rows) {
      if (row.tag !== 'paired') continue
      assert.equal(row.parts.length, 2)
      assert.ok(row.question.length <= 300)
      assert.deepEqual(
        row.expected,
        row.parts.flatMap((r) => r.expected),
      )
      assert.deepEqual(row.guides, [...new Set(row.parts.flatMap((r) => r.guides))])
      for (const [i, t] of row.parts.entries()) {
        const item = rows.find((o) => o.id === t.id)
        assert.ok(item && item.tag !== 'paired' && item.section !== 'quiz')
        assert.deepEqual(item.expected, t.expected)
        assert.deepEqual(item.guides, t.guides)
        assert.ok(row.question.split('別件で、')[i].startsWith(item.question))
      }
    }
  },
)
