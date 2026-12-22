import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { readThirdVersion } from './third-version.ts'
import { digest } from '../checks/external/sampling.ts'
import { fourthSections } from '../checks/external/fourth.ts'
import { groups4, titles4, pins4, fourthReport, type Attempt4 } from '../checks/external/fourth-report.ts'
import { fourthInputs } from './fourth-inputs.ts'

const args = process.argv.slice(2)
assert(args.length === 0 || (args.length === 1 && args[0] === '--record'))
const folder = 'checks/external/'
function verify(commit: string, files: string[]) {
  for (const path of files) {
    const bytes = execFileSync('git', ['show', commit + ':' + path])
    assert(readFileSync(path).equals(bytes), '固定版と違います。' + path)
  }
}
verify(pins4.protocol, [folder + 'fourth-plan.json', folder + 'pair.ts', folder + 'sampling.ts'])
verify(pins4.selection, [folder + 'fourth.json'])
verify(pins4.labels, [
  folder + 'fourth-labels.ts',
  folder + 'fourth-labels/plan.json',
  ...fourthSections.map((s) => folder + 'fourth-labels/' + s + '.jsonl'),
])
verify(pins4.extractor, [
  folder + 'fourth.ts',
  folder + 'score.ts',
  folder + 'third-labels.ts',
  'scripts/read-fourth.ts',
  'scripts/external-history.ts',
  'scripts/fourth-inputs.ts',
  'scripts/external-runtime.ts',
])
const inputs = await fourthInputs()
const tmp = resolve(mkdtempSync('.local/fourth-'))
try {
  const reference = await readThirdVersion(tmp, pins4.reference, 'reference'),
    candidate = await readThirdVersion(tmp, pins4.candidate, 'candidate')
  const attempts: Attempt4[] = inputs.map(({ question, ...x }) => ({
    ...x,
    reference: reference.run(x, question),
    candidate: candidate.run(x, question),
  }))
  const raw = attempts.map((x) => JSON.stringify(x) + '\n').join('')
  const report = fourthReport(attempts, digest(raw), {
    reference: reference.advice,
    candidate: candidate.advice,
  })
  for (const [path, text] of [
    ['fourth-observed.jsonl', raw],
    ['fourth-report.json', JSON.stringify(report, null, 2) + '\n'],
  ]) {
    if (args[0] === '--record') writeFileSync(folder + path, text, { flag: 'wx' })
    else assert.equal(digest(readFileSync(folder + path)), digest(text), '再生結果が違います。' + path)
  }
  const f = ({ n, total }: { n: number; total: number }) => (total ? n + '/' + total : '—')
  for (const group of groups4) {
    const name = titles4[group]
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
        r.pairedGuidesOrdered,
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
