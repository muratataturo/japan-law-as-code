import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { pins7, type Attempt7 } from '../checks/external/seventh-report.ts'
import { digest } from '../checks/external/sampling.ts'
import report from '../checks/external/seventh-report.json' with { type: 'json' }
import type { Advice6 } from '../checks/external/sixth-report.ts'

// Freeze the names and statutory references visitors see alongside the audit.
// The current app might subsequently rename a field or add a new qualification.
async function dictionary(root: string, rows: Attempt7[], side: 'candidate' | 'reference') {
  const dir = root + '/' + side
  const tar = dir + '.tar'
  execFileSync('git', [
    'archive',
    '--format=tar',
    '--prefix=' + side + '/',
    '-o',
    tar,
    pins7[side],
    'src',
    'data',
  ])
  execFileSync('tar', ['-xf', tar, '-C', root])
  const file = (name: string) => pathToFileURL(dir + '/src/' + name + '.ts').href
  const { topicRule }: typeof import('../src/consult/plan/topics.ts') = await import(
    file('consult/plan/topics')
  )
  const { resolveRef }: typeof import('../src/consult/guides.ts') = await import(file('consult/guides'))
  const { cite }: typeof import('../src/source.ts') = await import(file('source'))
  const ids = new Set(
    rows.flatMap((t) => {
      const obs = t[side].observed
      return [
        ...(side === 'candidate' ? t.expected : []),
        ...obs.selected,
        ...obs.suggestions,
        ...(obs.parts ?? []).flatMap((p) => p.suggestions),
      ]
    }),
  )
  const advice: Advice6 = report.advice[side]
  const refs = new Set(Object.values(advice).flatMap((a) => a.refs))
  const rules = Object.fromEntries(
    [...ids].sort().map((id) => {
      const rule = topicRule(id)
      assert(rule, id)
      const { name, fields, primary, scope } = rule
      const { sha256, url, label, revision } = cite(primary)
      refs.add(primary)
      return [id, { name, fields, primary, scope, source: { sha256, url, label, revision } }]
    }),
  )
  const laws = Object.fromEntries(
    [...refs].sort().map((key) => {
      const { title, volume } = resolveRef(key)
      return [key, { title, volume: volume.key, revision: volume.revision, sha256: volume.sha256 }]
    }),
  )
  return { version: pins7[side], rules, laws }
}
const args = process.argv.slice(2)
assert(!args.length || (args.length === 1 && args[0] === '--record'))
const raw = readFileSync('checks/external/seventh-observed.jsonl', 'utf8')
assert.equal(digest(raw), report.sha256)
const rows: Attempt7[] = raw
  .trimEnd()
  .split('\n')
  .map((x) => JSON.parse(x))
const tmp = resolve(mkdtempSync('.local/dictionary-'))
try {
  const path = 'checks/external/seventh-catalog.json'
  const candidate = await dictionary(tmp, rows, 'candidate')
  const reference = await dictionary(tmp, rows, 'reference')
  const output = JSON.stringify({ candidate, reference }, null, 2) + '\n'
  if (args.length) writeFileSync(path, output, { flag: 'wx' })
  else assert.equal(digest(readFileSync(path)), digest(output))
  console.log(
    '判定の記録',
    Object.keys(candidate.rules).length,
    '条文の記録',
    Object.keys(candidate.laws).length,
    digest(output),
  )
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
