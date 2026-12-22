import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { volumePath, parseVolume } from '../src/law-volume.ts'
import manifest from '../data/articles.lock.json' with { type: 'json' }
import { compareExpanded, type ExpandedRow, lines } from '../checks/retrieval/expanded.ts'
import { type LookupRow } from '../checks/retrieval/report.ts'
import expected from '../checks/retrieval/expanded.json' with { type: 'json' }
import first from '../checks/retrieval/first.json' with { type: 'json' }
const original: LookupRow[] = readFileSync('checks/retrieval/first.jsonl', 'utf8')
  .trimEnd()
  .split('\n')
  .map((s) => JSON.parse(s))
const raw = readFileSync('checks/retrieval/expanded.jsonl', 'utf8')
const rows: ExpandedRow[] = raw
  .trimEnd()
  .split('\n')
  .map((s) => JSON.parse(s))
const slices = { old: new Set<string>(), all: new Set<string>() }
// The historical comparison used 69 and 146 volumes. Later additions
// cannot retroactively make an out-of-corpus citation valid.
const atEvaluation = manifest.entries.slice(0, 146)
assert.equal(atEvaluation.at(-1)?.key, 'citizenship')
for (const [i, v] of atEvaluation.entries()) {
  for (const a of parseVolume(readFileSync(volumePath(v), 'utf8'))) {
    const id = v.key + '/' + a.num
    slices.all.add(id)
    if (i < 69) slices.old.add(id)
  }
}
const compare = (data: ExpandedRow[]) => compareExpanded(original, data, slices, expected.manifestHash)
test('初回と同じ140問で収録数の効果を検索方法の変更から分け、外れた2問も公開する', () => {
  assert.equal(lines(rows), raw)
  assert.equal(expected.resultsSha256, '8f5c73d4e0553c74aa6c95fdd3d052d4a78b82eb28538a46878f86f8a4838349')
  assert.equal(expected.manifestHash, 'e66251543512fa4b42bc0db050c48cfb4ed37f06a7449e95899a2cc1780ed918')
  assert.deepEqual(compare(rows), expected)
  assert.deepEqual(expected.originalReferences.first69, first.scores.candidate69)
  assert.deepEqual(expected.revisedReference, [])
  assert.deepEqual(expected.algorithm.changed, [])
  assert.deepEqual(expected.corpus.lost, ['DA-028', 'DA-095'])
  assert.equal(expected.corpus.changed.length, 36)
  assert.equal(expected.originalReferences.expanded146.top5, 93)
  assert.equal(expected.originalReferences.bigram146.top5, 70)
  assert.deepEqual(expected.originalReferences, expected.expandedReferences)
  assert.doesNotMatch(raw, /[ぁ-んァ-ヶ一-龥]/)
})
test('順位の重複、採点前の入力・行の差し替え、対象外の条、原問の追記を拒む', () => {
  assert.throws(() => compare(rows.slice(1)))
  assert.throws(() => compare(rows.toReversed()))
  const r = rows[0]
  for (const patch of [
    { expanded146: ['civil/1', 'civil/1'] },
    { bigram146: ['civil/9999999'] },
    { querySha256: '012' },
    { references146: ['civil/7', 'civil/1'] },
    { same69: ['roadlaw/1'] },
    { text: '原本の内容' },
  ])
    assert.throws(() => compare(rows.with(0, { ...r, ...patch })))
})
