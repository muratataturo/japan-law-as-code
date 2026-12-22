import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { loadRuntime, snapshot } from './external-runtime.ts'
import { reobserve } from './reobserve.ts'
import { digest } from '../checks/external/sampling.ts'
import { fifthSections } from '../checks/external/fifth.ts'
import { fifthInputs } from './fifth-inputs.ts'
import { groups5, titles5, type Attempt5 } from '../checks/external/fifth-report.ts'
import { knownReport5, recheck5 } from '../checks/external/fifth-known.ts'

const args = process.argv.slice(2)
assert(args.length === 0 || (args.length === 1 && args[0] === '--record'))
const folder = 'checks/external/'
const frozen = readFileSync(folder + 'fifth-observed.jsonl', 'utf8')
const rows = frozen
  .trimEnd()
  .split('\n')
  .map((x) => JSON.parse(x) as Attempt5)
const inputs = await fifthInputs()
assert.equal(rows.length, inputs.length)
for (const path of [
  'scripts/fifth-inputs.ts',
  'scripts/fifth-pages.ts',
  'scripts/reobserve.ts',
  'scripts/read-fourth.ts',
  'scripts/read-third.ts',
  folder + 'third.ts',
  folder + 'fourth.ts',
  folder + 'fourth-report.ts',
  folder + 'third-known.ts',
  'scripts/replay-fifth.ts',
  'scripts/third-version.ts',
  'scripts/external-history.ts',
  ...fifthSections.map((s) => folder + 'fifth-labels/' + s + '.jsonl'),
  'scripts/read-fifth.ts',
  'scripts/external-runtime.ts',
  ...[
    'fifth-observed.jsonl',
    'fifth-report.json',
    'fifth-report.ts',
    'fifth.ts',
    'fifth-labels.ts',
    'third-labels.ts',
    'score.ts',
    'pair.ts',
    'sampling.ts',
    'fifth-plan.json',
    'fifth.json',
    'fifth-labels/plan.json',
  ].map((x) => folder + x),
]) {
  const pinned = execFileSync('git', ['show', recheck5.initial + ':' + path], { maxBuffer: 5_000_000 })
  assert(readFileSync(path).equals(pinned), '事前の比較条件と異なります。' + path)
}
const tmp = resolve(mkdtempSync('.local/fifth-known-'))
try {
  const { readings, raw, introduced, advice, sources } = await reobserve(tmp, recheck5, rows, inputs)
  // The frozen scorer also looks up expected guides in the catalogue.
  // For saved evidence, record the exact presentation seen at intake. One
  // title per ID is sufficient only if every use of that ID has the same view.
  const runtime = await loadRuntime(resolve(tmp, 'candidate'))
  const shown = new Map<string, ReturnType<typeof snapshot>>()
  for (const [i, input] of inputs.entries()) {
    for (const [p, part] of runtime.splitRequests(input.question).entries()) {
      const route = readings[i].routes[p]
      if (route.article) continue
      const guides = runtime.guidesFor(part)
      assert.deepEqual(
        guides.map((g) => g.id),
        route.guides,
      )
      for (const g of guides) {
        const data = snapshot(runtime, g)
        if (shown.has(g.id)) assert.deepEqual(data, shown.get(g.id), '案内の表示が異なります。' + g.id)
        shown.set(g.id, data)
      }
    }
  }
  Object.assign(advice, Object.fromEntries(shown))
  const report = knownReport5(
    rows,
    readings,
    { initial: digest(frozen), recheck: digest(raw) },
    introduced,
    advice,
    sources,
  )
  for (const [file, value] of [
    ['fifth-known.jsonl', raw],
    ['fifth-known-report.json', JSON.stringify(report, null, 2) + '\n'],
  ]) {
    if (args[0] === '--record') writeFileSync(folder + file, value, { flag: 'wx' })
    else assert.equal(digest(readFileSync(folder + file)), digest(value), '検査結果が一致しません。' + file)
  }
  const f = ({ n, total }: { n: number; total: number }) => (total ? n + '/' + total : '—')
  for (const k of groups5) {
    const name = titles5[k],
      item = report.groups[k]
    const { after: r, extra } = item
    console.log(
      name,
      r.size,
      [r.inScopeExact, r.outOfScopeOpened, r.exactWhenOpened, r.guidePrecision, r.guideRecall, r.pairsOrdered]
        .map(f)
        .join(' '),
      '案内込み',
      f(r.directExact),
      '未案内',
      r.noDirectRoute,
      '聞き返し',
      extra.questions,
      '個別の案内なし',
      extra.remaining.none,
    )
  }
  console.log('再検査のSHA-256', report.hashes.recheck)
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
