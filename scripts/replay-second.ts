import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { capture, loadRuntime, snapshot } from './external-runtime.ts'
import { secondInputs } from './second-inputs.ts'
import { digest, pageKey, skeleton, grams, nearDuplicate } from '../checks/external/sampling.ts'
import type { Advice } from '../checks/external/regression.ts'
import {
  groups,
  groupTitles,
  secondPins,
  secondReport,
  type SecondAttempt,
} from '../checks/external/second-report.ts'
import plan from '../checks/external/second-plan.json' with { type: 'json' }
import manifest from '../checks/external/second-labels/plan.json' with { type: 'json' }

const args = process.argv.slice(2)
assert(args.length === 0 || (args.length === 1 && args[0] === '--record'))
const folder = 'checks/external/'
assert.equal(plan.baseline, secondPins.baseline)
assert.equal(plan.candidate, secondPins.candidate)
assert.equal(manifest.protocol, secondPins.protocol)
function verify(commit: string, files: string[]) {
  for (const file of files) {
    const path = folder + file
    assert(readFileSync(path).equals(execFileSync('git', ['show', commit + ':' + path])), path)
  }
}
verify(secondPins.protocol, ['second-plan.json', 'second.json', 'second.ts', 'pair.ts', 'sampling.ts'])
verify(secondPins.labels, [
  'second-labels.ts',
  'second-labels/plan.json',
  ...plan.sections.map((s) => 'second-labels/' + s + '.jsonl'),
])
const inputs = secondInputs()
mkdirSync('.local', { recursive: true })
const tmp = mkdtempSync('.local/second-')
function archive(which: 'baseline' | 'candidate') {
  // Neither the checkout path nor revision comes from the data or command line.
  const dir = resolve(tmp, which)
  mkdirSync(dir)
  const tar = dir + '/fixed.tar'
  execFileSync('git', ['archive', '--format=tar', '-o', tar, secondPins[which], 'src', 'checks', 'data'])
  execFileSync('tar', ['-xf', tar, '-C', dir])
  return { dir, uri: (file: string) => pathToFileURL(dir + '/' + file).href }
}
try {
  const base = archive('baseline'),
    next = archive('candidate')
  const { observe }: typeof import('../checks/external/score.ts') = await import(
    base.uri('checks/external/score.ts')
  )
  const runtime = await loadRuntime(next.dir)
  const questions: typeof import('../checks/questions.ts') = await import(next.uri('checks/questions.ts'))
  const compound: typeof import('../checks/compound.ts') = await import(next.uri('checks/compound.ts'))
  // Diagnostics only. The primary denominator never changes.
  const templates = new Set(
    [
      ...questions.single.map((x) => x.question),
      ...questions.outside,
      ...questions.complex.map((x) => x[0]),
      ...questions.challenge.map((x) => x[0]),
      ...compound.compoundExamples.map((x) => x.question),
    ].map(skeleton),
  )
  const prior = [...templates].map(grams)
  const refs = JSON.parse(readFileSync(next.dir + '/data/references.lock.json', 'utf8')).documents as {
    url: string
  }[]
  const pages = new Set([...refs, ...Object.values(runtime.guideLinks)].map((x) => pageKey(new URL(x.url))))
  const advice: Record<string, Advice> = {}
  const rows: SecondAttempt[] = inputs.map(({ question, ...x }) => {
    const baseline = observe(question)
    const { observed, routes } = capture(runtime, advice, x.id, question)
    for (const id of x.guides) {
      const guide = runtime.guides.find((g) => g.id === id)
      assert(guide, id)
      advice[id] = snapshot(runtime, guide)
    }
    if (x.source) {
      const key = skeleton(question),
        g = grams(key)
      x.overlap = {}
      if (templates.has(key)) x.overlap.template = true
      else if (prior.some((p) => nearDuplicate(p, g))) x.overlap.similar = true
      if (pages.has(pageKey(new URL(x.source.url)))) x.overlap.reference = true
    }
    return { ...x, baseline, candidate: { observed, routes } }
  })
  const raw = rows.map((x) => JSON.stringify(x) + '\n').join('')
  const report = secondReport(rows, digest(raw), advice)
  const json = JSON.stringify(report, null, 2) + '\n'
  const f = ({ n, total }: { n: number; total: number }) => (total ? n + '/' + total : '—')
  for (const [name, stats] of [
    ...groups.map((k) => [groupTitles[k], report.scores[k]] as const),
    ['原問合計', report.originals] as const,
    ['合成', report.paired] as const,
  ]) {
    const { before, after, guidePrecision, guideRecall } = stats
    const score = (v: typeof after) =>
      [v.inScopeExact, v.outOfScopeOpened, v.exactWhenOpened, v.partExact].map(f).join(' ')
    console.log(
      name,
      after.size,
      score(before),
      '→',
      score(after),
      '案内 適合',
      f(guidePrecision),
      '再現',
      f(guideRecall),
    )
  }
  for (const [path, text] of [
    ['second-observed.jsonl', raw],
    ['second-report.json', json],
  ]) {
    if (args[0] === '--record') writeFileSync(folder + path, text)
    else assert.equal(digest(readFileSync(folder + path)), digest(text), '再現結果が一致しません。' + path)
  }
  console.log('原問の例・参考資料との重複検査', report.overlap)
  console.log('記録のSHA-256', report.sha256)
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
