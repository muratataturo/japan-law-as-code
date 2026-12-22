import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { readSixthLabels, checkTarget6, type Target6, type Fields6 } from '../checks/external/sixth-labels.ts'
import { sixthInputs } from '../scripts/sixth-inputs.ts'
import { digest } from '../checks/external/sampling.ts'
import { getRule } from '../src/registry.ts'
import { fieldError } from '../src/engine.ts'
import { salary } from '../src/consult/salary/model.ts'
import { guides } from '../src/consult/guides.ts'

test('第6回の期待値は採用した281問と順番まで対応し、空欄と0を区別する', () => {
  assert.equal(
    digest(readFileSync('checks/external/sixth-labels/plan.json')),
    '6f8520b9e390baf5ab1277d08691032994637060b8d9a42e9ff99c93565e02e8',
  )
  const items = readSixthLabels()
  assert.equal(items.length, 281)
  const rule = (id: string) => (id === 'salary' ? salary : getRule(id))
  for (const item of items) {
    for (const id of item.guides)
      assert(
        guides.some((g) => g.id === id),
        id,
      )
    for (const id of item.expected) assert(rule(id), id)
    for (const [topic, values] of Object.entries(item.facts ?? {})) {
      for (const [key, value] of Object.entries(values)) {
        const field = rule(topic)!.fields[key]
        assert(field, topic + '.' + key)
        if (value !== null) assert.equal(fieldError(field, value), undefined)
      }
    }
  }
  for (const road of [false, true]) {
    const rows = items.filter((x) => x.source.road === road)
    const values = rows.flatMap((x) => Object.values(x.facts ?? {}).flatMap((f) => Object.values(f)))
    assert.deepEqual(
      [
        rows.length,
        rows.filter((x) => x.expected.length).length,
        rows.filter((x) => x.guides.length).length,
        rows.filter((x) => x.expected.length || x.guides.length).length,
        rows.filter((x) => x.gap).length,
        values.filter((v) => v !== null).length,
        values.filter((v) => v === null).length,
      ],
      road ? [98, 31, 51, 61, 48, 10, 32] : [183, 18, 67, 79, 137, 1, 31],
    )
  }
  assert.deepEqual(items.find((x) => x.id === 'labor-2')!.facts, {
    suspension: { paid: 0, averagePay: null, applicability: null },
  })
})

test('未定義の採点欄、別の制度への配点、採点理由のない行を拒む', () => {
  const x: Target6 = {
    id: 'case-1',
    title: '入力欄の確認',
    tag: 'in',
    expected: ['suspension'],
    guides: [],
    facts: { suspension: { paid: 0 } },
    note: '支給された額だけを確認する',
  }
  checkTarget6(x, x.id)
  const invalid: Fields6[] = [
    { premium: { night: null } },
    { suspension: { paid: 1.5 } },
    { suspension: { paid: '' } },
    { suspension: { 'invalid.key': null } },
  ]
  for (const facts of invalid) assert.throws(() => checkTarget6({ ...x, facts }, x.id))
  assert.throws(() => checkTarget6({ ...x, tag: 'mixed' }, x.id))
  assert.throws(() => checkTarget6({ ...x, note: '' }, x.id))
  assert.throws(() => checkTarget6({ ...x, expected: ['suspension', 'suspension'] }, x.id))
})

test(
  '各群で原問を重複使用せず、質問の順番と事前の指紋を照合する',
  { skip: process.env.VERIFY_SIXTH !== '1' },
  async () => {
    const all = await sixthInputs()
    assert.equal(all.length, 347)
    for (const k of ['two', 'mixed'] as const) {
      const used = new Set<string>()
      for (const row of all) {
        if (row.section !== k || row.tag !== 'paired') continue
        assert(row.question.length <= 300)
        assert.equal(row.expected.length, k === 'two' ? 2 : 1)
        assert.deepEqual(
          row.parts.flatMap((p) => p.expected),
          row.expected,
        )
        for (const part of row.parts) {
          assert(!used.has(part.id))
          used.add(part.id)
        }
      }
      assert.equal(used.size, k === 'two' ? 44 : 88)
    }
  },
)
