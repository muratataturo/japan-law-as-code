import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { bigramBaseline, queryText } from '../checks/retrieval/baseline.ts'
import { articleId, referenceSet } from '../checks/retrieval/gold.ts'
import { lawKeys, verifyInput, sha } from '../checks/retrieval/material.ts'
import { lookupSummary, pins, sampleId, serializeRows, type LookupRow } from '../checks/retrieval/report.ts'
import { witnesses } from '../checks/retrieval/witness.ts'
import { diagnose } from '../checks/retrieval/diagnostics.ts'
import plan from '../checks/retrieval/plan.json' with { type: 'json' }
import type { VolumeManifest, VolumeEntry, ArticleText } from '../src/law-volume.ts'

const args = process.argv.slice(2)
assert.equal(args.length, 0)
const read = (commit: string, file: string) =>
  execFileSync('git', ['show', commit + ':' + file], { maxBuffer: 12000000 })
const folder = 'checks/retrieval/'
for (const path of ['plan.json', 'gold.ts', 'baseline.ts', 'material.ts']
  .map((f) => folder + f)
  .concat('src/catalog.ts'))
  assert.ok(read(pins.protocol, path).equals(readFileSync(path)), path)
execFileSync('git', ['merge-base', '--is-ancestor', plan.base, pins.protocol])
execFileSync('git', ['merge-base', '--is-ancestor', pins.protocol, pins.candidate])
const base = read(plan.base, 'data/articles.lock.json')
const baseManifest = JSON.parse(base.toString('utf8')) as VolumeManifest
const sources = lawKeys(
  readFileSync('.local/lawqa/law_list.json'),
  base,
  read(plan.base, 'data/catalog.jsonl'),
)
const supplied = readFileSync('.local/lawqa/selection.json')
verifyInput('selection.json', supplied)
const tmp = resolve(mkdtempSync('.local/retrieval-'))
const output = (name: string, text: string) => {
  const path = folder + name
  assert.ok(readFileSync(path).equals(Buffer.from(text)), path + ' が初回と一致しません。')
}
try {
  const tar = tmp + '/fixed.tar'
  execFileSync('git', [
    'archive',
    '--format=tar',
    '-o',
    tar,
    pins.candidate,
    'src/evidence-search.ts',
    'src/article-number.ts',
    'src/law-volume.ts',
    'data/articles.lock.json',
    'data/articles',
  ])
  execFileSync('tar', ['-xf', tar, '-C', tmp])
  const url = (file: string) => pathToFileURL(tmp + '/src/' + file).href
  const { EvidenceIndex } = (await import(
    url('evidence-search.ts')
  )) as typeof import('../src/evidence-search.ts')
  const { parseVolume, volumePath, volumeCounts } = (await import(
    url('law-volume.ts')
  )) as typeof import('../src/law-volume.ts')
  const raw = readFileSync(tmp + '/data/articles.lock.json')
  const manifest = JSON.parse(raw.toString('utf8')) as VolumeManifest
  assert.equal(manifest.asOf, plan.asOf)
  assert.equal(manifest.entries.length, plan.sets.expanded)
  assert.deepEqual(manifest.entries.slice(0, plan.sets.base), baseManifest.entries)
  assert.deepEqual(
    Object.fromEntries(manifest.entries.slice(plan.sets.base).map((v) => [v.key, v.id])),
    plan.newLaws,
  )
  for (const s of sources) assert.equal(manifest.entries.find((v) => v.id === s.id)?.revision, s.revision)
  const all = manifest.entries.map((v) => {
    const bytes = readFileSync(tmp + '/' + volumePath(v))
    assert.equal(sha(bytes), v.sha256, v.key)
    const articles = parseVolume(bytes.toString('utf8'))
    const counts = volumeCounts(articles)
    for (const k of ['articles', 'paragraphs', 'ranges', 'withLayout'] as const) assert.equal(counts[k], v[k])
    return { v, articles }
  })
  type Books = { v: VolumeEntry; articles: ArticleText[] }[]
  const earlier = all.slice(0, plan.sets.base)
  const refs = (books: Books) =>
    books.flatMap(({ v, articles }) =>
      articles.map(({ num, paragraphs }) => ({ key: v.key, num, paragraphs })),
    )
  const keys = (books: Books) => new Set(books.map((x) => x.v.key))
  const records: Record<string, string>[] = JSON.parse(supplied.toString('utf8'))[plan.dataset.root]
  assert.ok(Array.isArray(records) && records.length === plan.dataset.count)
  const inputs = Object.freeze(
    records.map((r) => {
      assert.equal(typeof r[plan.dataset.question], 'string')
      return queryText(r[plan.dataset.question])
    }),
  )
  // The search code receives only the question text, never alternatives,
  // file names, source passages, row numbers or expected answers.
  function execute(questions: readonly string[], books: Books) {
    const idx = new EvidenceIndex()
    for (const { v, articles } of books) idx.add(v, articles)
    const candidate = questions.map((q) => idx.search(q).map(articleId))
    const bigram = bigramBaseline(questions, refs(books))
    return { candidate, bigram }
  }
  const original = execute(inputs, earlier)
  const expanded = execute(inputs, all)
  // Only now access the reference passages.
  const references = referenceSet(
    records.map((r) => {
      assert.equal(typeof r[plan.dataset.gold], 'string')
      return r[plan.dataset.gold]
    }),
    refs(all),
  )
  const rows: LookupRow[] = inputs.map((q, i) => ({
    id: sampleId(i),
    querySha256: sha(q),
    references: references[i],
    results: {
      bigram57: original.bigram[i],
      candidate57: original.candidate[i],
      bigram69: expanded.bigram[i],
      candidate69: expanded.candidate[i],
    },
  }))
  const report = lookupSummary(rows, { base: keys(earlier), expanded: keys(all) }, sha(raw))
  output('first.jsonl', serializeRows(rows))
  output('first.json', JSON.stringify(report, null, 2) + '\n')
  output('diagnostics.json', JSON.stringify(diagnose(rows, inputs), null, 2) + '\n')
  const marks = witnesses(
    rows,
    records.map((r) => r[plan.dataset.gold]),
    refs(all),
  )
  const witnessText = marks.map((mark) => JSON.stringify(mark) + '\n').join('')
  output('witness.jsonl', witnessText)
  console.table(report.scores)
  console.log(report.resultsSha256, '全行と集計を初回と照合しました。')
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
