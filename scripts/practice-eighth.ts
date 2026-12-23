// Once these questions have informed development, compare on the same rubric
// without writing a second "first" observation or publishing any user text.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { readEighth } from './read-eighth.ts'
import { eighthInputs } from '../checks/external/eighth-labels.ts'
import { digest } from '../checks/external/sampling.ts'
import { grade8, buckets8, overview8, type Attempt8 } from '../checks/external/eighth-grade.ts'
import { eighthObserver } from './eighth-version.ts'
import { loadRuntime } from './external-runtime.ts'
import confirm from '../checks/external/eighth-confirm-report.json' with { type: 'json' }
import audit from '../checks/external/eighth-audit-report.json' with { type: 'json' }

const args = process.argv.slice(2)
const split = args[0] === '--confirm' ? 'confirm' : 'audit'
if (split === 'confirm') args.shift()
const report = split === 'confirm' ? confirm : audit
assert(
  !args.length ||
    (args.length === 2 && args[0] === '--details' && /^\.local\/[A-Za-z0-9_-]+\.jsonl$/.test(args[1])),
)
const { trials, questions } = eighthInputs((await readEighth()).rows, split)
const saved = readFileSync('checks/external/eighth-' + split + '-observed.jsonl', 'utf8')
assert.equal(digest(saved), report.sha256)
const first: Attempt8[] = saved
  .trimEnd()
  .split('\n')
  .map((s) => JSON.parse(s))
assert.equal(trials.length, first.length)
const here = resolve('.')
const reader = await eighthObserver(here, await loadRuntime(here), false)
const data = trials.map(({ question, ...row }, i) => {
  const { reference, candidate, ...expected } = first[i]
  assert(reference && candidate)
  assert.deepEqual(row, expected)
  return { ...row, reference: candidate, candidate: reader.run(row, question, questions) }
})
const results = buckets8(data.map(grade8))
const changed = results.single.filter(
  (x) => x.reference.direct !== x.candidate.direct || x.reference.noDirect !== x.candidate.noDirect,
)
const groups = Object.fromEntries(
  Object.entries(results).map(([id, list]) => {
    const m = overview8(list, 'candidate')
    const count = (n: { n: number; total: number }) => [n.n, n.total]
    return [
      id,
      {
        help: count(m.direct),
        withInputs: count(m.withInputs),
        noRelevant: count(m.noRelevant),
        outside: count(m.irrelevant),
        starts: count(m.startedOutside),
        ambiguous: [m.ambiguousWithPrompt, m.ambiguous],
        filled: m.explicit,
        blank: m.blank,
      },
    ]
  }),
)
const raw = data.map((x) => JSON.stringify(x)).join('\n') + '\n'
if (args.length) writeFileSync(args[1], raw, { flag: 'wx' })
console.log(
  JSON.stringify(
    {
      scope: '第8回の既知の質問',
      split,
      first: report.sha256,
      recheck: digest(raw),
      changed: changed.map((x) => x.row.id),
      groups,
    },
    null,
    2,
  ),
)
