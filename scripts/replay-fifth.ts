import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { readThirdVersion } from './third-version.ts'
import { digest } from '../checks/external/sampling.ts'
import { fifthSections } from '../checks/external/fifth.ts'
import { groups5, titles5, pins5, fifthReport, type Attempt5 } from '../checks/external/fifth-report.ts'
import { fifthInputs } from './fifth-inputs.ts'

const args = process.argv.slice(2)
assert(args.length === 0 || (args.length === 1 && args[0] === '--record'))
const folder = 'checks/external/'
function verify(commit: string, files: string[]) {
  for (const path of files) {
    const bytes = execFileSync('git', ['show', commit + ':' + path])
    assert(readFileSync(path).equals(bytes), '固定版と違います。' + path)
  }
}
verify(pins5.protocol, [folder + 'fifth-plan.json', folder + 'pair.ts', folder + 'sampling.ts'])
verify(pins5.selection, [folder + 'fifth.json'])
verify(pins5.labels, [
  folder + 'fifth-labels.ts',
  folder + 'fifth-labels/plan.json',
  ...fifthSections.map((s) => folder + 'fifth-labels/' + s + '.jsonl'),
])
verify(pins5.labels, [
  folder + 'fifth.ts',
  folder + 'score.ts',
  folder + 'fourth-report.ts',
  folder + 'third.ts',
  folder + 'fourth.ts',
  'scripts/third-version.ts',
  'scripts/fifth-pages.ts',
  'scripts/read-fourth.ts',
  'scripts/read-third.ts',
  folder + 'third-labels.ts',
  'scripts/read-fifth.ts',
  'scripts/external-history.ts',
  'scripts/fifth-inputs.ts',
  'scripts/external-runtime.ts',
])
const inputs = await fifthInputs()
const tmp = resolve(mkdtempSync('.local/fifth-'))
try {
  const reference = await readThirdVersion(tmp, pins5.reference, 'reference'),
    candidate = await readThirdVersion(tmp, pins5.candidate, 'candidate')
  const attempts: Attempt5[] = inputs.map(({ question, ...x }) => ({
    ...x,
    reference: reference.run(x, question),
    candidate: candidate.run(x, question),
  }))
  const raw = attempts.map((x) => JSON.stringify(x) + '\n').join('')
  const report = fifthReport(attempts, digest(raw), {
    reference: reference.advice,
    candidate: candidate.advice,
  })
  for (const [path, text] of [
    ['fifth-observed.jsonl', raw],
    ['fifth-report.json', JSON.stringify(report, null, 2) + '\n'],
  ]) {
    if (args[0] === '--record') writeFileSync(folder + path, text, { flag: 'wx' })
    else assert.equal(digest(readFileSync(folder + path)), digest(text), '再生結果が違います。' + path)
  }
  const f = ({ n, total }: { n: number; total: number }) => (total ? n + '/' + total : '—')
  for (const group of groups5) {
    const name = titles5[group]
    const value = report.groups[group]
    const { after, before } = value
    const display = (r: typeof after) =>
      [
        r.inScopeExact,
        r.outOfScopeOpened,
        r.exactWhenOpened,
        r.guidePrecision,
        r.guideRecall,
        r.pairsOrdered,
        r.bothOrdered,
        r.directExact,
        r.noUnrequestedRoute,
      ]
        .map(f)
        .join(' ')
    console.log(name, after.size, display(before), '→', display(after), '直接の導線なし', after.noDirectRoute)
  }
  console.log('全行のSHA-256', report.sha256)
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
