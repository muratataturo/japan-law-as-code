// Rerun the frozen questions on the working tree without changing the first
// observation, labels or their figures. New coverage is also an extra in this
// comparison. Look at individual IDs before interpreting the differences.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { seventhInputs } from './seventh-inputs.ts'
import { loadRuntime } from './external-runtime.ts'
import { seventhObserver } from './seventh-version.ts'
import { gradeSeventh, type Attempt7 } from '../checks/external/seventh-report.ts'
import type { Grade6 } from '../checks/external/sixth-report.ts'
import report from '../checks/external/seventh-report.json' with { type: 'json' }
import { digest } from '../checks/external/sampling.ts'

const data = readFileSync('checks/external/seventh-observed.jsonl', 'utf8')
assert.equal(digest(data), report.sha256)
const initial: Attempt7[] = data
  .trim()
  .split('\n')
  .map((line) => JSON.parse(line))
const dir = process.cwd()
const current = await seventhObserver(dir, await loadRuntime(dir), true)
const input = await seventhInputs()
assert.equal(input.length, initial.length)
const originals = new Map(input.filter((x) => x.tag !== 'paired').map((x) => [x.id, x.question]))
const rows = input.map(({ question, ...sample }, i) => {
  const { candidate: reference, reference: _, ...prior } = initial[i]
  assert.deepEqual(sample, prior)
  const candidate = current.run(sample, question, originals)
  return gradeSeventh({ ...sample, reference, candidate })
})
function summary(rows: Grade6[]) {
  const count = (predicate: (r: Grade6) => boolean) => rows.filter(predicate).length
  const assigned = rows.flatMap((r) => r.fields)
  function fields(blank: boolean) {
    const group = assigned.filter((f) => (f.wanted === null) === blank)
    return [group.filter((f) => f.state === 'correct').length, group.length]
  }
  return {
    total: rows.length,
    topics: [count((r) => !!r.row.expected.length && r.topicsOrdered), count((r) => !!r.row.expected.length)],
    guides: [
      count((r) => !!r.guides.expected.length && r.guidesOrdered),
      count((r) => !!r.guides.expected.length),
    ],
    falseStarts: count((r) => !r.row.expected.length && !!r.row.selected.length),
    irrelevant: count((r) => !r.requested && (!r.noDirect || r.article)),
    noneExpected: count((r) => !r.requested),
    wrongValues: assigned.filter((f) => f.state === 'wrong').length,
    exactWithInputs: count((r) => r.requested && r.direct && r.fields.every((f) => f.state === 'correct')),
    combined: [count((r) => r.requested && r.direct), count((r) => r.requested)],
    topicsExtra: count((r) => !!r.row.extra.length),
    guidesExtra: count((r) => !!r.guides.extra.length),
    stated: fields(false),
    blank: fields(true),
    unscored: rows.flatMap((r) => r.uncovered).length,
  }
}
const all = rows.map(({ sample, after, before }) => ({
  id: sample.id,
  group: sample.group,
  section: sample.section,
  current: sample.candidate,
  after,
  before,
}))
const groups = Object.fromEntries(
  [...new Set(all.flatMap((r) => [r.group, r.section]))].map((name) => {
    const group = all.filter((r) => r.group === name || r.section === name)
    return [
      name,
      {
        first: summary(group.map((x) => x.before)),
        practice: summary(group.map((x) => x.after)),
        extra: group
          .filter((r) => r.after.guides.extra.length || r.after.row.extra.length)
          .map(({ id, after }) => ({ id, topics: after.row.extra, guides: after.guides.extra })),
        lost: group.filter((r) => r.before.direct && !r.after.direct).map((x) => x.id),
        newMatches: group.filter((r) => !r.before.direct && r.after.direct).map((x) => x.id),
      },
    ]
  }),
)
console.log(
  JSON.stringify(
    {
      format: 'seventh-practice/v1',
      source: report.sha256,
      groups,
      ...(process.argv.includes('--details') ? { all } : {}),
    },
    null,
    2,
  ),
)
