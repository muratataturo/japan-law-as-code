import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { digest } from '../checks/external/sampling.ts'
import { type Observation, supported } from '../checks/external/score.ts'
import { sections, type Attempt } from '../checks/external/report.ts'
import {
  joinReadings,
  regressionReport,
  statsFor,
  assess,
  type Advice,
  type Reading,
} from '../checks/external/regression.ts'
import summary from '../checks/external/after.json' with { type: 'json' }
import initial from '../checks/external/report.json' with { type: 'json' }

const source = readFileSync('checks/external/observed.jsonl', 'utf8')
const raw = readFileSync('checks/external/after.jsonl', 'utf8')
const samples: Attempt[] = source
  .trimEnd()
  .split('\n')
  .map((line) => JSON.parse(line))
const data: Reading[] = raw
  .trimEnd()
  .split('\n')
  .map((line) => JSON.parse(line))
const rows = joinReadings(samples, data)
const advice: Record<string, Advice> = summary.advice
const ids = new Map(samples.map((r) => [r.id, r]))
function check(observed: Observation) {
  const { parts, mode, selected, suggestions } = observed
  assert.deepEqual(
    Object.keys(observed).sort(),
    parts ? ['mode', 'parts', 'selected', 'suggestions'] : ['mode', 'selected', 'suggestions'],
  )
  for (const list of [selected, suggestions]) {
    assert.equal(new Set(list).size, list.length)
    for (const id of list) assert.ok(supported.has(id))
  }
  if (parts) {
    for (const p of parts) {
      assert.equal(p.parts, undefined)
      check(p)
    }
    assert.deepEqual([...new Set(parts.flatMap((x) => x.selected))], selected)
    assert.deepEqual(
      [...new Set(parts.flatMap((x) => x.suggestions))].filter((id) => !selected.includes(id)),
      suggestions,
    )
  }
  assert.ok(['plan', 'dialog', 'choice', 'outside', 'batch'].includes(mode))
  assert.equal(!!selected.length, ['plan', 'dialog', 'batch'].includes(mode))
  assert.equal(mode === 'choice', !selected.length && !!suggestions.length)
}
test('修正に使った再測定1,401件を初回のIDと結合。質問や回答を含めず版・指紋・経路・集計を再現する', () => {
  assert.equal(data.length, 1401)
  assert.equal(
    digest(readFileSync('checks/external/after.json')),
    '2d27980d99fd8959532de49aa63a2a05967bd90ea678c09b8aae2b877846e23b',
  )
  assert.equal(summary.after, 'a58e3c19cb53ddd542c77d6307eed693cb38bbcd')
  assert.equal(summary.sha256, 'eb55b0b152c7547b19f6f6e721344c5b53f80c92a47b44e81fdef64ab79d84e8')
  assert.equal(initial.sha256, digest(source))
  const keys = new Set<string>()
  for (const r of data) {
    assert.deepEqual(Object.keys(r).sort(), ['id', 'observed', 'routes'])
    check(r.observed)
    for (const item of r.routes) {
      assert.deepEqual(Object.keys(item).sort(), ['article', 'guides'])
      assert.equal(typeof item.article, 'boolean')
      if (item.article) assert.deepEqual(item.guides, [])
      for (const k of item.guides) {
        assert.ok(
          Object.hasOwn(advice, k) &&
            advice[k].title.trim() &&
            advice[k].answer.trim() &&
            advice[k].limit.trim(),
        )
        assert.ok(advice[k].sources.length)
        for (const ref of advice[k].sources) {
          assert.equal(new URL(ref.url).protocol, 'https:')
          assert.ok(ref.title.trim())
        }
        keys.add(k)
      }
    }
  }
  assert.deepEqual(new Set(Object.keys(advice)), keys)
  assert.deepEqual(regressionReport(rows, digest(source), digest(raw), advice), summary)
})
test('初回の誤開始を解消しても未案内として残す。合成を元質問の分母に混ぜない', () => {
  const counts = sections.map((k) => statsFor(rows.filter((x) => x.sample.section === k)))
  assert.deepEqual(
    counts.map((x) => x.stopped),
    [38, 60, 11, 0, 0],
  )
  assert.deepEqual(
    counts.map((x) => x.recovered),
    [5, 8, 5, 6, 11],
  )
  assert.deepEqual(
    counts.map((x) => x.outside.guide),
    [40, 44, 7, 0, 0],
  )
  assert.deepEqual(
    counts.map((x) => x.outside.article),
    [36, 30, 0, 0, 0],
  )
  assert.deepEqual(
    counts.map((x) => x.outside.neither),
    [417, 134, 623, 0, 0],
  )
  assert.deepEqual(
    counts.map((x) => x.parts.n),
    [0, 0, 0, 10, 20],
  )
  for (const { outside, parts, after } of counts) {
    assert.equal(outside.guide + outside.article + outside.opened + outside.neither, outside.total)
    assert.equal(parts.n, parts.total)
    assert.equal(after.inScopeExact.n, after.inScopeExact.total)
    assert.equal(after.outOfScopeOpened.n, 0)
  }
})
test('結合順や件数を誤ると失敗し、合計のテーマが同じでも違う案件への割当を検出する', () => {
  for (const rows of [[], data.slice(1), [...data].reverse(), [data[1], ...data.slice(1)]])
    assert.throws(() => joinReadings(samples, rows))
  for (const section of ['two', 'mixed']) {
    const e = rows.find((r) => r.sample.section === section)!
    const copy = structuredClone(e.reading)
    copy.observed.parts!.reverse()
    const changed = assess(e.sample, copy, ids)
    assert.ok(changed.row.exact && !changed.partsExact)
    assert.deepEqual(statsFor([changed]).parts, { n: 0, total: 1 })
    copy.routes.pop()
    assert.throws(() => assess(e.sample, copy, ids))
    delete copy.observed.parts
    assert.equal(assess(e.sample, copy, ids).partsExact, false)
    assert.throws(() => assess(e.sample, copy, new Map()))
  }
  const row = rows.find((x) => x.first.exact && x.row.selected.length)!
  const wrong = assess(
    row.sample,
    { ...row.reading, observed: { mode: 'outside', selected: [], suggestions: [] } },
    ids,
  )
  assert.equal(wrong.change, 'regressed')
  assert.equal(statsFor([wrong]).regressed, 1)
})
