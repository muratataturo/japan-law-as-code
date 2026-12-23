import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { readFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { JSONReport, JSONReportSuite } from '@playwright/test/reporter'

// Use the Playwright collector itself, including titles generated from case
// ranges. Consecutive cases within a large file go to different workers.
const cli = fileURLToPath(import.meta.resolve('@playwright/test/cli'))
const parts = 4
type Case = { id: string; selector: string }
function cases(suite: JSONReportSuite, parents: string[] = []): Case[] {
  const group = suite.line ? [...parents, suite.title] : parents
  return [
    ...suite.specs.flatMap((spec) =>
      spec.tests.map((t) => {
        const file = spec.file.replaceAll('\\', '/')
        const line = [file + ':' + spec.line + ':' + spec.column, ...group, spec.title].join(' › ')
        return {
          id: spec.id + ' ' + t.projectId,
          selector: (t.projectName ? '[' + t.projectName + '] › ' : '') + line,
        }
      }),
    ),
    ...(suite.suites ?? []).flatMap((s) => cases(s, group)),
  ]
}
function collect(...args: string[]) {
  const raw = execFileSync(process.execPath, [cli, 'test', '--list', '--reporter=json', ...args], {
    encoding: 'utf8',
    maxBuffer: 12 * 1024 * 1024,
  })
  const data: JSONReport = JSON.parse(raw)
  assert.deepEqual(data.errors, [])
  const result = data.suites.flatMap((s) => cases(s))
  assert.ok(result.length > 0)
  assert.equal(new Set(result.map((r) => r.id)).size, result.length)
  return result
}
const ids = (rows: Case[]) => rows.map((x) => x.id).sort()
const workflow = readFileSync('.github/workflows/verify.yml', 'utf8')
assert.ok(workflow.includes('shard: [1, 2, 3, 4]'))
assert.ok(workflow.includes('node scripts/browser-set.ts --run "$SHARD"'))
const args = process.argv.slice(2)
const run = args[0] === '--run'
assert.ok(!args.length || (run && args.length === 2 && /^[1-4]$/.test(args[1])), 'Use --run 1, 2, 3 or 4.')
const whole = collect()
const dir = mkdtempSync(join(tmpdir(), 'law-browser-'))
try {
  const groups: string[][] = []
  for (let i = 0; i < parts; i++) {
    if (run && i + 1 !== Number(args[1])) continue
    const rows = whole.filter((_, index) => index % parts === i)
    const path = join(dir, 'group-' + (i + 1) + '.txt')
    writeFileSync(path, rows.map((row) => row.selector).join('\n') + '\n')
    const flags = ['--fully-parallel', '--test-list', path]
    const actual = ids(collect(...flags))
    assert.deepEqual(actual, ids(rows), '選択した検査と Playwright が収集した検査の不一致')
    groups.push(actual)
    if (run) {
      console.log('画面検査', i + 1, '/', parts, actual.length, '件')
      execFileSync(process.execPath, [cli, 'test', ...flags], { stdio: 'inherit' })
    }
  }
  if (!run) {
    assert.deepEqual(groups.flat().sort(), ids(whole))
    console.log(
      '通常の全テストとCIの分割実行が重複なく一致',
      groups.map((a) => a.length).join(' + '),
      '=',
      whole.length,
    )
  }
} finally {
  rmSync(dir, { recursive: true, force: true })
}
