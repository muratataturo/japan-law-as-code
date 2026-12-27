import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  assemble,
  batches,
  compareRecords,
  persist,
  recover,
  validateReport,
  type Settings,
} from '../scripts/replay-cache.ts'
import {
  compoundSummary,
  consultTotals,
  type SingleReport,
  type CompoundReport,
} from '../scripts/play-replay.ts'

const consult: SingleReport = JSON.parse(readFileSync('docs/consult-replay.json', 'utf8'))
const compound: CompoundReport = JSON.parse(readFileSync('docs/compound-replay.json', 'utf8'))
const settings: Settings = {
  format: 'jp-law-replay-batches/v1',
  commit: consult.commit,
  base: consult.base,
  engine: consult.engine,
  consult: compound.consultId,
  browserName: consult.browserName,
  browser: consult.browser,
  runner: 'a'.repeat(64),
  compare: true,
}
function single(start: number, count: number) {
  const rows = consult.rows.slice(start, start + count)
  return { ...consult, rows, totals: consultTotals(rows) }
}
function pair(start: number, count: number) {
  const rows = compound.rows.slice(start, start + count)
  return { ...compound, rows, summary: compoundSummary(rows) }
}
function useFolder(action: (dir: string) => void) {
  const dir = mkdtempSync(join(tmpdir(), 'jp-law-'))
  try {
    action(dir)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

test('単独の画面検査は順不同で完了しても元の順に再開し、端数を含む全組がそろうまで集約しない', () =>
  useFolder((dir) => {
    const expected = single(0, 61)
    const jobs = batches('consult', expected.rows)
    assert.deepEqual(
      jobs.map((job) => job.ids.length),
      [30, 30, 1],
    )
    assert.throws(() => batches('consult', [], 0))
    assert.throws(() => batches('consult', [...expected.rows, expected.rows[0]]))
    persist(dir, settings, jobs[2], single(60, 1))
    assert.equal(recover(dir, settings, jobs[0]), undefined)
    assert.deepEqual(recover(dir, settings, jobs[2]), single(60, 1))
    assert.throws(() => assemble(dir, settings, jobs), /未実行/)
    assert.throws(() => persist(dir, settings, jobs[2], single(60, 1)), { code: 'EEXIST' })
    persist(dir, settings, jobs[0], single(0, 30))
    persist(dir, settings, jobs[1], single(30, 30))
    assert.throws(() => assemble(dir, settings, [jobs[0], jobs[2]]), /重複または欠落/)
    assert.throws(() => assemble(dir, settings, [jobs[0], jobs[0]]), /重複または欠落/)
    assert.deepEqual(assemble(dir, settings, jobs), expected)
  }))
test('複合の集約は論点の重複を除き、聞き返し・省略・確認の状態と検査日時を集計し直す', () =>
  useFolder((dir) => {
    const expected = pair(0, 31)
    const jobs = batches('compound', expected.rows)
    for (const j of jobs) {
      const sample = pair(j.start, j.ids.length)
      if (j.start === 10) sample.checkedAt = '2001-01-01T00:00:00.000Z'
      persist(dir, settings, j, sample)
    }
    const result = assemble(dir, settings, jobs)
    compareRecords(result, expected)
    assert.deepEqual(result, expected)
    const altered = structuredClone(expected)
    altered.rows[1].turns[0].questions.reverse()
    altered.rows[1].sha256 = 'b'.repeat(64)
    assert.throws(() => compareRecords(result, altered))
    assert.throws(() => validateReport(settings, jobs[0], { ...pair(0, 10), summary: expected.summary }))
    assert.throws(() => validateReport(settings, jobs[0], { ...pair(0, 10), consultId: 'next' }))
  }))
test('参照先、判定、相談、対象順、ブラウザ、検査コード、比較モード、バイト列が異なる組は採用しない', () =>
  useFolder((dir) => {
    const sample = single(0, 2)
    const [job] = batches('consult', sample.rows)
    persist(dir, settings, job, sample)
    for (const change of [
      { base: 'https://example.invalid/' },
      { commit: 'a'.repeat(40) },
      { engine: 'changed' },
      { consult: 'changed' },
      { browserName: 'other' },
      { browser: 'older' },
      { runner: 'b'.repeat(64) },
      { compare: false },
    ])
      assert.throws(() => recover(dir, { ...settings, ...change }, job), /異なります/)
    assert.throws(() => validateReport(settings, job, { ...sample, commit: 'earlier' }))
    assert.throws(() => validateReport(settings, job, { ...sample, totals: {} }))
    assert.throws(() => validateReport(settings, job, { ...sample, rows: sample.rows.toReversed() }))
    assert.throws(() => validateReport(settings, job, { ...sample, base: 'https://example.invalid/' }))
    assert.throws(() => validateReport(settings, job, { ...sample, checkedAt: '2025-02-29' }))
    assert.throws(() => recover(dir, settings, { ...job, ids: job.ids.toReversed() }))
    const path = join(dir, 'consult-0.json')
    const data = JSON.parse(readFileSync(path, 'utf8'))
    data.report.rows[1].questions.push('追加')
    writeFileSync(path, JSON.stringify(data))
    assert.throws(() => recover(dir, settings, job), /異なります/)
    assert.throws(() => compareRecords(data.report, sample))
    writeFileSync(path, '{')
    assert.throws(() => recover(dir, settings, job), SyntaxError)
  }))
