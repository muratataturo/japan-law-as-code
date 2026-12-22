import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { reobserve } from './reobserve.ts'
import { digest } from '../checks/external/sampling.ts'
import { thirdInputs } from './third-inputs.ts'
import { groups3, titles3, type Attempt3 } from '../checks/external/third-report.ts'
import { knownReport3, recheck3 } from '../checks/external/third-known.ts'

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
  const { readings, raw, introduced, advice, sources } = await reobserve(tmp, recheck3, rows, inputs)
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
