import assert from 'node:assert/strict'
import test from 'node:test'
import { readFifthLabels } from '../checks/external/fifth-labels.ts'
import { fifthInputs } from '../scripts/fifth-inputs.ts'

test('第5回の予測前に定めた判定、案内、部分対応、入力と未対応の説明を保つ', () => {
  const labels = readFifthLabels()
  const stats = (road: boolean) => {
    const rows = labels.filter((x) => x.source.road === road)
    return [
      rows.length,
      rows.filter((x) => x.expected.length).length,
      rows.filter((x) => x.tag === 'mixed').length,
      rows.filter((x) => x.guides.length).length,
      rows.filter((x) => x.facts).length,
    ]
  }
  assert.deepEqual(stats(false), [40, 7, 3, 9, 0])
  assert.deepEqual(stats(true), [28, 5, 1, 10, 1])
  assert.equal(new Set(labels.map((x) => x.id)).size, 68)
  assert.equal(labels.filter((x) => x.note).length, 68)
  assert.deepEqual(labels.find((x) => x.id === 'teen-2')?.facts, { bikestrip: { strip: 'right' } })
  for (const id of ['junior-6', 'adult-5', 'hokkaido-4', 'teen-6']) {
    const row = labels.find((x) => x.id === id)!
    assert.equal(row.tag, 'vague')
    assert.deepEqual(row.expected, [])
    assert.deepEqual(row.guides, [])
  }
})
test(
  '第5回の合成は2組と4組。交通の正誤問題や部分対応を混ぜない',
  { skip: process.env.VERIFY_FIFTH !== '1' },
  async () => {
    const all = await fifthInputs()
    const pairs = all.filter((x) => x.tag === 'paired')
    assert.equal(all.length, 74)
    assert.equal(pairs.filter((x) => x.section === 'two').length, 2)
    assert.equal(pairs.filter((x) => x.section === 'mixed').length, 4)
    for (const x of pairs)
      for (const part of x.parts) {
        const original = all.find((v) => v.id === part.id)
        assert(original && original.tag !== 'paired' && original.tag !== 'mixed' && !original.source.road)
        assert(x.question.includes(original.question))
        assert.deepEqual(part.expected, original.expected)
      }
  },
)
