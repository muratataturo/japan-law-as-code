import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { readSecondLabels } from '../checks/external/second-labels.ts'
import { digest } from '../checks/external/sampling.ts'
import { secondInputs } from '../scripts/second-inputs.ts'
import { fraction } from '../checks/external/score.ts'
import {
  grade,
  groups,
  secondMetrics,
  secondReport,
  type SecondAttempt,
  type Target,
} from '../checks/external/second-report.ts'
import summary from '../checks/external/second-report.json' with { type: 'json' }
const raw = readFileSync('checks/external/second-observed.jsonl', 'utf8')
const rows: SecondAttempt[] = raw
  .trimEnd()
  .split('\n')
  .map((line) => JSON.parse(line))
const keys = ({ id, expected, guides }: Target) => ({ id, expected, guides })

test('固定した計算と案内を使い、外部の原問588件と合成33件を混ぜずに再集計できる', () => {
  assert.equal(digest(raw), '00330de5403f535b0dbc72660e3b93bfb4c6331d8d0b3dd5eea32d933d9aadf5')
  assert.deepEqual(secondReport(rows, digest(raw), summary.advice), summary)
  assert.deepEqual(
    groups.map((k) => rows.filter((r) => r.section === k).length),
    [491, 77, 20, 11, 22],
  )
  assert.equal(new Set(rows.map((x) => x.id)).size, 621)
  assert(!/"(?:question|text|answer)"\s*:/.test(raw))
  const labels = readSecondLabels()
  for (const [i, label] of labels.entries()) {
    const { baseline, candidate, source, overlap, ...rest } = rows[i]
    assert.deepEqual(rest, label)
    assert.ok(baseline && candidate && overlap)
    assert.ok(source?.owner && source.group)
    assert.equal(new URL(source.url).protocol, 'https:')
  }
  for (const row of rows) {
    for (const id of [...row.guides, ...row.candidate.routes.flatMap((r) => r.guides)])
      assert(Object.hasOwn(summary.advice, id))
  }
  const { originals, paired } = summary
  assert.deepEqual(originals.before.inScopeExact, fraction(15, 39))
  assert.deepEqual(originals.after.inScopeExact, fraction(15, 39))
  assert.deepEqual(originals.before.outOfScopeOpened, fraction(43, 549))
  assert.deepEqual(originals.after.outOfScopeOpened, fraction(32, 549))
  assert.deepEqual(originals.after.exactWhenOpened, fraction(15, 49))
  assert.deepEqual(originals.guidePrecision, fraction(6, 25))
  assert.deepEqual(originals.guideRecall, fraction(6, 9))
  assert.deepEqual(paired.after.partExact, fraction(8, 33))
  assert.deepEqual(originals.outside, { guided: 23, lookup: 42, neither: 452 })
  assert.equal(summary.overlap.count, 5)
  assert.equal(summary.withoutOverlap.after.size, 583)
})
test('すべての合成は異なる原問を順に参照し、同じ群内で重複しない', () => {
  const base = new Map(rows.slice(0, 588).map((x) => [x.id, x]))
  const used = new Set<string>()
  for (const row of rows.slice(588)) {
    assert.equal(row.tag, 'paired')
    assert.ok(row.parts)
    assert.equal(row.id, [row.section, ...row.parts.map((x) => x.id)].join('-'))
    for (const part of row.parts) {
      const original = base.get(part.id)!
      assert.notEqual(original.tag, 'mixed')
      assert.deepEqual(keys(original), part)
      const key = row.section + '/' + part.id
      assert(!used.has(key))
      used.add(key)
    }
    assert.deepEqual(
      row.expected,
      row.parts.flatMap((x) => x.expected),
    )
    assert.deepEqual(row.guides, [...new Set(row.parts.flatMap((x) => x.guides))])
    assert.equal(row.expected.length, row.section === 'two' ? 2 : 1)
  }
})
test('順番を交換した別件と、まとめて開始した別件はテーマ集合が同じでも割り当て不一致', () => {
  const row = structuredClone(rows.find((r) => r.section === 'two' && grade(r).afterParts)!)
  row.candidate.observed.parts!.reverse()
  const result = grade(row)
  assert.ok(result.after.exact)
  assert.equal(result.afterParts, false)
  delete row.candidate.observed.parts
  row.candidate.routes = [{ article: false, guides: [] }]
  assert.equal(grade(row).afterParts, false)
  row.candidate.routes = [{ article: true, guides: ['a'] }]
  assert.throws(() => grade(row))
})
test('同じ案内を二回出した場合も1問1IDで採点し、付ける先の誤りも残す', () => {
  const row = structuredClone(rows.find((r) => r.parts && r.guides.length === 1)!)
  row.candidate.observed.parts = [row.baseline, row.baseline]
  row.candidate.routes = [0, 1].map(() => ({ article: false, guides: row.guides }))
  const report = secondMetrics([grade(row)])
  assert.deepEqual(report.guideRecall, fraction(1, 1))
  assert.deepEqual(report.guidePrecision, fraction(1, 1))
  assert.deepEqual(report.guidePartExact, fraction(0, 1))
  assert.deepEqual(secondMetrics([]).guideRecall, fraction(0, 0))
})
test(
  '手元に原本がある場合、合成順・出典・期待値の全項目を照合',
  { skip: process.env.VERIFY_SECOND !== '1' },
  () => {
    const inputs = secondInputs().map(({ question, ...x }) => x)
    assert.deepEqual(
      rows.map(({ baseline, candidate, overlap, ...x }) => x),
      inputs,
    )
  },
)

test('表示用の見出しは個別の原問と一対一で対応し、予測には渡さない', () => {
  const titles: Record<string, string> = JSON.parse(readFileSync('web/external/topics.json', 'utf8'))
  assert.deepEqual(
    Object.keys(titles),
    rows.slice(0, 588).map((x) => x.id),
  )
  for (const title of Object.values(titles)) {
    assert.ok(title.trim().length > 0 && title.length <= 35)
    assert(!title.includes('\n'))
  }
  assert(!raw.includes('"caption":'))
  assert(!readFileSync('scripts/replay-second.ts', 'utf8').includes('topics.json'))
})
