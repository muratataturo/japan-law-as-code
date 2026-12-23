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

const prefix = 'checks/external/ninth-first-'
const { originals, hash } = originals9('first')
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
  const pair = frozen.pairs[i - originals.length]
  assert.equal(id, pair.id)
  return { ...log, targets: pair.ids.map((k) => byId.get(k)!) }
})
test('第9回初回。固定した採録方針、期待値、計測器、実際に使った2版と全255件の指紋が一致', () => {
  assert.equal(frozen.hash, hash)
  assert.equal(frozen.protocol, protocol9)
  assert.equal(frozen.selection, selection9)
  assert.equal(records.reference, policy.reference)
  assert.equal(records.candidate, policy.candidate)
  assert.equal(records.labels, '206701fac38d7dd4ad45f4746c99297f433c5121')
  assert.equal(records.lock, digest(readFileSync(labelPlan9('first'))))
  assert.equal(records.catalog, digest(readFileSync(prefix + 'catalog.json')))
  assert.equal(records.sha256, digest(raw))
  assert.equal(records.sha256, '7728712acd24c82ac266fa3b8743d4d04ede2f67a53c1557c0df438cb5fd12d6')
  assert.deepEqual(
    frozen.instruments,
    Object.fromEntries(instruments9.map((file) => [file, digest(readFileSync(file))])),
  )
  assert.equal(stored.length, 255)
  assert.equal(new Set(stored.map((x) => x.id)).size, 255)
  assert.equal(new Set(frozen.pairs.flatMap((x) => x.ids)).size, 90)
  assert.deepEqual(frozen.summary, {
    single: 210,
    byStatus: { full: 43, partial: 47, clarify: 39, outside: 81 },
    filled: 11,
    blank: 68,
    pairs: 45,
  })
})
test('第9回初回。各版で使った案内と表示した判断の見出し・根拠・項目を対象版で照合。実際の相談文は入れない', () => {
  for (const side of ['reference', 'candidate'] as const) {
    const catalog = (books as Library9)[side]
    assert.equal(catalog.version, records[side])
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
})
test('第9回初回。公開した分野別・資料別の記録、初回のみの分母、複合2件の入力の差異を再計算', () => {
  const all = compare9(stored)
  const single = all.filter((x) => x.targets.length === 1)
  const pairs = all.filter((x) => x.targets.length === 2)
  assert.deepEqual(summary9(single), records.single)
  assert.deepEqual(summary9(pairs), records.pairs)
  for (const [key, totals] of Object.entries(records.groups))
    assert.deepEqual(summary9(single.filter((x) => x.targets[0].group === key)), totals, key)
  for (const [key, totals] of Object.entries(records.sections))
    assert.deepEqual(summary9(single.filter((x) => x.targets[0].section === key)), totals, key)
  assert.deepEqual(records.single.candidate.direct, { n: 33, total: 90 })
  assert.deepEqual(records.single.candidate.startedOutside, { n: 9, total: 81 })
  assert.deepEqual(records.single.candidate.clarify, { n: 12, total: 39 })
  assert.deepEqual(records.pairs.candidate.direct, { n: 8, total: 45 })
  assert.deepEqual(records.pairs.candidate.changedInputs, { n: 0, total: 45 })
  assert.deepEqual(records.single.decline, ['ygarage-9', 'wage-6'])
})
