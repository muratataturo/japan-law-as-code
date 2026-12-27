import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { digest } from '../checks/external/sampling.ts'
import { compare9, summary9, type Stored9, type Log9 } from '../checks/external/ninth-grade.ts'
import { instruments9, labelPlan9, originals9, selection9 } from '../checks/external/ninth-labels.ts'
import { protocol9 } from '../checks/external/ninth.ts'
import policy from '../checks/external/ninth-policy.json' with { type: 'json' }
import records from '../checks/external/ninth-first-report.json' with { type: 'json' }
import frozen from '../checks/external/ninth-first-lock.json' with { type: 'json' }
import books from '../checks/external/ninth-first-catalog.json' with { type: 'json' }
import type { Library9 } from '../web/external/ninth-data.ts'

import confirmReport from '../checks/external/ninth-reserve-report.json' with { type: 'json' }
import confirmPlan from '../checks/external/ninth-reserve-lock.json' with { type: 'json' }
import confirmLibrary from '../checks/external/ninth-reserve-catalog.json' with { type: 'json' }
for (const dataset of [
  {
    side: 'first',
    caption: '初回',
    report: records,
    plan: frozen,
    library: books,
    candidate: policy.candidate,
    reference: policy.reference,
    labelPin: '206701fac38d7dd4ad45f4746c99297f433c5121',
    sha: '7728712acd24c82ac266fa3b8743d4d04ede2f67a53c1557c0df438cb5fd12d6',
    summary: {
      single: 210,
      byStatus: { full: 43, partial: 47, clarify: 39, outside: 81 },
      filled: 11,
      blank: 68,
      pairs: 45,
    },
  },
  {
    side: 'reserve',
    caption: '別資料',
    report: confirmReport,
    plan: confirmPlan,
    library: confirmLibrary,
    candidate: 'b9ecd2545812d724b2b0eeb8d3d31d1fbdbc3168',
    reference: policy.candidate,
    labelPin: '86cec8316326b5bdfba2a2ef7374c434bddc51f8',
    sha: '772fc428158aa535faf14639adff362e0252d725f4132967c9f00e4fef10d639',
    summary: {
      single: 212,
      byStatus: { full: 42, partial: 38, clarify: 46, outside: 86 },
      filled: 11,
      blank: 41,
      pairs: 39,
    },
  },
] as const) {
  const { report, plan, library, summary, caption, side } = dataset
  const prefix = 'checks/external/ninth-' + side + '-'
  const { originals, hash } = originals9(side)
  const raw = readFileSync(prefix + 'observed.jsonl', 'utf8')
  const byId = new Map(originals.map((t) => [t.id, t]))
  const logs: Log9[] = raw
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line))
  const stored: Stored9[] = logs.map((log, i) => {
    const id = log.id
    if (i < originals.length) {
      assert.equal(id, originals[i].id)
      return { ...log, targets: [originals[i]] }
    }
    const pair = plan.pairs[i - originals.length]
    assert.equal(id, pair.id)
    return { ...log, targets: pair.ids.map((k) => byId.get(k)!) }
  })
  test('第9回' + caption + '。固定した採録方針、期待値、計測器、実際に使った2版と全件の指紋が一致', () => {
    assert.equal(plan.hash, hash)
    assert.equal(plan.protocol, protocol9)
    assert.equal(plan.selection, selection9)
    assert.equal(report.reference, dataset.reference)
    assert.equal(report.candidate, dataset.candidate)
    assert.equal(report.labels, dataset.labelPin)
    assert.equal(report.lock, digest(readFileSync(labelPlan9(side))))
    assert.equal(report.catalog, digest(readFileSync(prefix + 'catalog.json')))
    assert.equal(report.sha256, digest(raw))
    assert.equal(report.sha256, dataset.sha)
    assert.deepEqual(
      plan.instruments,
      Object.fromEntries(instruments9.map((file) => [file, digest(readFileSync(file))])),
    )
    assert.equal(stored.length, summary.single + summary.pairs)
    assert.equal(new Set(stored.map((x) => x.id)).size, summary.single + summary.pairs)
    assert.equal(new Set(plan.pairs.flatMap((x) => x.ids)).size, summary.pairs * 2)
    assert.deepEqual(plan.summary, summary)
    assert.equal(report.side, side)
    assert.equal(plan.reference, report.reference)
    assert.equal(plan.candidate, report.candidate)
  })
  test(
    '第9回' +
      caption +
      '。各版で使った案内と表示した判断の見出し・根拠・項目を対象版で照合。実際の相談文は入れない',
    () => {
      for (const side of ['reference', 'candidate'] as const) {
        const catalog = (library as Library9)[side]
        assert.equal(catalog.version, report[side])
        for (const row of stored)
          for (const part of row[side]) {
            assert.deepEqual(Object.keys(part.facts).sort(), [...part.rules].sort())
            assert.deepEqual(Object.keys(part.next).sort(), [...part.rules].sort())
            assert(!('question' in part))
            for (const id of [...part.suggestions, ...part.rules]) {
              const rule = catalog.rules[id]
              assert(rule?.name && rule.scope && catalog.laws[rule.primary])
              assert.match(rule.source.sha256, /^[a-f0-9]{64}$/)
              assert.match(rule.source.url, /^https:\/\//)
              for (const name of Object.keys(part.facts[id] ?? {})) assert(rule.fields[name])
            }
            for (const k of part.guides) {
              const advice = catalog.guides[k]
              assert(advice?.title && advice.answer)
              assert(advice.refs.length || advice.sources.length)
              for (const ref of advice.refs) assert(catalog.laws[ref]?.title)
              for (const s of advice.sources) assert.match(s.url, /^https:\/\//)
            }
          }
      }
    },
  )
  test(
    '第9回' + caption + '。公開した分野別・資料別の記録、初回のみの分母、複合2件の入力の差異を再計算',
    () => {
      const all = compare9(stored)
      const single = all.filter((x) => x.targets.length === 1)
      const pairs = all.filter((x) => x.targets.length === 2)
      assert.deepEqual(summary9(single), report.single)
      assert.deepEqual(summary9(pairs), report.pairs)
      for (const [key, totals] of Object.entries(report.groups))
        assert.deepEqual(summary9(single.filter((x) => x.targets[0].group === key)), totals, key)
      for (const [key, totals] of Object.entries(report.sections))
        assert.deepEqual(summary9(single.filter((x) => x.targets[0].section === key)), totals, key)
      if (side === 'reserve') {
        assert.deepEqual(report.single.candidate.direct, { n: 23, total: 80 })
        assert.deepEqual(report.single.candidate.includingInputs, { n: 20, total: 80 })
        assert.deepEqual(report.single.candidate.startedOutside, { n: 16, total: 86 })
        assert.deepEqual(report.single.candidate.clarify, { n: 7, total: 46 })
        assert.deepEqual(report.single.candidate.filled.exact, { n: 0, total: 11 })
        assert.deepEqual(report.pairs.candidate.direct, { n: 3, total: 39 })
        assert.deepEqual(report.pairs.candidate.includingInputs, { n: 1, total: 39 })
        assert.deepEqual(report.pairs.candidate.changedInputs, { n: 0, total: 39 })
        assert.deepEqual(report.single.improve, ['ako-2', 'kaku-5'])
        assert.deepEqual(report.single.decline, [])
        return
      }
      assert.deepEqual(report.single.candidate.direct, { n: 33, total: 90 })
      assert.deepEqual(report.single.candidate.startedOutside, { n: 9, total: 81 })
      assert.deepEqual(report.single.candidate.clarify, { n: 12, total: 39 })
      assert.deepEqual(report.pairs.candidate.direct, { n: 8, total: 45 })
      assert.deepEqual(report.pairs.candidate.changedInputs, { n: 0, total: 45 })
      assert.deepEqual(report.single.decline, ['ygarage-9', 'wage-6'])
    },
  )
}
