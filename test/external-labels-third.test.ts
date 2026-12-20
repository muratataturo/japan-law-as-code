import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { checkLabel3, readThirdLabels } from '../checks/external/third-labels.ts'
import { digest } from '../checks/external/sampling.ts'
import { thirdInputs } from '../scripts/third-inputs.ts'
import { fieldError } from '../src/engine.ts'
import { getRule } from '../src/registry.ts'
import { guides } from '../src/consult/guides.ts'

test('第3回の予測前の期待値は1行に1件。新出典と道路を分ける', () => {
  const manifest = readFileSync('checks/external/third-labels/plan.json')
  assert.equal(digest(manifest), '70ec70f73f418dcfb45fd2871cc4b30b3399212082e3fed4ca12327f268cd3a1')
  const labels = readThirdLabels()
  const main = labels.filter((x) => x.section !== 'road')
  assert.equal(labels.length, 444)
  assert.equal(new Set(labels.map((x) => x.id)).size, 444)
  assert.equal(main.length, 357)
  assert.equal(main.filter((x) => x.expected.length).length, 12)
  assert.equal(main.filter((x) => x.tag === 'mixed').length, 8)
  assert.equal(main.filter((x) => x.expected.length > 1).length, 1)
  assert.equal(main.filter((x) => x.guides.length).length, 8)
  assert.equal(main.filter((x) => x.facts).length, 1)
  const validGuides = new Set(guides.map((x) => x.id))
  for (const row of labels) {
    for (const id of row.expected) assert(getRule(id))
    for (const id of row.guides) assert(validGuides.has(id))
    for (const [id, fields] of Object.entries(row.facts ?? {})) {
      const rule = getRule(id)!
      for (const [key, value] of Object.entries(fields)) {
        assert(Object.hasOwn(rule.fields, key))
        assert.equal(fieldError(rule.fields[key], value), undefined)
      }
    }
  }
})
test('ラベルの期待と説明の不整合・自動計算の対象ではない項目を検出する', () => {
  const good = { id: 'work-1', tag: 'in' as const, title: '勤務月数を確認', expected: ['leave'], guides: [] }
  checkLabel3(good, good.id)
  assert.throws(() => checkLabel3(good, 'tax-1'))
  assert.throws(() => checkLabel3({ ...good, tag: 'context' }, good.id))
  assert.throws(() => checkLabel3({ ...good, tag: 'mixed' }, good.id))
  assert.throws(() => checkLabel3({ ...good, facts: { suspension: { paid: 0 } } }, good.id))
  assert.throws(() => checkLabel3({ ...good, guides: ['pay-method', 'pay-method'] }, good.id))
})
test('元の4群の原問から合成の組と順序を復元する', { skip: process.env.VERIFY_THIRD !== '1' }, async () => {
  const rows = await thirdInputs()
  const pairs = rows.filter((x) => x.tag === 'paired')
  assert.equal(rows.length, 448)
  assert.deepEqual(
    pairs.map((x) => x.id),
    ['two-work-7-work-6', 'mixed-work-7-family-133', 'mixed-work-25-work-6', 'mixed-work-10-family-134'],
  )
  for (const r of pairs) {
    assert(r.question.length <= 300 && r.question.includes('別件で、'))
    assert(!r.parts.some((p) => p.id.startsWith('road-')))
  }
})
