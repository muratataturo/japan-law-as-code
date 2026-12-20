import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { prompts } from './external-set.ts'
import { skeleton, digest, nearDuplicate, grams, pageKey } from '../checks/external/sampling.ts'
import { observe, type Reader } from '../checks/external/score.ts'
import { labelCommit, overall, type Attempt, original, sections } from '../checks/external/report.ts'
import plan from '../checks/external/labels/plan.json' with { type: 'json' }

// Archive only these published commits. Do not run a ref supplied on the command line.
const baseline = '61be20fe868a11ec5252e133c3ef9298748f5e3a'
const candidate = '1c22e7ef8bfeb25942ff86de1d192257ed53accb'
assert.equal(plan.baseline, baseline)
assert.equal(plan.candidate, candidate)
const args = process.argv.slice(2)
const save = args.length === 1 && args[0] === '--record'
assert.ok(!args.length || save, '--record のみ指定できます。')
for (const suffix of ['plan.json', ...original.map((k) => k + '.jsonl')]) {
  const file = 'checks/external/labels/' + suffix
  assert.ok(readFileSync(file).equals(execFileSync('git', ['show', labelCommit + ':' + file])), file)
}
const entries = prompts()
mkdirSync('.local', { recursive: true })
const tmp = mkdtempSync('.local/fixed-')
async function open(commit: string) {
  const dir = resolve(tmp, commit)
  mkdirSync(dir)
  const tar = dir + '/frozen.tar'
  execFileSync('git', ['archive', '--format=tar', '-o', tar, commit, 'src', 'data', 'checks'])
  execFileSync('tar', ['-xf', tar, '-C', dir])
  const uri = (file: string) => pathToFileURL(dir + '/' + file).href
  const { begin }: { begin: Reader } = await import(uri('src/consult/plan/index.ts'))
  const { rules }: { rules: { id: string }[] } = await import(uri('src/registry.ts'))
  return { dir, uri, begin, ids: [...rules.map((r) => r.id), 'salary'] }
}
try {
  const prev = await open(baseline)
  const next = await open(candidate)
  // Record obvious overlaps without changing labels or the pre-registered denominators.
  const questions: typeof import('../checks/questions.ts') = await import(next.uri('checks/questions.ts'))
  const compound: typeof import('../checks/compound.ts') = await import(next.uri('checks/compound.ts'))
  const training = [
    ...questions.single.map((x) => x.question),
    ...questions.outside,
    ...questions.complex.map((x) => x[0]),
    ...questions.challenge.map((x) => x[0]),
    ...compound.compoundExamples.map((x) => x.question),
  ]
  const templates = new Set(training.map(skeleton))
  const prior = [...templates].map(grams)
  const references = JSON.parse(readFileSync(next.dir + '/data/references.lock.json', 'utf8')).documents as {
    url: string
  }[]
  const pages = new Set(references.map((x) => pageKey(new URL(x.url))))
  const { articleIntent }: typeof import('../src/consult/articles.ts') = await import(
    next.uri('src/consult/articles.ts')
  )
  const citations = Object.fromEntries(
    sections.map((k) => [
      k,
      entries.filter((x) => x.section === k && articleIntent(x.question)?.lookup).map((x) => x.id),
    ]),
  )
  const attempts: Attempt[] = []
  for (const { question, ...x } of entries) {
    assert.ok(x.expected.every((id) => next.ids.includes(id)))
    const key = skeleton(question),
      g = grams(key)
    const overlap: Attempt['overlap'] = {}
    if (templates.has(key)) overlap.template = true
    else if (prior.some((p) => nearDuplicate(p, g))) overlap.similar = true
    if (x.source && pages.has(pageKey(new URL(x.source.url)))) overlap.page = true
    attempts.push({
      ...x,
      ...(Object.keys(overlap).length ? { overlap } : {}),
      baseline: observe(question, prev.begin),
      candidate: observe(question, next.begin),
    })
  }
  const text = attempts.map((r) => JSON.stringify(r) + '\n').join('')
  const report = { ...overall(attempts, prev.ids), sha256: digest(text) }
  const summary = JSON.stringify(report, null, 2) + '\n'
  for (const [file, data] of [
    ['checks/external/observed.jsonl', text],
    ['checks/external/report.json', summary],
    ['checks/external/citations.json', JSON.stringify(citations, null, 2) + '\n'],
  ]) {
    if (save) writeFileSync(file, data, { flag: 'wx' })
    else assert.equal(digest(readFileSync(file)), digest(data), file)
  }
  for (const k of sections) {
    const g = report.scores[k]
    console.log(k, g.candidate.size, JSON.stringify(g.overlap))
    for (const version of ['baseline', 'candidate'] as const)
      console.log(
        version,
        (
          [
            'inScopeExact',
            'multiExact',
            'outOfScopeOpened',
            'abstainInScope',
            'exactWhenOpened',
            'topicPrecision',
            'topicRecall',
          ] as const
        )
          .map((key) => {
            const n = g[version][key]
            return n.n + '/' + n.total
          })
          .join(' '),
      )
  }
  console.log(report.sha256)
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
