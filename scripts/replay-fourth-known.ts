import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { reobserve } from './reobserve.ts'
import { digest } from '../checks/external/sampling.ts'
import { fourthSections } from '../checks/external/fourth.ts'
import { fourthInputs } from './fourth-inputs.ts'
import { groups4, titles4, type Attempt4 } from '../checks/external/fourth-report.ts'
import { knownReport4, recheck4 } from '../checks/external/fourth-known.ts'

const args = process.argv.slice(2)
assert(args.length === 0 || (args.length === 1 && args[0] === '--record'))
const folder = 'checks/external/'
const frozen = readFileSync(folder + 'fourth-observed.jsonl', 'utf8')
const rows = frozen
  .trimEnd()
  .split('\n')
  .map((x) => JSON.parse(x) as Attempt4)
const inputs = await fourthInputs()
assert.equal(rows.length, inputs.length)
for (const path of [
  'scripts/fourth-inputs.ts',
  'scripts/replay-fourth.ts',
  'scripts/third-version.ts',
  'scripts/external-history.ts',
  ...fourthSections.map((s) => folder + 'fourth-labels/' + s + '.jsonl'),
  'scripts/read-fourth.ts',
  'scripts/external-runtime.ts',
  ...[
    'fourth-observed.jsonl',
    'fourth-report.json',
    'fourth-report.ts',
    'fourth.ts',
    'fourth-labels.ts',
    'third-labels.ts',
    'score.ts',
    'pair.ts',
    'sampling.ts',
    'fourth-plan.json',
    'fourth.json',
    'fourth-labels/plan.json',
  ].map((x) => folder + x),
]) {
  const pinned = execFileSync('git', ['show', recheck4.initial + ':' + path], { maxBuffer: 5_000_000 })
  assert(readFileSync(path).equals(pinned), '事前の比較条件と異なります。' + path)
}
const tmp = resolve(mkdtempSync('.local/fourth-known-'))
try {
  const { readings, raw, introduced, advice, sources } = await reobserve(tmp, recheck4, rows, inputs)
  const report = knownReport4(
    rows,
    readings,
    { initial: digest(frozen), recheck: digest(raw) },
    introduced,
    advice,
    sources,
  )
  for (const [file, value] of [
    ['fourth-known.jsonl', raw],
    ['fourth-known-report.json', JSON.stringify(report, null, 2) + '\n'],
  ]) {
    if (args[0] === '--record') writeFileSync(folder + file, value, { flag: 'wx' })
    else assert.equal(digest(readFileSync(folder + file)), digest(value), '検査結果が一致しません。' + file)
  }
  const f = ({ n, total }: { n: number; total: number }) => (total ? n + '/' + total : '—')
  for (const k of groups4) {
    const name = titles4[k],
      item = report.groups[k]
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
