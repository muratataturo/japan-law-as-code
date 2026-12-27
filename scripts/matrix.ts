import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { decide, rules } from '../src/registry.ts'
import { examples } from '../src/examples/index.ts'
import type { Probe, Suite } from '../checks/scenarios.ts'
import { metricUnit } from '../web/measurements.ts'
import { suites } from '../checks/scenarios.ts'
import { walk, generatedRow } from '../checks/generate.ts'
import { shapeFor } from '../src/shape.ts'
import { cite } from '../src/source.ts'
import { engineId } from './engine-id.ts'
import { issue } from '../src/receipt.ts'

const target = process.argv.find((x) => x.startsWith('--case='))?.slice(7)
assert.deepEqual(suites.map((s) => s.rule).sort(), rules.map((r) => r.id).sort())

function validate(suite: Suite) {
  const { rule, method } = suite
  const counts: Record<string, number> = {}
  const firstByStatus: Record<string, number> = {}
  const refs = new Set<string>()
  const outputs = new Set<string>()
  let rows = 0
  const digest = createHash('sha256')
  const probe: Probe = (facts, status, expected = {}) => {
    rows++
    const decision = decide(rule, facts)
    if (decision.status !== status || Object.keys(expected).some((k) => decision.values[k] !== expected[k])) {
      throw new Error(
        'Counterexample ' +
          JSON.stringify({ key: rule + ':' + rows, method, facts, status, expected, decision }),
      )
    }
    digest.update(JSON.stringify([facts, status, expected]) + '\n')
    firstByStatus[status] ??= rows
    for (const ref of decision.refs) refs.add(ref)
    for (const key of Object.keys(decision.values)) outputs.add(key)
    counts[status] = (counts[status] ?? 0) + 1
  }
  walk(suite, shapeFor(rule), probe)
  const sorted = [...refs].sort()
  for (const key of sorted) cite(key)
  assert.ok(counts.invalid && counts.missing && (counts.calculated || counts.met), rule)
  console.log(rule, rows)
  for (const key of outputs) assert.ok(metricUnit(rule, key), '結果の単位未設定 ' + rule + '.' + key)
  return {
    rule,
    source: suite.source ?? 'checks/scenarios.ts',
    method,
    rows,
    counts,
    firstByStatus,
    sequenceHash: digest.digest('hex'),
    refs: sorted,
  }
}
if (target !== undefined) {
  const match = target.match(/^([a-z][a-z0-9-]*):([1-9][0-9]*)$/)
  assert.ok(match, '--case=ルールID:行番号 の形式で指定してください。')
  const rule = match[1],
    index = Number(match[2])
  const { createCheck, checkMeta } = await import('../src/check-log.ts')
  const meta = checkMeta(rule)
  assert.ok(meta && Number.isSafeInteger(index) && index <= meta.rows, '検査行の指定が範囲外です。')
  const input = generatedRow(rule, index, shapeFor(rule))
  const log = await createCheck(rule, index, input, engineId)
  const d = log.receipt.record.decision
  assert.equal(d.status, input.status)
  for (const [k, v] of Object.entries(input.expected)) assert.equal(d.values[k], v)
  console.log(JSON.stringify(log, null, 2))
} else {
  const results = suites.map(validate)
  const counts: Record<string, number> = {}
  for (const result of results)
    for (const [k, n] of Object.entries(result.counts)) counts[k] = (counts[k] ?? 0) + n
  const exampleDigest = createHash('sha256')
  for (const e of examples) {
    const receipt = await issue(e.rule, e.facts, engineId, e.id)
    for (const k of e.absent ?? [])
      assert.ok(!Object.hasOwn(receipt.record.decision.values, k), e.id + ' ' + k)
    exampleDigest.update(e.id + ' ' + receipt.sha256 + '\n')
  }
  const files = [
    ...new Set(suites.map((s) => s.source ?? 'checks/scenarios.ts')),
    'data/provisions.json',
    'checks/quick.ts',
    'checks/generate.ts',
    'src/shape.ts',
    'data/cabinet-holidays.json',
    'data/wages.json',
    'data/traffic-tables.json',
    'checks/traffic-tables.json',
    'data/parking-table.json',
    'data/garage-tables.json',
  ]
  const hash = createHash('sha256')
  for (const f of files)
    hash
      .update(f + '\0')
      .update(readFileSync(f))
      .update('\0')
  const report = {
    engineId,
    overall: results.reduce((n, s) => n + s.rows, 0),
    counts,
    examples: examples.length,
    exampleDigest: exampleDigest.digest('hex'),
    scenariosHash: hash.digest('hex'),
    results,
  }
  const path = 'checks/matrix.json',
    content = JSON.stringify(report, null, 2) + '\n'
  if (process.argv.includes('--update')) writeFileSync(path, content)
  else assert.equal(readFileSync(path, 'utf8'), content, 'Review changes to the committed validation report.')
  console.log('Compared', report.overall, 'generated inputs', counts)
}
