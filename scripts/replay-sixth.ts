import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { sixthInputs } from './sixth-inputs.ts'
import { readSixthVersion } from './sixth-version.ts'
import { digest } from '../checks/external/sampling.ts'
import { sections6 } from '../checks/external/sixth-labels.ts'
import { pins6, sixthReport, groups6, titles6, type Attempt6 } from '../checks/external/sixth-report.ts'

const args = process.argv.slice(2)
assert(!args.length || (args.length === 1 && args[0] === '--record'))
const folder = 'checks/external/'
function fixed(commit: string, files: string[]) {
  for (const path of files) {
    const bytes = execFileSync('git', ['show', commit + ':' + path], { maxBuffer: 4 * 1024 * 1024 })
    assert(readFileSync(path).equals(bytes), '固定版と違います。' + path)
  }
}
fixed(pins6.protocol, [
  folder + 'sixth-plan.json',
  'docs/external-sixth.md',
  folder + 'pair.ts',
  folder + 'sampling.ts',
])
fixed(pins6.selection, [
  folder + 'sixth.ts',
  folder + 'sixth.json',
  'scripts/read-sixth.ts',
  'scripts/sixth-examples.ts',
  'scripts/sixth-pages.ts',
])
fixed(pins6.labels, [
  'scripts/sixth-inputs.ts',
  'scripts/external-history.ts',
  'scripts/external-runtime.ts',
  'scripts/third-version.ts',
  'scripts/read-fifth.ts',
  'scripts/read-fourth.ts',
  'scripts/read-third.ts',
  ...[
    'sixth-labels.ts',
    'sixth-labels/plan.json',
    'score.ts',
    'third-labels.ts',
    'third.ts',
    'fourth.ts',
    'fifth.ts',
    ...sections6.map((s) => 'sixth-labels/' + s + '.jsonl'),
  ].map((p) => folder + p),
])
const inputs = await sixthInputs()
const originals = new Map(inputs.filter((x) => x.tag !== 'paired').map((x) => [x.id, x.question]))
const tmp = resolve(mkdtempSync('.local/sixth-'))
try {
  const reference = await readSixthVersion(tmp, pins6.reference, 'reference')
  const candidate = await readSixthVersion(tmp, pins6.candidate, 'candidate')
  const attempts: Attempt6[] = inputs.map(({ question, ...x }) => ({
    ...x,
    reference: reference.run(x, question, originals),
    candidate: candidate.run(x, question, originals),
  }))
  const raw = attempts.map((x) => JSON.stringify(x) + '\n').join('')
  const report = sixthReport(attempts, digest(raw), {
    reference: reference.advice,
    candidate: candidate.advice,
  })
  const summary = JSON.stringify(report, null, 2) + '\n'
  for (const q of originals.values()) {
    assert(!raw.includes(q) && !summary.includes(q), '設問本文を出力できません。')
  }
  for (const [name, data] of [
    ['sixth-observed.jsonl', raw],
    ['sixth-report.json', summary],
  ]) {
    if (args[0] === '--record') writeFileSync(folder + name, data, { flag: 'wx' })
    else assert.equal(digest(readFileSync(folder + name)), digest(data), '再生結果が違います。' + name)
  }
  const f = ({ n, total }: { n: number; total: number }) => (total ? n + '/' + total : '—')
  for (const g of groups6) {
    const { before, after } = report.groups[g]
    const line = (m: typeof after) =>
      [
        m.inScopeExact,
        m.outOfScopeOpened,
        m.exactWhenOpened,
        m.guideInScope,
        m.direct,
        m.anyRelevant,
        m.missedDirect,
        m.explicit.exact,
        m.blank.exact,
      ]
        .map(f)
        .join(' ')
    console.log(titles6[g], after.size, line(before), '→', line(after))
  }
  console.log('第6回の全件記録', report.sha256)
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
