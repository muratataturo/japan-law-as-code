import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { digest } from '../checks/external/sampling.ts'
import { expected, prompts } from '../scripts/external-set.ts'
import { labelCommit, overall, original, sections, type Attempt } from '../checks/external/report.ts'
import { supported, mark } from '../checks/external/score.ts'
import summary from '../checks/external/report.json' with { type: 'json' }
import citations from '../checks/external/citations.json' with { type: 'json' }
import plan from '../checks/external/labels/plan.json' with { type: 'json' }
const raw = readFileSync('checks/external/observed.jsonl', 'utf8')
const data: Attempt[] = raw
  .trimEnd()
  .split('\n')
  .map((line) => JSON.parse(line))

test('公開した1,371問と合成30問で質問・回答を保存せず、予測と事前期待値から全指標を復元する', () => {
  assert.equal(data.length, 1401)
  assert.equal(new Set(data.map((x) => x.id)).size, data.length)
  assert.equal(summary.labels, labelCommit)
  assert.equal(summary.sha256, digest(raw))
  assert.equal(new Set(summary.prior).size, 37)
  for (const version of ['baseline', 'candidate'] as const) assert.equal(summary[version], plan[version])
  for (const row of data) {
    const keys = [
      'id',
      'expected',
      'tag',
      'note',
      'section',
      'stratum',
      'source',
      'overlap',
      'baseline',
      'candidate',
    ]
    assert.ok(Object.keys(row).every((k) => keys.includes(k)))
    assert.ok(sections.includes(row.section))
    assert.ok(row.expected.every((id) => supported.has(id)))
    if (row.source) {
      assert.deepEqual(Object.keys(row.source).sort(), ['owner', 'url'])
      assert.match(new URL(row.source.url).hostname, /(?:\.go\.jp|^www\.asukoe\.co\.jp)$/)
    }
    for (const version of ['baseline', 'candidate'] as const) {
      const o = row[version]
      assert.deepEqual(Object.keys(o).sort(), ['mode', 'selected', 'suggestions'])
      assert.ok(['plan', 'dialog', 'choice', 'outside'].includes(o.mode))
      assert.equal(o.mode === 'choice', o.suggestions.length > 0)
      assert.equal(o.mode === 'plan' || o.mode === 'dialog', o.selected.length > 0)
      for (const id of [...o.selected, ...o.suggestions])
        assert.ok(version === 'baseline' ? summary.prior.includes(id) : supported.has(id))
      const m = mark(row, o)
      assert.equal(m.exact, [...row.expected].sort().join('/') === [...o.selected].sort().join('/'))
    }
  }
  assert.deepEqual({ ...overall(data, summary.prior), sha256: digest(raw) }, summary)
})
test('外部の全行と事前ラベルを順に照合し、混在の除外・合成の元行・重複・順序を検査する', () => {
  for (const section of original) {
    const rows = data.filter((x) => x.section === section)
    const labels = expected(section)
    assert.equal(rows.length, labels.length)
    rows.forEach((r, i) => {
      assert.ok(r.source)
      assert.deepEqual(
        { id: r.id, expected: r.expected, tag: r.tag, ...(r.note ? { note: r.note } : {}) },
        labels[i],
      )
    })
  }
  const byId = new Map(data.map((x) => [x.id, x]))
  for (const kind of ['two', 'mixed'] as const) {
    const used = new Set<string>()
    const list = data.filter((x) => x.section === kind)
    assert.equal(list.length, kind === 'two' ? 10 : 20)
    for (const [i, x] of list.entries()) {
      const [k, a, b] = x.id.split('-')
      assert.equal(k, kind)
      const rows = [a, b].map((id) => {
        const r = byId.get(id)!
        assert.ok(r.source && !used.has(id) && r.tag !== 'mixed')
        used.add(id)
        return r
      })
      if (kind === 'mixed') assert.equal(rows[i % 2].expected.length, 1)
      assert.deepEqual(
        rows.flatMap((r) => r.expected),
        x.expected,
      )
      assert.equal(new Set(x.expected).size, kind === 'two' ? 2 : 1)
    }
  }
  if (process.env.VERIFY_LOCAL_FAQ === '1') {
    const all = prompts()
    assert.deepEqual(
      all.map(({ question, ...r }) => {
        assert.ok(question.length <= 300)
        return r
      }),
      data.map(({ baseline, candidate, overlap, ...r }) => {
        assert.ok(baseline && candidate && (!overlap || Object.keys(overlap).length))
        return r
      }),
    )
  }
})
test('初期版で扱えないテーマ・分母ゼロ・混在・資料との重なりを消さずに区別する', () => {
  const { audit, focus, municipal, two } = summary.scores
  assert.deepEqual(
    [audit, focus, municipal].map((g) => g.candidate.inScopeExact.total),
    [10, 16, 14],
  )
  assert.deepEqual(
    [audit, focus, municipal].map((g) => g.candidate.outOfScopeOpened.total),
    [493, 208, 630],
  )
  assert.deepEqual(
    [audit, focus, municipal].map((g) => g.available.candidate.inScopeExact.total),
    [2, 4, 2],
  )
  assert.deepEqual(
    [audit, focus, municipal].map((g) => g.partial.candidate.size),
    [3, 9, 7],
  )
  assert.deepEqual(
    [audit, focus, municipal].map((g) => g.noKnownOverlap.candidate.inScopeExact.total),
    [9, 15, 14],
  )
  assert.equal(municipal.candidate.multiExact.total, 0)
  assert.equal(two.candidate.outOfScopeOpened.total, 0)
})

test('条文照会に進んだ質問を自動で判定テーマを選んだ件数に含めない', () => {
  for (const k of sections) {
    const ids = new Set<string>(citations[k])
    const rows = data.filter((x) => x.section === k && ids.has(x.id))
    assert.equal(rows.length, citations[k].length)
    assert.ok(rows.every((x) => x.candidate.selected.length === 0))
  }
  assert.deepEqual(
    sections.map((k) => citations[k].length),
    [36, 32, 0, 0, 1],
  )
})
