import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { readThirdVersion } from './third-version.ts'
import { digest } from '../checks/external/sampling.ts'
import { thirdSections } from '../checks/external/third.ts'
import { groups3, titles3, pins3, thirdReport, type Attempt3 } from '../checks/external/third-report.ts'
import { thirdInputs } from './third-inputs.ts'

const args = process.argv.slice(2)
assert(args.length === 0 || (args.length === 1 && args[0] === '--record'))
const folder = 'checks/external/'
function verify(commit: string, files: string[]) {
  for (const path of files) {
    const bytes = execFileSync('git', ['show', commit + ':' + path])
    assert(readFileSync(path).equals(bytes), '固定版と違います。' + path)
  }
}
verify(pins3.protocol, [folder + 'third-plan.json', folder + 'pair.ts', folder + 'sampling.ts'])
verify(pins3.selection, [folder + 'third.ts', folder + 'third.json', 'scripts/read-third.ts'])
verify(pins3.labels, [
  folder + 'third-labels.ts',
  folder + 'third-labels/plan.json',
  'scripts/third-inputs.ts',
  ...thirdSections.map((k) => folder + 'third-labels/' + k + '.jsonl'),
])
const inputs = await thirdInputs()
const tmp = resolve(mkdtempSync('.local/third-'))
try {
  const reference = await readThirdVersion(tmp, pins3.reference, 'reference'),
    candidate = await readThirdVersion(tmp, pins3.candidate, 'candidate')
  const attempts: Attempt3[] = inputs.map(({ question, ...x }) => ({
    ...x,
    reference: reference.run(x, question),
    candidate: candidate.run(x, question),
  }))
  const raw = attempts.map((x) => JSON.stringify(x) + '\n').join('')
  const report = thirdReport(attempts, digest(raw), {
    reference: reference.advice,
    candidate: candidate.advice,
  })
  for (const [path, text] of [
    ['third-observed.jsonl', raw],
    ['third-report.json', JSON.stringify(report, null, 2) + '\n'],
  ]) {
    if (args[0] === '--record') writeFileSync(folder + path, text, { flag: 'wx' })
    else assert.equal(digest(readFileSync(folder + path)), digest(text), '再生結果が違います。' + path)
  }
  const f = ({ n, total }: { n: number; total: number }) => (total ? n + '/' + total : '—')
  for (const [name, value] of [
    ['主4群', report.main],
    ...groups3.map((k) => [titles3[k], report.groups[k]] as const),
    ['合成', report.pairs],
  ] as const) {
    const { after, before } = value
    const display = (r: typeof after) =>
      [r.inScopeExact, r.outOfScopeOpened, r.exactWhenOpened, r.guidePrecision, r.guideRecall, r.pairsOrdered]
        .map(f)
        .join(' ')
    console.log(name, after.size, display(before), '→', display(after), '直接の導線なし', after.noDirectRoute)
  }
  console.log('全行のSHA-256', report.sha256)
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
