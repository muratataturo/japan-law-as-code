import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { digest } from '../checks/external/sampling.ts'
import { pins8, report8, grade8, type Attempt8 } from '../checks/external/eighth-report.ts'
import { readLabels8 } from '../checks/external/eighth-labels.ts'
import report from '../checks/external/eighth-confirm-report.json' with { type: 'json' }
import catalog from '../checks/external/eighth-confirm-catalog.json' with { type: 'json' }

const base = 'checks/external/eighth-confirm'
const raw = readFileSync(base + '-observed.jsonl', 'utf8')
const rows: Attempt8[] = raw
  .trimEnd()
  .split('\n')
  .map((s) => JSON.parse(s))
const solo = rows.filter((r) => r.tag !== 'paired')
const pairs = rows.filter((r) => r.tag === 'paired')
test('別資料の159問と合成19組は予測前の資料、期待値、版の組と一致し、初回からの転載を含めない', () => {
  const { index, originals } = readLabels8('confirm')
  const audit = readLabels8('audit')
  const earlier = new Set(
    audit.originals.flatMap((t) => [t.section, t.id, t.source.sha256, t.source.listing]),
  )
  assert.equal(
    digest(readFileSync(base + '/plan.json')),
    '585c8c929c591b089d7ab0c498411bf79c172dd4c524b788db725400a3f3e2b8',
  )
  assert.equal(pins8.audit.candidate, pins8.confirm.reference)
  assert.equal(pins8.confirm.reference, index.reference)
  assert.equal(pins8.confirm.candidate, index.candidate)
  assert.equal(new Set(solo.map((t) => t.section)).size, 10)
  assert.equal(solo.length, 159)
  assert.equal(pairs.length, 19)
  assert.equal(new Set(rows.map((t) => t.id)).size, 178)
  assert(!raw.includes('"question":'))
  assert.deepEqual(
    solo.map(({ candidate, reference, ...t }) => {
      assert(reference && candidate)
      assert([t.id, t.section, t.source.sha256, t.source.listing].every((x) => !earlier.has(x)))
      return t
    }),
    originals,
  )
  const source = new Map(
    originals.map(({ source, group, section, ...t }) => {
      assert(source && group && section)
      return [t.id, t]
    }),
  )
  for (const section of ['mixed', 'two'] as const) {
    const list = pairs.filter((x) => x.section === section)
    assert.equal(list.length, index.pairs[section].size)
    const ids = list.flatMap((x) => x.parts.map((t) => t.id))
    assert.equal(new Set(ids).size, ids.length)
    for (const p of list) {
      assert.equal(p.parts.length, 2)
      assert.equal(p.id, [section, ...p.parts.map((x) => x.id)].join('-'))
      for (const t of p.parts) assert.deepEqual(t, source.get(t.id))
      assert.deepEqual(p.guides, [...new Set(p.parts.flatMap((x) => x.guides))])
      assert.deepEqual(
        p.expected,
        p.parts.flatMap((x) => x.expected),
      )
    }
  }
})
test('第8回の別資料を再集計し、対象外での開始と、案内だけ必要なときの余計な開始を区別する', () => {
  assert.equal(digest(raw), 'c7bd5de6ee8a09b0e8be277809eaf9dcd0e1fb62601fd4d7650a4503852f6a8b')
  assert.equal(
    digest(readFileSync(base + '-report.json')),
    'c9073ffd4b41a50b79234a7aebe8d159ea97244b47498b33db8df3f62bc2e886',
  )
  assert.equal(
    digest(readFileSync(base + '-catalog.json')),
    '69d89c65e36a001335f4a86383ea0e533161f4bb6dace1d2298a2f3d9eb09567',
  )
  assert.deepEqual(report8(rows, 'confirm', pins8.confirm, report.advice, raw), report)
  const { single, work, road, life, pairs, two, mixed, bunkyo } = report.groups
  assert.deepEqual(single.reference.direct, { n: 14, total: 65 })
  assert.deepEqual(single.candidate.direct, { n: 20, total: 65 })
  assert.deepEqual(single.candidate.withInputs, single.candidate.direct)
  assert.deepEqual(single.candidate.explicit.exact, { n: 0, total: 0 })
  assert.deepEqual(single.candidate.blank.exact, { n: 22, total: 41 })
  assert.equal(single.candidate.blank.unavailable, 19)
  assert.deepEqual(single.candidate.startedOutside, { n: 0, total: 94 })
  assert.deepEqual(single.candidate.irrelevant, { n: 3, total: 94 })
  assert.deepEqual(single.candidate.outOfScopeOpened, { n: 8, total: 145 })
  assert.deepEqual(single.candidate.noRelevant, { n: 37, total: 65 })
  assert.deepEqual(
    [work, life, road, pairs, two, mixed, bunkyo].map(({ candidate: c }) => [
      c.direct.n,
      c.direct.total,
      c.size,
    ]),
    [
      [5, 21, 32],
      [9, 26, 89],
      [6, 18, 38],
      [3, 19, 19],
      [0, 6, 6],
      [3, 13, 13],
      [0, 0, 20],
    ],
  )
  assert.equal(single.candidate.ambiguousWithPrompt, 0)
  assert.equal(single.candidate.ambiguous, 4)
  assert.equal(solo.filter((t) => t.gap).length, 135)
  for (const side of ['reference', 'candidate'] as const) {
    assert.equal(catalog[side].version, pins8.confirm[side])
    for (const row of rows) {
      const o = row[side].observed
      for (const k of [
        ...o.selected,
        ...o.suggestions,
        ...(o.parts ?? []).flatMap((p) => p.suggestions),
        ...(side === 'candidate' ? row.expected : []),
      ])
        assert(Object.hasOwn(catalog[side].rules, k), k)
      for (const id of [
        ...row[side].parts.flatMap((p) => p.guides),
        ...(side === 'candidate' ? row.guides : []),
      ])
        assert(Object.hasOwn(report.advice[side], id), id)
    }
    for (const ref of Object.values(report.advice[side]).flatMap((g) => g.refs))
      assert(Object.hasOwn(catalog[side].laws, ref), ref)
  }
})
test('別資料でも、県名の推測、案内の取り違え、別件の入替えと記録の改変を検出する', () => {
  const r = structuredClone(solo.find((x) => x.id === 'miyagi-7')!)
  const state = () => grade8(r).candidate.fields.find((f) => f.key === 'prefecture')!.state
  assert.equal(state(), 'correct')
  r.candidate.parts[0].fields.wage.prefecture = '宮城県'
  assert.equal(state(), 'wrong')
  const item = structuredClone(solo.find((x) => x.id === 'miyagi-20')!)
  assert.equal(grade8(item).candidate.anyRelevant, false)
  const pair = structuredClone(pairs.find((p) => grade8(p).candidate.direct)!)
  const [a, b] = pair.candidate.parts
  ;[a.origin, b.origin] = [b.origin, a.origin]
  assert.equal(grade8(pair).candidate.direct, false)
  assert.equal(grade8(pair).candidate.assigned, false)
  assert.notEqual(digest(raw.replace('miyagi-7', 'miyagi-8')), report.sha256)
})
