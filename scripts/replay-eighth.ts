import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { catalog8 } from './eighth-catalog.ts'
import { resolve } from 'node:path'
import { fixed8, readEighth } from './read-eighth.ts'
import { labelsDir8, eighthInputs } from '../checks/external/eighth-labels.ts'
import { pins8, report8, type Attempt8 } from '../checks/external/eighth-report.ts'
import { eighthObserver } from './eighth-version.ts'
import { readThirdVersion } from './third-version.ts'

const args = process.argv.slice(2)
assert.equal(args.length, 0)
const split = 'audit'
const pins = pins8[split]
const folder = 'checks/external/'
fixed8(pins.protocol, [
  folder + 'pair.ts',
  folder + 'sampling.ts',
  folder + 'text-bank.ts',
  'docs/external-eighth.md',
  folder + 'eighth-plan.json',
])
fixed8(pins.selection, [
  folder + 'eighth.ts',
  folder + 'eighth.json',
  'scripts/read-eighth.ts',
  'scripts/comparison-inputs.ts',
])
const { trials, index, questions } = eighthInputs((await readEighth()).rows, split)
assert.equal(index.reference, pins.reference)
assert.equal(index.candidate, pins.candidate)
fixed8(pins.labels, [
  'docs/eighth-labels.md',
  labelsDir8(split) + 'plan.json',
  ...Object.keys(index.datasets).map((k) => labelsDir8(split) + k + '.jsonl'),
  folder + 'seventh-report.ts',
  folder + 'sixth-report.ts',
  folder + 'score.ts',
  'scripts/seventh-version.ts',
  'scripts/external-runtime.ts',
  'scripts/third-version.ts',
])
const tmp = resolve(mkdtempSync('.local/eighth-'))
try {
  async function reader(side: 'reference' | 'candidate') {
    const { dir, runtime } = await readThirdVersion(tmp, pins[side], side)
    return { ...(await eighthObserver(dir, runtime, side === 'candidate')), dir }
  }
  const reference = await reader('reference'),
    candidate = await reader('candidate')
  const attempts: Attempt8[] = trials.map(({ question, ...t }) => ({
    ...t,
    reference: reference.run(t, question, questions),
    candidate: candidate.run(t, question, questions),
  }))
  const raw = attempts.map((x) => JSON.stringify(x)).join('\n') + '\n'
  const report = report8(
    attempts,
    split,
    pins,
    { candidate: candidate.advice, reference: reference.advice },
    raw,
  )
  const catalog =
    JSON.stringify(
      {
        reference: await catalog8(reference.dir, pins.reference, attempts, 'reference', reference.advice),
        candidate: await catalog8(candidate.dir, pins.candidate, attempts, 'candidate', candidate.advice),
      },
      null,
      2,
    ) + '\n'
  const summary = JSON.stringify(report, null, 2) + '\n'
  for (const { id, question } of trials)
    assert(
      !raw.includes(question) && !summary.includes(question) && !catalog.includes(question),
      '原文と重なる記録があります。' + id,
    )
  for (const [file, data] of [
    ['observed.jsonl', raw],
    ['report.json', summary],
    ['catalog.json', catalog],
  ]) {
    const path = folder + 'eighth-' + split + '-' + file
    assert(data === readFileSync(path, 'utf8'), '再現できません。' + file)
  }
  for (const group of ['single', 'work', 'life', 'road', 'roadsWithoutAkita', 'pairs', 'two', 'mixed']) {
    const r = report.groups[group]
    console.log(
      group,
      ...[r.reference, r.candidate].map((m) =>
        [m.direct, m.withInputs, m.noRelevant, m.startedOutside, m.irrelevant]
          .map((x) => x.n + '/' + x.total)
          .join(' '),
      ),
    )
  }
  console.log(split, report.sha256)
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
