// Re-run the public baseline from this repository without switching the working tree.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { contextExamples } from '../checks/compound.ts'
import { begin } from '../src/consult/plan/index.ts'

type Start = typeof begin
function inspect(start: Start, text: string) {
  const result = start(text)
  const topics =
    result.kind === 'plan'
      ? result.plan.items.map((p) => p.session.rule.id)
      : result.kind === 'dialog'
        ? [result.session.rule.id]
        : []
  return { mode: result.kind, topics }
}
const commit = 'b45c3f13f5e134ba5eb2db85db8bc8b092dd5754'
await mkdir('.local', { recursive: true })
const root = await mkdtemp('.local/intake-')
try {
  const file = resolve(root, 'previous.tar')
  execFileSync('git', ['archive', '--format=tar', '-o', file, commit, 'src', 'data'])
  execFileSync('tar', ['-xf', file, '-C', root])
  const { begin: previous }: { begin: Start } = await import(
    pathToFileURL(resolve(root, 'src/consult/plan/index.ts')).href
  )
  const rows = contextExamples.map(({ question, expected }) => ({
    question,
    expected,
    before: inspect(previous, question),
    after: inspect(begin, question),
  }))
  const count = (key: 'before' | 'after') =>
    rows.filter((r) => r[key].topics.toSorted().join() === r.expected.toSorted().join()).length
  const report = { commit, questions: rows.length, before: count('before'), after: count('after'), rows }
  console.log(JSON.stringify(report, null, 2))
  assert.equal(report.before, 18)
  assert.equal(report.after, rows.length)
} finally {
  await rm(root, { recursive: true, force: true })
}
