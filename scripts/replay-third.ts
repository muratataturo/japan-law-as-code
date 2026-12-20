import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { capture, loadRuntime, snapshot } from './external-runtime.ts'
import { digest } from '../checks/external/sampling.ts'
import { thirdSections } from '../checks/external/third.ts'
import {
  groups3,
  titles3,
  pins3,
  thirdReport,
  type Attempt3,
  type Reading3,
  type Advice3,
} from '../checks/external/third-report.ts'
import { thirdInputs } from './third-inputs.ts'
import type { Trial3 } from '../checks/external/third-labels.ts'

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
async function version(which: 'reference' | 'candidate') {
  const dir = tmp + '/' + which
  mkdirSync(dir)
  const tar = dir + '/release.tar'
  execFileSync('git', ['archive', '--format=tar', '-o', tar, pins3[which], 'src', 'data', 'checks'])
  execFileSync('tar', ['-xf', tar, '-C', dir])
  const runtime = await loadRuntime(dir)
  const { readRequests }: typeof import('../src/consult/plan/requests.ts') = await import(
    pathToFileURL(dir + '/src/consult/plan/requests.ts').href
  )
  const advice: Advice3 = {}
  function run(item: Trial3, question: string): Reading3 {
    const { observed, routes } = capture(runtime, advice, item.id, question)
    if (which === 'candidate')
      for (const id of item.guides) {
        const g = runtime.guides.find((g) => g.id === id)
        assert(g, id)
        advice[g.id] = snapshot(runtime, g)
      }
    const fields: NonNullable<Reading3['fields']> = {}
    // Only the predeclared scalar fields are retained. No free text or answers.
    if (item.tag !== 'paired' && item.facts) {
      const sessions = readRequests(question).flatMap(({ initial }) =>
        initial.kind === 'choose'
          ? []
          : initial.kind === 'plan'
            ? initial.plan.items.map((p) => p.session)
            : [initial.session],
      )
      for (const [topic, values] of Object.entries(item.facts)) {
        const matching = sessions.filter((s) => s.rule.id === topic)
        if (matching.length !== 1) continue
        for (const key of Object.keys(values)) {
          const value = matching[0].facts[key]
          if (value !== undefined) (fields[topic] ??= {})[key] = value
        }
      }
    }
    return { observed, routes, ...(Object.keys(fields).length ? { fields } : {}) }
  }
  return { run, advice }
}
try {
  const reference = await version('reference'),
    candidate = await version('candidate')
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
