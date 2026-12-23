import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { digest } from '../checks/external/sampling.ts'
import {
  labelFile9,
  labelPlan9,
  prepare9,
  selection9,
  instruments9,
} from '../checks/external/ninth-labels.ts'
import { compare9, summary9, type Stored9, type Version9 } from '../checks/external/ninth-grade.ts'
import policy from '../checks/external/ninth-policy.json' with { type: 'json' }
import { readNinth, ninthFiles } from './read-ninth.ts'
import { fixed8 } from './read-eighth.ts'
import { readThirdVersion } from './third-version.ts'
import { ninthObserver } from './ninth-version.ts'

const [side, action = 'check', pin, prev, ...extra] = process.argv.slice(2)
assert(side === 'first' || side === 'reserve', 'first または reserve を指定します。')
assert(!extra.length && ['lock', 'save', 'check'].includes(action))
fixed8(selection9, ninthFiles)
const lockPath = labelPlan9(side)
const prefix = 'checks/external/ninth-' + side + '-'
const file = prefix + 'report.json'
if (action === 'lock') {
  assert(!existsSync(lockPath))
  if (side === 'first') assert(!pin && !prev)
  else assert(pin && prev && pin !== prev)
} else assert(!prev)
const frozen = action === 'lock' ? undefined : JSON.parse(readFileSync(lockPath, 'utf8'))
const { rows } = await readNinth()
const { trials, lock } = prepare9(
  rows,
  side,
  frozen?.candidate ?? pin ?? policy.candidate,
  frozen?.reference ?? prev ?? policy.reference,
)
const experiments = trials.filter((t) => t.targets.length === 1)
const text = new Map(experiments.map((t) => [t.id, t.question]))
if (action === 'lock') {
  // No call to the pinned applications, even for a dry run.
  writeFileSync(lockPath, JSON.stringify(lock, null, 2) + '\n', { flag: 'wx' })
  console.log(lock.summary)
  process.exit(0)
}
assert.deepEqual(lock, frozen)
const revision = action === 'save' ? pin : JSON.parse(readFileSync(file, 'utf8')).labels
assert(typeof revision === 'string' && /^[0-9a-f]{40}$/.test(revision))
if (action === 'check') assert(!pin)
fixed8(revision, [...ninthFiles, lockPath, labelFile9(side), ...instruments9])
mkdirSync('.local', { recursive: true })
const tmp = mkdtempSync(resolve('.local/ninth-'))
try {
  async function reader(which: Version9) {
    const code = await readThirdVersion(tmp, lock[which], which)
    return ninthObserver(code.dir, code.runtime, lock[which])
  }
  const a = await reader('reference'),
    b = await reader('candidate')
  for (const t of experiments) b.expect(t.targets[0])
  const logs = trials.map((t) => ({ id: t.id, reference: a.run(t, text), candidate: b.run(t, text) }))
  const scores: Stored9[] = logs.map((r, i) => ({ ...r, targets: trials[i].targets }))
  const comparisons = compare9(scores)
  const single = comparisons.filter((x) => x.targets.length === 1)
  const pairs = comparisons.filter((x) => x.targets.length === 2)
  const catalog = JSON.stringify({ reference: a.catalog(), candidate: b.catalog() }) + '\n'
  const raw = logs.map((x) => JSON.stringify(x)).join('\n') + '\n'
  const report = {
    format: 'jp-law-ask-ninth-report/v1',
    side,
    labels: revision,
    lock: digest(readFileSync(lockPath)),
    reference: lock.reference,
    candidate: lock.candidate,
    sha256: digest(raw),
    catalog: digest(catalog),
    single: summary9(single),
    pairs: summary9(pairs),
    groups: Object.fromEntries(
      policy.groups.map((k) => [k, summary9(single.filter((x) => x.targets[0].group === k))]),
    ),
    sections: Object.fromEntries(
      [...new Set(single.map((x) => x.targets[0].section))].map((k) => [
        k,
        summary9(single.filter((x) => x.targets[0].section === k)),
      ]),
    ),
  }
  const files = [
    [prefix + 'observed.jsonl', raw],
    [prefix + 'catalog.json', catalog],
    [file, JSON.stringify(report, null, 2) + '\n'],
  ]
  if (action === 'save')
    for (const [name] of files) assert(!existsSync(name), '既存の結果は上書きできません。' + name)
  for (const [name, value] of files) {
    if (action === 'save') writeFileSync(name, value, { flag: 'wx' })
    else assert(digest(readFileSync(name)) === digest(value), '当初の記録と異なります。' + name)
  }
  for (const [key, section] of Object.entries({
    single: report.single,
    pairs: report.pairs,
    ...report.groups,
  })) {
    const { full, partial, direct, includingInputs, precision, clarify, outside, startedOutside } =
      section.candidate
    const count = ({ n, total }: typeof full) => (total ? n + '/' + total : '—')
    console.log(
      key,
      [full, partial, direct, includingInputs, precision, clarify, outside, startedOutside]
        .map(count)
        .join(' '),
    )
  }
  console.log(report.sha256)
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
