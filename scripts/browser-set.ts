import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import type { JSONReport, JSONReportSuite } from '@playwright/test/reporter'

// Ask Playwright itself to collect each list, including dynamic tests and nested suites.
// Comparing multisets of IDs catches both omissions and accidental repetitions.
const cli = fileURLToPath(import.meta.resolve('@playwright/test/cli'))
function ids(suite: JSONReportSuite): string[] {
  return [
    ...suite.specs.flatMap((s) => s.tests.map((t) => s.id + ' ' + t.projectId)),
    ...(suite.suites ?? []).flatMap(ids),
  ]
}
function collect(...args: string[]) {
  const raw = execFileSync(process.execPath, [cli, 'test', '--list', '--reporter=json', ...args], {
    encoding: 'utf8',
    maxBuffer: 12 * 1024 * 1024,
  })
  const data: JSONReport = JSON.parse(raw)
  assert.deepEqual(data.errors, [])
  const result = data.suites.flatMap(ids).sort()
  assert.ok(result.length > 0)
  assert.equal(new Set(result).size, result.length)
  return result
}
const workflow = readFileSync('.github/workflows/verify.yml', 'utf8')
assert.match(workflow, /shard: \[1, 2, 3, 4\]/)
assert.ok(workflow.includes('npm run e2e -- --fully-parallel --shard="$SHARD/4"'))
const whole = collect()
const groups = [1, 2, 3, 4].map((n) => collect('--fully-parallel', '--shard=' + n + '/4'))
assert.deepEqual(groups.flat().sort(), whole)
console.log(
  '通常の全テストとCIの分割実行が重複なく一致',
  groups.map((a) => a.length).join(' + '),
  '=',
  whole.length,
)
