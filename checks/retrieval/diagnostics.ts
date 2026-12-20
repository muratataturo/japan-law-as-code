import assert from 'node:assert/strict'
import type { Condition, LookupRow } from './report.ts'
import { sha } from './material.ts'

// Descriptive slices chosen after the first run. Never an input to search.
export function classifyQuery(text: string) {
  const choiceOnly = /^(?:次のうち|次の選択肢のうち)、(?:正しい|誤っている)ものを教えてください。$/.test(text)
  const number = /[0-9０-９一二三四五六七八九十百千]+条(?!件|約|例)/.test(text)
  return { choiceOnly, number }
}
export function diagnose(rows: LookupRow[], questions: readonly string[]) {
  assert.equal(rows.length, questions.length)
  const byFlag = (flag: 'number' | 'choiceOnly') =>
    rows
      .filter((row, i) => {
        assert.equal(sha(questions[i]), row.querySha256)
        return classifyQuery(questions[i])[flag]
      })
      .map((r) => r.id)
  return summarizeChoices(rows, byFlag('number'), byFlag('choiceOnly'))
}
export function summarizeChoices(rows: LookupRow[], number: string[], choiceOnly: string[]) {
  const hits = (r: LookupRow, k: Condition) => r.results[k].some((id) => r.references.includes(id))
  const ids = (p: (r: LookupRow) => boolean) => rows.filter(p).map((r) => r.id)
  for (const group of [number, choiceOnly])
    assert.deepEqual(
      ids((r) => group.includes(r.id)),
      group,
    )
  const stats = (group: LookupRow[]) => ({
    all: group.length,
    covered: group.filter((r) => r.references.length).length,
    returned: group.filter((r) => r.results.candidate69.length).length,
    top1: group.filter((r) => r.references.includes(r.results.candidate69[0])).length,
    top5: group.filter((r) => hits(r, 'candidate69')).length,
  })
  return {
    format: 'jp-law-retrieval/diagnostics-v1',
    number,
    choiceOnly,
    withNumber: stats(rows.filter((r) => number.includes(r.id))),
    withoutNumber: stats(rows.filter((r) => !number.includes(r.id))),
    onlyChoice: stats(rows.filter((r) => choiceOnly.includes(r.id))),
    both: ids((r) => hits(r, 'bigram69') && hits(r, 'candidate69')),
    gained: ids((r) => !hits(r, 'bigram69') && hits(r, 'candidate69')),
    lost: ids((r) => hits(r, 'bigram69') && !hits(r, 'candidate69')),
    neither: ids((r) => !hits(r, 'bigram69') && !hits(r, 'candidate69')),
    noReturn: ids((r) => !r.results.candidate69.length),
  }
}
