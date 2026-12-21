import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { sha, verifyInput } from '../checks/retrieval/material.ts'
import { queryText, bigramBaseline } from '../checks/retrieval/baseline.ts'
import { referenceSet, articleId } from '../checks/retrieval/gold.ts'
import { compareExpanded, pinned, lines } from '../checks/retrieval/expanded.ts'
import { pins, sampleId, type LookupRow } from '../checks/retrieval/report.ts'
import plan from '../checks/retrieval/plan.json' with { type: 'json' }
import type { VolumeManifest } from '../src/law-volume.ts'
const args = process.argv.slice(2)
const record = args.length === 1 && args[0] === '--record'
assert.ok(!args.length || record)
const from = (commit: string, path: string) =>
  execFileSync('git', ['show', commit + ':' + path], { maxBuffer: 5_000_000 })
const folder = 'checks/retrieval/'
for (const f of [
  'baseline.ts',
  'report.ts',
  'material.ts',
  'gold.ts',
  'first.json',
  'first.jsonl',
  'plan.json',
]) {
  assert.ok(from(pinned.first, folder + f).equals(readFileSync(folder + f)), f)
}
const old: LookupRow[] = readFileSync(folder + 'first.jsonl', 'utf8')
  .trimEnd()
  .split('\n')
  .map((x) => JSON.parse(x))
const input = readFileSync('.local/lawqa/selection.json')
verifyInput('selection.json', input)
const data: Record<string, string>[] = JSON.parse(input.toString('utf8'))[plan.dataset.root]
assert.equal(data.length, plan.dataset.count)
const questions = Object.freeze(data.map((x) => queryText(x[plan.dataset.question])))
const tmp = resolve(mkdtempSync('.local/expanded-'))
try {
  const tar = tmp + '/code.tar'
  execFileSync('git', [
    'archive',
    '--format=tar',
    '-o',
    tar,
    pinned.expanded,
    'src/evidence-search.ts',
    'src/law-aliases.ts',
    'src/law-volume.ts',
    'src/article-number.ts',
    'data/articles.lock.json',
    'data/articles',
  ])
  execFileSync('tar', ['-xf', tar, '-C', tmp])
  const url = (p: string) => pathToFileURL(tmp + '/src/' + p + '.ts').href
  const { parseVolume, volumePath, volumeCounts }: typeof import('../src/law-volume.ts') = await import(
    url('law-volume')
  )
  const { EvidenceIndex }: typeof import('../src/evidence-search.ts') = await import(url('evidence-search'))
  const raw = readFileSync(tmp + '/data/articles.lock.json')
  const manifest: VolumeManifest = JSON.parse(raw.toString('utf8'))
  const initial: VolumeManifest = JSON.parse(from(pins.candidate, 'data/articles.lock.json').toString('utf8'))
  assert.equal(manifest.asOf, initial.asOf)
  assert.equal(manifest.entries.length, 146)
  assert.deepEqual(manifest.entries.slice(0, plan.sets.expanded), initial.entries)
  const volumes = manifest.entries.map((v) => {
    const bytes = readFileSync(tmp + '/' + volumePath(v))
    assert.equal(sha(bytes), v.sha256)
    const a = parseVolume(bytes.toString('utf8'))
    for (const [k, n] of Object.entries(volumeCounts(a))) assert.equal(v[k as keyof typeof v], n)
    return { v, a }
  })
  const ids = (books: typeof volumes) =>
    books.flatMap(({ v, a }) => a.map(({ num, paragraphs }) => ({ key: v.key, num, paragraphs })))
  const earlier = volumes.slice(0, plan.sets.expanded)
  function rank(books: typeof volumes) {
    const index = new EvidenceIndex()
    for (const { v, a } of books) index.add(v, a)
    return questions.map((q) => index.search(q).map(articleId))
  }
  // Only strings go into ranking. Gold from the initial corpus stays unchanged.
  const same = rank(earlier),
    large = rank(volumes)
  const corpus = ids(volumes)
  const baseline = bigramBaseline(questions, corpus)
  // Recompute uniqueness in all 146 volumes separately as sensitivity analysis.
  const updated = referenceSet(
    data.map((x) => x[plan.dataset.gold]),
    corpus,
  )
  const rows = questions.map((q, i) => ({
    id: sampleId(i),
    querySha256: sha(q),
    references146: updated[i],
    same69: same[i],
    expanded146: large[i],
    bigram146: baseline[i],
  }))
  const result = compareExpanded(
    old,
    rows,
    { old: new Set(ids(earlier).map(articleId)), all: new Set(corpus.map(articleId)) },
    sha(raw),
  )
  for (const [path, s] of [
    ['expanded.jsonl', lines(rows)],
    ['expanded.json', JSON.stringify(result, null, 2) + '\n'],
  ]) {
    if (record) writeFileSync(folder + path, s, { flag: 'wx' })
    else assert.ok(readFileSync(folder + path).equals(Buffer.from(s)), path)
  }
  console.table(result.originalReferences)
  console.log('初回との差', result.combined.gained, result.combined.lost)
  console.log('照合先の変化', result.revisedReference, result.resultsSha256)
} finally {
  rmSync(tmp, { force: true, recursive: true })
}
