import assert from 'node:assert/strict'
import { createHash, randomUUID } from 'node:crypto'
import { linkSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { compoundSummary, consultTotals, type CompoundReport, type SingleReport } from './play-replay.ts'

export type Settings = {
  format: 'jp-law-replay-batches/v1'
  base: string
  commit: string
  engine: string
  consult: string
  browserName: string
  browser: string
  runner: string
  compare: boolean
}
export type Batch = { kind: 'compound' | 'consult'; start: number; ids: string[] }
export type Report = CompoundReport | SingleReport
export function batches(
  kind: Batch['kind'],
  samples: readonly { id: string }[],
  size = kind === 'consult' ? 30 : 10,
) {
  assert.ok(Number.isSafeInteger(size) && size > 0)
  const ids = samples.map((x) => x.id)
  assert.ok(ids.length > 0 && ids.every(Boolean))
  assert.equal(new Set(ids).size, ids.length, '検査IDが重複しています。')
  const jobs: Batch[] = []
  for (let start = 0; start < ids.length; start += size)
    jobs.push({ kind, start, ids: ids.slice(start, start + size) })
  return jobs
}
export function batchKey(batch: Batch) {
  return batch.kind + '-' + batch.start
}
export function validateReport(settings: Settings, batch: Batch, report: Report) {
  const key = batchKey(batch)
  assert.equal(report.base, settings.base, key + ' 接続先')
  assert.equal(report.commit, settings.commit, key + ' サイトの版')
  assert.equal(report.browserName, settings.browserName, key + ' ブラウザ名')
  assert.equal(report.browser, settings.browser, key + ' ブラウザの版')
  assert.equal(new Date(report.checkedAt).toISOString(), report.checkedAt, key + ' 検査日時')
  assert.deepEqual(
    report.rows.map((r) => r.id),
    batch.ids,
    key + ' 検査IDと順序',
  )
  if (report.format === 'jp-law-compound-replay/v1') {
    assert.equal(batch.kind, 'compound')
    assert.equal(report.engineId, settings.engine)
    assert.equal(report.consultId, settings.consult)
    assert.deepEqual(report.summary, compoundSummary(report.rows), key + ' 集計')
  } else {
    assert.equal(report.format, 'jp-law-consult-replay/v1')
    assert.equal(batch.kind, 'consult')
    assert.equal(report.engine, settings.engine)
    assert.deepEqual(report.totals, consultTotals(report.rows), key + ' 集計')
  }
}
function checksum(settings: Settings, batch: Batch, report: Report) {
  return createHash('sha256')
    .update(JSON.stringify([settings, batch, report]))
    .digest('hex')
}
// A process interrupted during the write leaves at most an ignored temporary
// file. Never replace a successful batch from another execution.
export function writeOnce(file: string, data: unknown) {
  const tmp = file + '.' + randomUUID() + '.tmp'
  writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', { flag: 'wx' })
  try {
    linkSync(tmp, file)
  } finally {
    unlinkSync(tmp)
  }
}
export function persist(folder: string, settings: Settings, batch: Batch, report: Report) {
  validateReport(settings, batch, report)
  writeOnce(join(folder, batchKey(batch) + '.json'), { report, sha256: checksum(settings, batch, report) })
}
export function recover(folder: string, settings: Settings, batch: Batch): Report | undefined {
  const file = join(folder, batchKey(batch) + '.json')
  let text: string
  try {
    text = readFileSync(file, 'utf8')
  } catch (e) {
    if (e instanceof Error && 'code' in e && e.code === 'ENOENT') return
    throw e
  }
  const { report, sha256 } = JSON.parse(text)
  assert.equal(sha256, checksum(settings, batch, report), file + ' の記録か検査条件が異なります。')
  validateReport(settings, batch, report)
  return report
}
export function assemble(folder: string, settings: Settings, jobs: Batch[]): Report {
  const first = jobs[0]
  assert.ok(first, '検査対象がありません。')
  const reports = jobs.map((job) => {
    const r = recover(folder, settings, job)
    assert.ok(r, batchKey(job) + ' が未実行です。')
    return r
  })
  let count = 0
  for (const j of jobs) {
    assert.equal(j.kind, first.kind)
    assert.equal(j.start, count, '検査順の重複または欠落があります。')
    count += j.ids.length
  }
  const checkedAt = reports
    .map((r) => r.checkedAt)
    .sort()
    .at(-1)!
  const initial = reports[0]
  const ids = jobs.flatMap((j) => j.ids)
  assert.equal(new Set(ids).size, ids.length)
  let result: Report
  if (initial.format === 'jp-law-compound-replay/v1') {
    const rows = reports.flatMap((r) => {
      assert.equal(r.format, initial.format)
      return r.rows
    })
    result = { ...initial, checkedAt, rows, summary: compoundSummary(rows) }
  } else {
    const rows = reports.flatMap((r) => {
      assert.equal(r.format, initial.format)
      return r.rows
    })
    result = { ...initial, checkedAt, rows, totals: consultTotals(rows) }
  }
  validateReport(settings, { kind: first.kind, start: 0, ids }, result)
  return result
}
export function compareRecords(report: Report, reference: Report) {
  assert.equal(report.format, reference.format)
  if (report.format === 'jp-law-compound-replay/v1') {
    assert.equal(reference.format, report.format)
    assert.equal(report.engineId, reference.engineId)
    assert.equal(report.consultId, reference.consultId)
    assert.deepEqual(report.summary, reference.summary)
  } else {
    assert.equal(reference.format, report.format)
    assert.equal(report.engine, reference.engine)
    assert.deepEqual(report.totals, reference.totals)
  }
  assert.equal(report.rows.length, reference.rows.length)
  for (const [i, row] of report.rows.entries())
    assert.deepEqual(row, reference.rows[i], row.id + ' の記録が異なります。')
}
