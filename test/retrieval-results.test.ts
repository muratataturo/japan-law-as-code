import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { lookupSummary, serializeRows, type LookupRow } from '../checks/retrieval/report.ts'
import { classifyQuery, summarizeChoices } from '../checks/retrieval/diagnostics.ts'
import plan from '../checks/retrieval/plan.json' with { type: 'json' }
import report from '../checks/retrieval/first.json' with { type: 'json' }
import diagnostics from '../checks/retrieval/diagnostics.json' with { type: 'json' }
import manifest from '../data/articles.lock.json' with { type: 'json' }

const file = readFileSync('checks/retrieval/first.jsonl', 'utf8')
const rows: LookupRow[] = file
  .trimEnd()
  .split('\n')
  .map((line) => JSON.parse(line))
const base = new Set(manifest.entries.slice(0, plan.sets.base).map((v) => v.key))
const expanded = new Set([...base, ...Object.keys(plan.newLaws)])
const summarize = (data: LookupRow[]) => lookupSummary(data, { base, expanded }, report.manifestHash)

test('初回の全140問×4条件を採点し直す。候補なし、照合先なしを分母に残す', () => {
  assert.equal(report.resultsSha256, 'a782f30befb2732b859e019bc84ca907962a299acb175dc8654a8359879630f5')
  assert.equal(file, serializeRows(rows))
  assert.deepEqual(summarize(rows), report)
  assert.deepEqual(report.primary, { condition: 'candidate69', hits: 95, all: 140 })
  assert.equal(report.primary.hits + report.missing.length + report.missed.length, 140)
  assert.ok(!/[ぁ-んァ-ン一-龥]/.test(file))
})
test('結果を読んだ後の分析と主指標を区別し、取りこぼした7問も残す', () => {
  const d = summarizeChoices(rows, diagnostics.number, diagnostics.choiceOnly)
  assert.deepEqual(d, diagnostics)
  assert.equal(d.both.length + d.gained.length, 95)
  assert.equal(d.both.length + d.lost.length, 73)
  assert.equal(d.lost.length, 7)
  assert.equal(d.onlyChoice.all, 18)
  assert.equal(d.onlyChoice.returned, 0)
  assert.equal(d.withNumber.all + d.withoutNumber.all, 140)
  assert.equal(classifyQuery('道交法第１８条の通行').number, true)
  assert.equal(classifyQuery('三条件があるとしたら').number, false)
  assert.equal(classifyQuery('次のうち、正しいものを教えてください。').choiceOnly, true)
  assert.equal(classifyQuery('次のうち、歩道の通行について正しいものを教えてください。').choiceOnly, false)
})
test('行の欠落、順位の重複、ベースにない法令、余計なデータを検出する', () => {
  assert.throws(() => summarize(rows.slice(1)))
  for (const change of [
    (r: LookupRow) => {
      r.id = 'DA-002'
    },
    (r: LookupRow) => {
      r.results.bigram57 = ['labor/34', 'labor/34']
    },
    (r: LookupRow) => {
      r.results.candidate57 = ['medicines/66']
    },
    (r: LookupRow) => {
      r.references.push('unknown/10')
    },
    (r: LookupRow) => {
      r.results.candidate69 = ['1', '2', '3', '4', '5', '6'].map((n) => 'labor/' + n)
    },
    (r: LookupRow) => {
      Object.assign(r, { question: 'not permitted' })
    },
  ]) {
    const first = structuredClone(rows[0])
    change(first)
    assert.throws(() => summarize([first, ...rows.slice(1)]))
  }
})
