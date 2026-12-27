// Recheck only *released* observations. A new run becomes development
// evidence; never replace or call it an initial score.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { labelPlan9, prepare9 } from '../checks/external/ninth-labels.ts'
import { compare9, summary9, type Log9, type Rate9 } from '../checks/external/ninth-grade.ts'
import { readNinth } from './read-ninth.ts'
import { loadRuntime } from './external-runtime.ts'
import { digest } from '../checks/external/sampling.ts'
import policy from '../checks/external/ninth-policy.json' with { type: 'json' }
import { ninthObserver } from './ninth-version.ts'

const args = process.argv.slice(2)
const side = args[0] === '--confirm' ? 'reserve' : 'first'
if (side === 'reserve') args.shift()
assert(
  !args.length ||
    (args.length === 2 && args[0] === '--details' && /^\.local\/[a-zA-Z0-9_-]+\.jsonl$/.test(args[1])),
)
const prefix = 'checks/external/ninth-' + side + '-'
const lock = JSON.parse(readFileSync(labelPlan9(side), 'utf8'))
const report = JSON.parse(readFileSync(prefix + 'report.json', 'utf8'))
const prior = readFileSync(prefix + 'observed.jsonl', 'utf8')
assert.equal(report.sha256, digest(prior))
const archived: Log9[] = prior
  .trimEnd()
  .split('\n')
  .map((s) => JSON.parse(s))
const { trials, lock: prepared } = prepare9((await readNinth()).rows, side, lock.candidate, lock.reference)
assert.deepEqual(prepared, lock)
assert.equal(trials.length, archived.length)
const here = resolve('.')
const observer = await ninthObserver(here, await loadRuntime(here), 'working-tree')
const text = new Map(trials.filter((t) => t.targets.length === 1).map((t) => [t.id, t.question]))
const data = trials.map((t, i) => {
  assert.equal(t.id, archived[i].id)
  return { id: t.id, reference: archived[i].candidate, candidate: observer.run(t, text) }
})
const readings = compare9(data.map((x, i) => ({ ...x, targets: trials[i].targets })))
const single = readings.filter((r) => r.targets.length === 1)
const pairs = readings.filter((r) => r.targets.length === 2)
const groups: Record<string, typeof single> = {
  single,
  pairs,
  ...Object.fromEntries(policy.groups.map((g) => [g, single.filter((r) => r.targets[0].group === g)])),
}
const rate = (x: Rate9) => (x.total ? x.n + '/' + x.total : '—')
const raw = data.map((x) => JSON.stringify(x)).join('\n') + '\n'
if (args.length) writeFileSync(args[1], raw, { flag: 'wx', mode: 0o600 })
console.log('既知の質問。初回の固定結果とは別の開発用集計です。')
console.log(
  '分野　対応可　一部　両方の計　入力含む　表示中一致　聞返し　保留　誤開始　明示　空欄　改善　後退',
)
for (const [name, rows] of Object.entries(groups)) {
  const { candidate: g, improve, decline } = summary9(rows)
  console.log(
    name,
    [
      g.full,
      g.partial,
      g.direct,
      g.includingInputs,
      g.precision,
      g.clarify,
      g.outside,
      g.startedOutside,
      g.filled.exact,
      g.blank.exact,
    ]
      .map(rate)
      .join(' '),
    improve.length,
    decline.length,
    decline.join(','),
  )
}
console.log('初回の記録', report.sha256, '今回の比較', digest(raw))
