import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { readSeventhLabels, checkTarget7 } from '../checks/external/seventh-labels.ts'
import { seventhInputs } from '../scripts/seventh-inputs.ts'
import { digest } from '../checks/external/sampling.ts'
import { getRule } from '../src/registry.ts'
import { fieldError } from '../src/engine.ts'
import { guides } from '../src/consult/guides.ts'

test('375件すべてに理由がある。参照する判定・案内・入力欄は存在し、具体値は受け入れ可能', () => {
  assert.equal(
    digest(readFileSync('checks/external/seventh-labels/plan.json')),
    '7278ff334192c295f1a4a4acced0c0976684dc63b8d355eec9d2b1da588a53a4',
  )
  const rows = readSeventhLabels()
  assert.equal(rows.length, 375)
  for (const [group, total, calc, guide, outside] of [
    ['work', 155, 38, 35, 90],
    ['life', 72, 11, 26, 39],
    ['road', 148, 6, 41, 102],
  ] as const) {
    const selected = rows.filter((r) => r.group === group)
    assert.equal(selected.length, total)
    assert.equal(selected.filter((r) => r.expected.length).length, calc)
    assert.equal(selected.filter((r) => r.guides.length).length, guide)
    assert.equal(selected.filter((r) => !r.expected.length && !r.guides.length).length, outside)
  }
  for (const row of rows) {
    assert(!('question' in row))
    for (const id of row.guides)
      assert(
        guides.some((g) => g.id === id),
        id,
      )
    for (const id of row.expected) assert(getRule(id), id)
    for (const [id, fields] of Object.entries(row.facts ?? {})) {
      for (const [key, value] of Object.entries(fields)) {
        const field = getRule(id)!.fields[key]
        assert(field, id + '.' + key)
        if (value !== null) assert.equal(fieldError(field, value), undefined)
      }
    }
  }
  const vague = rows.find((x) => x.id === 'oki-1')!
  assert.equal(vague.tag, 'vague')
  const both = rows.find((x) => x.id === 'tokyoAcc-18')!
  assert.deepEqual(both.expected, ['childcare', 'carebreak'])
  assert.equal(both.facts?.carebreak?.careUsed, null)
  assert.equal(rows.find((r) => r.id === 'cityT-1')!.facts?.resplace?.moved, '2026-03-30')
})
test('期待値に原文・未知の項目・対象外の入力を混ぜられない', () => {
  const target = {
    id: 'a',
    area: '分野',
    title: '確認したいこと',
    tag: 'issue' as const,
    note: '対象が異なる。',
    gap: '個別の資料',
    expected: [],
    guides: [],
  }
  checkTarget7(target, 'a')
  for (const extra of [
    { area: '' },
    { gap: '' },
    { note: '' },
    { question: '原文' },
    { facts: { leave: { days: 0 } } },
    { otherField: '値' },
  ]) {
    assert.throws(() => checkTarget7({ ...target, ...extra }, 'a'))
  }
})
test(
  '第7回は原文375件と別件79組を区別して検査し、各組内で同じ質問を使い回さない',
  { skip: process.env.VERIFY_SEVENTH !== '1' },
  async () => {
    const all = await seventhInputs()
    assert.equal(all.length, 454)
    for (const [kind, n] of [
      ['two', 26],
      ['mixed', 53],
    ] as const) {
      const seen = new Set<string>()
      for (const row of all) {
        if (row.tag !== 'paired' || row.group !== kind) continue
        assert(row.question.length <= 300)
        assert.equal(row.expected.length, kind === 'two' ? 2 : 1)
        assert.equal(new Set(row.expected).size, row.expected.length)
        for (const t of row.parts) {
          assert(!seen.has(t.id))
          seen.add(t.id)
        }
      }
      assert.equal(seen.size, n * 2)
    }
  },
)
