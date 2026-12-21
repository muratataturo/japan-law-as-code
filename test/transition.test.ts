import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import raw from '../data/provisions.json' with { type: 'json' }
import history from '../data/family-transition.json' with { type: 'json' }
import { parseSnapshot } from '../scripts/source-format.ts'
import { verifyDates, type Transitions } from '../scripts/transition-data.ts'
import { cite } from '../src/source.ts'
import { decide } from '../src/registry.ts'

const ledger = parseSnapshot(raw)
const hash = (s: string) => createHash('sha256').update(s).digest('hex')
test('8項の改正前原文と、改正直後・基準日の原文を本文全体で突き合わせる', () => {
  assert.equal(verifyDates(ledger, history), 8)
  for (const [key, row] of Object.entries(history)) {
    const citation = cite(key)
    assert.deepEqual(citation.transition, row)
    assert.match(row.before.text, /二年/)
    assert.equal(row.before.text.replaceAll('二年', '五年'), citation.text)
    assert.equal(hash(citation.text), row.after.sha256)
    assert.notEqual(row.before.revision, row.after.revision)
  }
  assert.equal(cite('civil.768.1').transition, undefined)
  assert.match(cite('civil.r6n33_3.2').location, /附則.*第3条第2項/)
  assert.match(cite('employeePension.r7n74_10.1').location, /附則.*第10条第1項/)
})
test('偽の改正時期、法令の混同、欠落、ハッシュを計算し直した改ざんも拒む', () => {
  const key = 'civil.768.2'
  const attempts: ((t: Transitions) => void)[] = [
    (t) => {
      delete t[key]
    },
    (t) => {
      t[key].before.asOf = '2026-04-01'
    },
    (t) => {
      t[key].after.asOf = '2026-04-02'
    },
    (t) => {
      t[key].after.effectiveFrom = '2026-03-31'
    },
    (t) => {
      t[key].after.revision = t['employeePension.78_2.1'].after.revision
    },
    (t) => {
      t[key].before.sha256 = t[key].after.sha256
    },
    (t) => {
      t[key].before.text = t[key].before.text.replace('二年', '三年')
      t[key].before.sha256 = hash(t[key].before.text)
    },
  ]
  for (const attempt of attempts) {
    const t: Transitions = structuredClone(history)
    attempt(t)
    assert.throws(() => verifyDates(ledger, t))
  }
})
test('休日調整前の暦日。施行日、年末、閏日の翌日、平年末日から閏年への移動', () => {
  for (const id of ['assetlimit', 'splitlimit']) {
    for (const [divorce, years, first, end] of [
      ['2026-03-31', 2, '2026-04-01', '2028-03-31'],
      ['2026-04-01', 5, '2026-04-02', '2031-04-01'],
      ['2026-02-28', 2, '2026-03-01', '2028-02-29'],
      ['2024-02-28', 2, '2024-02-29', '2026-02-28'],
      ['2024-02-29', 2, '2024-03-01', '2026-02-28'],
      ['2025-12-31', 2, '2026-01-01', '2027-12-31'],
      ['2026-12-18', 5, '2026-12-19', '2031-12-18'],
    ]) {
      const d = decide(id, { divorce, applicability: 'standard' })
      assert.deepEqual(d.values, { years, first, end })
      assert.ok(d.refs.some((r) => cite(r).transition))
      assert.match(d.detail, /休日/)
    }
    assert.equal(decide(id, { applicability: 'review' }).status, 'review')
    assert.equal(decide(id, { divorce: '2026-12-19' }).status, 'review')
  }
})
