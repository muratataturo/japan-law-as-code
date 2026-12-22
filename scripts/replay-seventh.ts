import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { seventhInputs } from './seventh-inputs.ts'
import { readSeventhVersion } from './seventh-version.ts'
import { digest } from '../checks/external/sampling.ts'
import labels from '../checks/external/seventh-labels/plan.json' with { type: 'json' }
import { sections7 } from '../checks/external/seventh-labels.ts'
import {
  pins7,
  seventhReport,
  groupKeys7,
  titles7,
  type Attempt7,
} from '../checks/external/seventh-report.ts'

const args = process.argv.slice(2)
assert(!args.length || (args.length === 1 && args[0] === '--record'))
const folder = 'checks/external/'
function fixed(commit: string, files: string[]) {
  for (const path of files) {
    const bytes = execFileSync('git', ['show', commit + ':' + path], { maxBuffer: 4 * 1024 * 1024 })
    assert(readFileSync(path).equals(bytes), '固定版と違います。' + path)
  }
}
fixed(pins7.protocol, [
  folder + 'seventh-plan.json',
  'docs/external-seventh.md',
  folder + 'pair.ts',
  folder + 'sampling.ts',
])
fixed(pins7.selection, [
  folder + 'seventh.ts',
  folder + 'seventh.json',
  'scripts/read-seventh.ts',
  'scripts/comparison-inputs.ts',
  'scripts/sixth-examples.ts',
  folder + 'text-bank.ts',
  'scripts/seventh-pages.ts',
])
fixed(pins7.labels, [
  'scripts/seventh-inputs.ts',
  'scripts/sixth-pages.ts',
  'docs/seventh-labels.md',
  'scripts/external-history.ts',
  'scripts/external-runtime.ts',
  'scripts/third-version.ts',
  'scripts/read-fifth.ts',
  'scripts/read-fourth.ts',
  'scripts/read-third.ts',
  ...[
    'seventh-labels.ts',
    'seventh-labels/plan.json',
    'score.ts',
    'third-labels.ts',
    'third.ts',
    'fourth.ts',
    'fifth.ts',
    ...sections7
      .filter((id) => labels.datasets[id].questions > 0)
      .map((s) => 'seventh-labels/' + s + '.jsonl'),
  ].map((p) => folder + p),
])
const inputs = await seventhInputs()
const originals = new Map(inputs.filter((x) => x.tag !== 'paired').map((x) => [x.id, x.question]))
const tmp = resolve(mkdtempSync('.local/seventh-'))
try {
  const reference = await readSeventhVersion(tmp, pins7.reference, 'reference')
  const candidate = await readSeventhVersion(tmp, pins7.candidate, 'candidate')
  const attempts: Attempt7[] = inputs.map(({ question, ...x }) => ({
    ...x,
    reference: reference.run(x, question, originals),
    candidate: candidate.run(x, question, originals),
  }))
  const raw = attempts.map((x) => JSON.stringify(x) + '\n').join('')
  const report = seventhReport(attempts, digest(raw), {
    reference: reference.advice,
    candidate: candidate.advice,
  })
  const summary = JSON.stringify(report, null, 2) + '\n'
  for (const q of originals.values()) {
    assert(!raw.includes(q) && !summary.includes(q), '設問本文を出力できません。')
  }
  for (const [name, data] of [
    ['seventh-observed.jsonl', raw],
    ['seventh-report.json', summary],
  ]) {
    if (args[0] === '--record') writeFileSync(folder + name, data, { flag: 'wx' })
    else assert.equal(digest(readFileSync(folder + name)), digest(data), '再生結果が違います。' + name)
  }
  const f = ({ n, total }: { n: number; total: number }) => (total ? n + '/' + total : '—')
  for (const g of groupKeys7) {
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
    console.log(titles7[g], after.size, line(before), '→', line(after))
  }
  console.log('第7回の全件記録', report.sha256)
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
