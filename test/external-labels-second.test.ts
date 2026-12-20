import test from 'node:test'
import assert from 'node:assert/strict'
import { guides } from '../src/consult/guides.ts'
import { rules } from '../src/registry.ts'
import { readSecondLabels } from '../checks/external/second-labels.ts'
import { readSecond } from '../scripts/read-second.ts'

test('第2回の588問の期待値を固定し、直接の案内と計算の範囲を分ける', () => {
  const rows = readSecondLabels()
  const known = new Set(guides.map((g) => g.id))
  const calculations = new Set([...rules.map((r) => r.id), 'salary'])
  assert.equal(rows.length, 588)
  for (const row of rows) {
    for (const id of row.expected) assert(calculations.has(id), id)
    for (const id of row.guides) assert(known.has(id), id)
  }
  assert.equal(rows.filter((row) => row.expected.length).length, 39)
  assert.equal(rows.filter((row) => row.guides.length).length, 9)
  assert.equal(rows.filter((row) => row.guides.length && !row.expected.length).length, 6)
})
test(
  '原問の出典・順番を守り、採点したIDとの過不足を検査する',
  { skip: process.env.VERIFY_SECOND !== '1' },
  () => {
    const keys = ({ id, section }: { id: string; section: string }) => [id, section]
    assert.deepEqual(readSecondLabels().map(keys), readSecond().rows.map(keys))
  },
)
