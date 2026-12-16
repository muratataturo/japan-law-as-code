import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { decide, rules, getRule } from '../src/registry.ts'
import { examples } from '../src/examples/index.ts'
import type { Probe, Suite } from '../checks/scenarios.ts'
import { suites } from '../checks/scenarios.ts'
import { cite } from '../src/source.ts'
import { engineId } from './engine-id.ts'
import { issue } from '../src/receipt.ts'

const target = process.argv.find((x) => x.startsWith('--case='))?.slice(7)
assert.deepEqual(suites.map((s) => s.rule).sort(), rules.map((r) => r.id).sort())
function validate(suite: Suite) {
  const { rule, method } = suite
  const spec = getRule(rule)!
  const counts: Record<string, number> = {}
  const refs = new Set<string>()
  let rows = 0
  const probe: Probe = (facts, status, expected = {}) => {
    rows++
    const key = rule + ':' + rows
    if (target && target !== key) return
    const decision = decide(rule, facts)
    if (target) {
      console.log(
        JSON.stringify(
          {
            key,
            method,
            expected: { status, values: expected },
            facts,
            decision,
            citations: decision.refs.map(cite),
          },
          null,
          2,
        ),
      )
      process.exitCode = 0
    }
    if (decision.status !== status || Object.keys(expected).some((k) => decision.values[k] !== expected[k])) {
      throw new Error('Counterexample ' + JSON.stringify({ key, method, facts, status, expected, decision }))
    }
    for (const ref of decision.refs) refs.add(ref)
    counts[status] = (counts[status] ?? 0) + 1
  }
  suite.generate(probe)
  // The same shape and type contract is checked even for rules with small finite domains.
  const initial = examples.find(
    (e) => e.rule === rule && ['met', 'unmet', 'calculated'].includes(e.status),
  )!.facts
  for (const [key, field] of Object.entries(spec.fields)) {
    const copy = { ...initial }
    delete copy[key]
    probe(copy, 'missing')
    const bad =
      field.type === 'integer'
        ? [field.min - 1, field.max + 1, 0.5, '2']
        : field.type === 'date'
          ? ['2025-02-29', '2026-11-31', '2026-2-3']
          : ['not-a-choice', 'constructor']
    for (const value of bad) probe({ ...initial, [key]: value }, 'invalid')
  }
  probe({ ...initial, extra: 1 }, 'invalid')
  const sorted = [...refs].sort()
  for (const key of sorted) cite(key)
  if (!target) {
    assert.ok(counts.invalid && counts.missing && (counts.calculated || counts.met), rule)
    console.log(rule, rows)
  } else if (!Object.keys(counts).length) throw new Error('No such case: ' + target)
  return { rule, method, rows, counts, refs: sorted }
}
if (target) {
  const suite = suites.find((s) => s.rule === target.split(':')[0])
  assert.ok(suite, 'Unknown rule ID')
  validate(suite)
} else {
  const results = suites.map(validate)
  const counts: Record<string, number> = {}
  for (const result of results)
    for (const [k, n] of Object.entries(result.counts)) counts[k] = (counts[k] ?? 0) + n
  const exampleDigest = createHash('sha256')
  for (const e of examples) {
    const receipt = await issue(e.rule, e.facts, engineId)
    exampleDigest.update(e.id + ' ' + receipt.sha256 + '\n')
  }
  const report = {
    engineId,
    overall: results.reduce((n, s) => n + s.rows, 0),
    counts,
    examples: examples.length,
    exampleDigest: exampleDigest.digest('hex'),
    scenariosHash: createHash('sha256')
      .update(readFileSync('checks/scenarios.ts'))
      .update(readFileSync('checks/quick.ts'))
      .digest('hex'),
    results,
  }
  const path = 'checks/matrix.json',
    content = JSON.stringify(report, null, 2) + '\n'
  if (process.argv.includes('--update')) writeFileSync(path, content)
  else assert.equal(readFileSync(path, 'utf8'), content, 'Review changes to the committed validation report.')
  console.log('Compared', report.overall, 'generated inputs', counts)
}
