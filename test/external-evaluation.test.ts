import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  evaluate,
  fraction,
  interval,
  mark,
  observe,
  parseGoldLines,
  summarize,
} from '../checks/external/score.ts'
import { digest, govArchive, nearDuplicate, sampleCorpus, skeleton } from '../checks/external/sampling.ts'
import split from '../checks/external/split.json' with { type: 'json' }

test('対象外で候補だけを表示した場合と、誤って判定を始めた場合を区別する', () => {
  const m = summarize([
    mark(
      { id: '1', expected: ['leave', 'break'] },
      { mode: 'plan', selected: ['break', 'leave'], suggestions: [] },
    ),
    mark({ id: '2', expected: ['salary', 'gift'] }, { mode: 'dialog', selected: ['gift'], suggestions: [] }),
    mark(
      { id: '3', expected: ['income'] },
      { mode: 'choice', selected: [], suggestions: ['gift', 'income'] },
    ),
    mark({ id: '4', expected: [] }, { mode: 'choice', selected: [], suggestions: ['adult'] }),
    mark({ id: '5', expected: [] }, { mode: 'outside', selected: [], suggestions: [] }),
    mark({ id: '6', expected: [] }, { mode: 'dialog', selected: ['break'], suggestions: [] }),
  ])
  assert.deepEqual(m.inScopeExact, { n: 1, total: 3 })
  assert.deepEqual(m.multiExact, { n: 1, total: 2 })
  assert.deepEqual(m.coverage, { n: 3, total: 6 })
  assert.deepEqual(m.exactWhenOpened, { n: 1, total: 3 })
  assert.deepEqual(m.outOfScopeOpened, { n: 1, total: 3 })
  assert.deepEqual(m.outOfScopeChoice, { n: 1, total: 3 })
  assert.deepEqual(m.noCandidate, { n: 1, total: 3 })
  assert.deepEqual(m.abstainInScope, { n: 1, total: 3 })
  assert.deepEqual(m.recoverable, { n: 2, total: 3 })
  assert.deepEqual(m.topicPrecision, { n: 3, total: 4 })
  assert.deepEqual(m.topicRecall, { n: 3, total: 5 })
  assert.deepEqual(m.topicF1, { n: 6, total: 9 })
  assert.throws(() =>
    mark({ id: '7', expected: [] }, { mode: 'plan', selected: ['gift', 'gift'], suggestions: [] }),
  )
})
test('正答数が同じでも母数を表示する。対象なしを100%に変えない', () => {
  const result = summarize([])
  assert.equal(interval(result.topicPrecision), null)
  assert.equal(interval(result.topicF1), null)
  assert.equal(interval(fraction(0, 10))!.low, 0)
  assert.equal(interval(fraction(1, 1))!.high, 1)
  assert.ok(Math.abs(interval(fraction(5, 10))!.low - 0.236593) < 0.00001)
  for (const n of [-1, 1.5, 3, Infinity, NaN]) assert.throws(() => fraction(n, 2))
})
test('非公開の持ち込み検査もAskの最初の画面を採点し、質問文・推定金額を出力に含めない', () => {
  const q = '年収5000万のそれぞれの税金について教えて'
  const data = [
    { id: 'n1', question: q, expected: ['salary'] },
    { id: 'n2', question: '年休と休憩は？', expected: ['leave', 'break'] },
    { id: 'n3', question: '明日の東京の天気は？', expected: [] },
  ]
  const result = evaluate(parseGoldLines('\ufeff' + data.map((y) => JSON.stringify(y)).join('\r\n')))
  assert.equal(
    result.rows.every((r) => r.exact),
    true,
  )
  assert.equal(result.rows[0].mode, observe(q).mode)
  assert.equal(result.rows[2].mode, 'outside')
  assert.ok(!JSON.stringify(result).includes('5000'))
})
test('期待値未記入・未知ID・重複・長すぎる質問は集計前に止める', () => {
  const x = { id: 'a', question: '税率は？', expected: ['income'] }
  for (const row of [
    { a: 1 },
    { expected: null },
    { id: '!' },
    { question: '？　' },
    { question: 'あ'.repeat(301) },
    { expected: ['income', 'income'] },
    { expected: ['__proto__'] },
    { expected: [1] },
  ]) {
    assert.throws(() => parseGoldLines(JSON.stringify({ ...x, ...row })))
  }
  for (const v of [{ id: 'b', question: '税率は?' }, { question: '別の質問' }])
    assert.throws(() => parseGoldLines(JSON.stringify(x) + '\n' + JSON.stringify({ ...x, ...v })))
  for (const v of ['[1]', '', '{', 'null']) assert.throws(() => parseGoldLines(v))
})
test('FAQは同ページを一緒に分ける。回答文・数字・記号を利用しない', () => {
  const lines = [
    '年収500万円の税金は？',
    '年収６００万円の税金は?',
    '従業員の解雇について',
    '詳しい話を知りたい',
    '例外はあるでしょうか',
  ]
  const corpus = lines.map((Question, i) => ({
    Question,
    Answer: 'secret',
    copyright: 'example',
    url: 'https://example.org/path?q=' + i + '#q',
  }))
  const sample = (answer: string) =>
    sampleCorpus(corpus.map((row) => JSON.stringify({ ...row, Answer: answer })).join('\n'))
  const r = sample('not shown')
  assert.deepEqual(r, sample('ignored'))
  const data = Object.values(r.groups).flat()
  assert.equal(data.length, 4)
  assert.equal(new Set(data.map((s) => s.split)).size, 1)
  assert.equal(skeleton(lines[0]), skeleton(lines[1]))
  assert.ok(!JSON.stringify(r).includes('not shown'))
  assert.equal(nearDuplicate(new Set('abcde'), new Set('abcd')), true)
  assert.equal(nearDuplicate(new Set('abcde'), new Set('abc')), false)
  assert.equal(digest('X').length, 64)
})
test('事前に公開した分割は開発320問、検証503問、予備491問', () => {
  assert.deepEqual(split.archive, govArchive)
  for (const [name, count] of [
    ['dev', 320],
    ['audit', 503],
    ['reserve', 491],
  ] as const) {
    const parts = split.manifest.filter((row) => row.split === name)
    assert.equal(parts.length, 8)
    assert.equal(
      parts.reduce((sum, row) => sum + row.selected, 0),
      count,
    )
    for (const p of parts) assert.match(p.sha256, /^[a-f0-9]{64}$/)
  }
  assert.equal(split.stats.source, 22794)
  assert.equal(split.stats.eligible, 21604)
  if (process.env.VERIFY_LOCAL_FAQ === '1') {
    const raw = readFileSync('.local/external/data.jsonl')
    assert.equal(digest(raw), govArchive.sha256)
    assert.deepEqual(sampleCorpus(raw.toString('utf8')).protocol, split)
  }
})
