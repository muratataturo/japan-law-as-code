import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { digest } from '../checks/external/sampling.ts'
import { pins8, report8, grade8, type Attempt8 } from '../checks/external/eighth-report.ts'
import { readLabels8 } from '../checks/external/eighth-labels.ts'
import { shownKey } from '../scripts/eighth-version.ts'
import report from '../checks/external/eighth-audit-report.json' with { type: 'json' }
import catalog from '../checks/external/eighth-audit-catalog.json' with { type: 'json' }

const base = 'checks/external/eighth-audit'
const raw = readFileSync(base + '-observed.jsonl', 'utf8')
const rows: Attempt8[] = raw
  .trimEnd()
  .split('\n')
  .map((s) => JSON.parse(s))
const original = rows.filter((x) => x.tag !== 'paired')
const pairs = rows.filter((x) => x.tag === 'paired')

test('初回の14資料と合成76件には確認用の設問も質問の原文も含めない', () => {
  const { index, originals } = readLabels8('audit')
  assert.equal(
    digest(readFileSync(base + '/plan.json')),
    '1cfd5f77b52e408906d2294119720d703f97981ade45fdc0bf436d20e56115ce',
  )
  assert.deepEqual(
    original.map(({ reference, candidate, ...row }) => {
      assert(reference && candidate)
      return row
    }),
    originals,
  )
  assert.equal(original.length, 393)
  assert.equal(pairs.length, 76)
  assert.equal(new Set(rows.map((x) => x.id)).size, 469)
  assert(rows.every((x) => !Object.hasOwn(x, 'question')))
  const targets = new Map(
    originals.map(({ source, section, group, ...t }) => {
      assert(source.sha256 && section && group)
      return [t.id, t]
    }),
  )
  for (const section of ['two', 'mixed'] as const) {
    const group = pairs.filter((x) => x.section === section)
    assert.equal(group.length, index.pairs[section].size)
    const seen = new Set<string>()
    for (const p of group) {
      assert.equal(p.id, [section, ...p.parts.map((x) => x.id)].join('-'))
      for (const t of p.parts) {
        assert.deepEqual(t, targets.get(t.id))
        assert(!seen.has(t.id))
        seen.add(t.id)
      }
      assert.deepEqual(
        p.expected,
        p.parts.flatMap((t) => t.expected),
      )
      assert.deepEqual(p.guides, [...new Set(p.parts.flatMap((t) => t.guides))])
    }
  }
})
test('第8回初回の全観測から集計、表示と照合する。分母が0の指標は0件のまま', () => {
  assert.equal(digest(raw), '06d3c8b9edf30ebad906d84f044e7fcbe82c648302cd473035f370cf54275889')
  assert.equal(
    digest(readFileSync(base + '-report.json')),
    '68cc2eaa7c0abf2cc0d8bbb565b2646428ca13f5a4a06ff6a268fe2b7f87960b',
  )
  assert.equal(
    digest(readFileSync(base + '-catalog.json')),
    '4b6ac9cdc77314c5e6b3df751e104a669f513b7d902d184e6d7dc65dff0130b1',
  )
  assert.deepEqual(report8(rows, 'audit', pins8.audit, report.advice, raw), report)
  const { single, road, roadsWithoutAkita, pairs } = report.groups
  assert.deepEqual(single.candidate.direct, { n: 36, total: 108 })
  assert.deepEqual(single.candidate.withInputs, { n: 30, total: 108 })
  assert.deepEqual(single.candidate.startedOutside, { n: 22, total: 285 })
  assert.deepEqual(road.candidate.direct, { n: 14, total: 40 })
  assert.deepEqual(roadsWithoutAkita.candidate.direct, { n: 6, total: 13 })
  assert.deepEqual(pairs.candidate.irrelevant, { n: 0, total: 0 })
  assert.deepEqual(pairs.candidate.direct, { n: 14, total: 76 })
  assert.equal(single.candidate.explicit.exact.n, 1)
  assert.equal(single.candidate.explicit.unavailable, 11)
  assert.equal(single.candidate.blank.unavailable, 64)
  assert.equal(single.candidate.ambiguous, 54)
  assert.equal(single.candidate.ambiguousWithPrompt, 0)
  for (const side of ['candidate', 'reference'] as const) {
    assert.equal(catalog[side].version, pins8.audit[side])
    for (const row of rows) {
      const r = row[side],
        o = r.observed
      for (const id of [
        ...o.selected,
        ...o.suggestions,
        ...(o.parts ?? []).flatMap((p) => p.suggestions),
        ...(side === 'candidate' ? row.expected : []),
      ])
        assert(Object.hasOwn(catalog[side].rules, id), id)
      for (const id of [...r.parts.flatMap((p) => p.guides), ...(side === 'candidate' ? row.guides : [])])
        assert(Object.hasOwn(report.advice[side], id), id)
    }
    for (const ref of Object.values(report.advice[side]).flatMap((g) => g.refs))
      assert(Object.hasOwn(catalog[side].laws, ref), ref)
  }
})
test('案内の共通IDで説明違いを隠さず、空欄と未開始、明示値と推測、組の順番を区別する', () => {
  const view = structuredClone(rows.find((x) => x.id === 'daito-17')!)
  assert.equal(grade8(view).candidate.direct, true)
  assert.equal(view.guides[0], shownKey('resident-direct', 'side-collection'))
  view.candidate.parts[0].guides = [shownKey('resident-direct', 'yearly-slips')]
  assert.equal(grade8(view).candidate.direct, false)
  const x = structuredClone(rows.find((x) => x.id === 'akita-100')!)
  const filled = () => grade8(x).candidate.fields.find((f) => f.key === 'carried')?.state
  assert.equal(filled(), 'missing')
  x.candidate.parts[0].fields.liccarry.carried = 'paper'
  assert.equal(filled(), 'wrong')
  x.candidate.parts[0].fields.liccarry.carried = 'image'
  assert.equal(filled(), 'correct')
  const unopened = grade8(rows.find((x) => x.id === 'kana-6')!).candidate
  assert.equal(unopened.fields.find((x) => x.key === 'workers')?.state, 'unavailable')
  const pair = structuredClone(pairs.find((x) => grade8(x).candidate.direct)!)
  const [a, b] = pair.candidate.parts
  ;[a.origin, b.origin] = [b.origin, a.origin]
  assert.equal(grade8(pair).candidate.assigned, false)
  assert.equal(grade8(pair).candidate.direct, false)
})
