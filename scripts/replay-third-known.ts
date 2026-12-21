import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { readThirdVersion } from './third-version.ts'
import { digest } from '../checks/external/sampling.ts'
import { thirdInputs } from './third-inputs.ts'
import { groups3, titles3, type Attempt3 } from '../checks/external/third-report.ts'
import { knownReport3, recheck3, type Proofs3, type Retry3 } from '../checks/external/third-known.ts'

const args = process.argv.slice(2)
assert(args.length === 0 || (args.length === 1 && args[0] === '--record'))
const folder = 'checks/external/'
const frozen = readFileSync(folder + 'third-observed.jsonl', 'utf8')
const rows = frozen
  .trimEnd()
  .split('\n')
  .map((x) => JSON.parse(x) as Attempt3)
const inputs = await thirdInputs()
assert.equal(rows.length, inputs.length)
for (const path of [
  'scripts/third-inputs.ts',
  'scripts/read-third.ts',
  'scripts/external-runtime.ts',
  ...[
    'third-observed.jsonl',
    'third-report.json',
    'third-report.ts',
    'score.ts',
    'pair.ts',
    'sampling.ts',
    'third-plan.json',
    'third.json',
    'third-labels/plan.json',
  ].map((x) => folder + x),
]) {
  const pinned = execFileSync('git', ['show', recheck3.initial + ':' + path], { maxBuffer: 5_000_000 })
  assert(readFileSync(path).equals(pinned), '事前の比較条件と異なります。' + path)
}
const tmp = resolve(mkdtempSync('.local/third-known-'))
try {
  const old = await readThirdVersion(tmp, recheck3.before, 'reference')
  const version = await readThirdVersion(tmp, recheck3.after, 'candidate')
  const { runtime, advice, dir } = version
  const previous = new Set(old.runtime.guides.map((g) => g.id))
  const introduced = runtime.guides
    .map((g) => g.id)
    .filter((id) => !previous.has(id))
    .sort()
  const uri = (file: string) => pathToFileURL(dir + '/src/consult/' + file).href
  const { clarify }: typeof import('../src/consult/clarify.ts') = await import(uri('clarify.ts'))
  const { missingDetails }: typeof import('../src/consult/missing-details.ts') = await import(
    uri('missing-details.ts')
  )
  const readings: Retry3[] = inputs.map(({ question, ...sample }, i) => {
    const { reference: _, candidate, ...original } = rows[i]
    assert.deepEqual(sample, original)
    assert.deepEqual(old.run(sample, question), candidate, '初見の判断と一致しません。' + sample.id)
    const reading = version.run(sample, question)
    const parts = reading.observed.parts ?? [reading.observed]
    const followups: NonNullable<Retry3['followups']> = []
    // Capture only visible follow-up prompts, never the submitted text
    // or the prefixed question that a choice would start.
    for (const [part, text] of runtime.splitRequests(question).entries()) {
      const item = parts[part]
      if (!['choice', 'outside'].includes(item.mode)) continue
      const { article, guides } = reading.routes[part]
      if (article) continue
      const c = (!guides.length || guides.includes('shift-change')) && clarify(text)
      if (c) {
        followups.push({ part, prompt: c.prompt, choices: c.options.map((x) => x.label) })
        continue
      }
      const weatherOnly = /天気|天候|明日の気温/.test(text) && !/法|規定|規制|条文|責任|手当|義務/.test(text)
      if (!runtime.articleIntent(text) && !item.suggestions.length && !guides.length && !weatherOnly) {
        const missing = missingDetails(text)
        if (missing) followups.push({ part, prompt: missing.title, choices: [] })
      }
    }
    return { id: sample.id, ...reading, ...(followups.length ? { followups } : {}) }
  })
  const raw = readings.map((x) => JSON.stringify(x) + '\n').join('')
  const urls = new Set(Object.values(advice).flatMap((g) => g.sources.map((s) => s.url)))
  const lock: Record<string, Proofs3[string] & { url: string }> = JSON.parse(
    readFileSync(dir + '/data/guide-links.lock.json', 'utf8'),
  )
  const sources = Object.fromEntries(
    Object.values(lock)
      .filter((x) => urls.has(x.url))
      .map(({ url, title, sha256, checked, bytes }) => [url, { title, sha256, checked, bytes }]),
  )
  const report = knownReport3(
    rows,
    readings,
    { initial: digest(frozen), recheck: digest(raw) },
    introduced,
    advice,
    sources,
  )
  for (const [file, value] of [
    ['third-known.jsonl', raw],
    ['third-known-report.json', JSON.stringify(report, null, 2) + '\n'],
  ]) {
    if (args[0] === '--record') writeFileSync(folder + file, value, { flag: 'wx' })
    else assert.equal(digest(readFileSync(folder + file)), digest(value), '検査結果が一致しません。' + file)
  }
  const f = ({ n, total }: { n: number; total: number }) => (total ? n + '/' + total : '—')
  for (const [name, item] of [
    ['主4群', report.main],
    ...groups3.map((g) => [titles3[g], report.groups[g]] as const),
    ['合成', report.pairs],
  ] as const) {
    const { after: r, extra } = item
    console.log(
      name,
      r.size,
      [r.inScopeExact, r.outOfScopeOpened, r.exactWhenOpened, r.guidePrecision, r.guideRecall, r.pairsOrdered]
        .map(f)
        .join(' '),
      '初見後の新しい案内',
      extra.newAdviceIds,
      '未案内',
      r.noDirectRoute,
      '聞き返し',
      extra.questions,
    )
  }
  console.log('再検査のSHA-256', report.hashes.recheck)
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
