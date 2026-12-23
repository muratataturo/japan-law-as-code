import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { digest } from './sampling.ts'
import { pairQuestions, pairSeed } from './pair.ts'
import { checkTarget7, labelSummary, type Original7, type Target7, type Pair7 } from './seventh-labels.ts'
import type { Split8, Entry8 } from './eighth.ts'
import { protocol8 } from '../../scripts/read-eighth.ts'
import plan from './eighth-plan.json' with { type: 'json' }
import manifest from './eighth.json' with { type: 'json' }

export const selection8 = 'b19ceef12bcfe37b95c34a1a399440c29b26625b'
export const labelsDir8 = (split: Split8) => 'checks/external/eighth-' + split + '/'
type Original8 = Omit<Original7, 'section'> & { section: string }
export type Trial8 = Original8 | Pair7
type LabelPlan = {
  format: string
  split: Split8
  protocol: string
  selection: string
  candidate: string
  reference: string
  datasets: Record<string, ReturnType<typeof labelSummary> & { sha256: string }>
  total: ReturnType<typeof labelSummary>
  pairs: Record<'two' | 'mixed', { size: number; sha256: string }>
}

export function readLabels8(split: Split8) {
  const directory = labelsDir8(split)
  const index: LabelPlan = JSON.parse(readFileSync(directory + 'plan.json', 'utf8'))
  assert.equal(index.format, 'jp-law-ask-eighth-labels/v1')
  assert.equal(index.split, split)
  assert.equal(index.protocol, protocol8)
  assert.equal(index.selection, selection8)
  assert.equal(plan.pairs, pairSeed)
  if (split === 'audit') {
    assert.equal(index.candidate, plan.candidate)
    assert.equal(index.reference, plan.reference)
  }
  const sections = plan.sources.filter((s) => s.split === split).map((x) => x.id)
  assert.deepEqual(Object.keys(index.datasets), sections)
  const originals = sections.flatMap((section) => {
    const specs = manifest.records.filter((x) => x.section === section && x.status === 'selected')
    const raw = readFileSync(directory + section + '.jsonl', 'utf8')
    const lines = raw.trimEnd().split('\n')
    assert.equal(lines.length, specs.length, section)
    const labels = lines.map((line, i) => {
      const row: Target7 = JSON.parse(line)
      const { id, group, url, listing, owner, position, sha256 } = specs[i]
      assert.equal(specs[i].split, split)
      assert(group === 'work' || group === 'life' || group === 'road')
      checkTarget7(row, id)
      return { ...row, section, group, source: { url, listing, owner, position, sha256 } } satisfies Original8
    })
    assert.deepEqual({ ...labelSummary(labels), sha256: digest(raw) }, index.datasets[section], section)
    return labels
  })
  assert.deepEqual(labelSummary(originals), index.total)
  return { index, originals }
}

export function eighthInputs(rows: Entry8[], split: Split8) {
  const { index, originals } = readLabels8(split)
  const inputs = rows.filter((x) => x.split === split)
  assert.equal(originals.length, inputs.length)
  const byId = new Map<string, Target7>()
  const pool = originals.map((original, i) => {
    const { section, group, source, ...target } = original
    const { question, id } = inputs[i]
    assert.equal(target.id, id)
    assert.equal(group, inputs[i].group)
    assert.equal(section, inputs[i].section)
    assert.equal(source.sha256, digest(question))
    assert(!JSON.stringify(target).includes(question), id)
    byId.set(id, target)
    return { ...original, question }
  })
  const trials: (Trial8 & { question: string })[] = [...pool]
  for (const section of ['two', 'mixed'] as const) {
    const pairs = pairQuestions(pool, section)
    assert.deepEqual(
      {
        size: pairs.length,
        sha256: digest(JSON.stringify(pairs.map((x) => [x.id, digest(x.question), x.expected]))),
      },
      index.pairs[section],
    )
    for (const pair of pairs) {
      const ids = /^(two|mixed)-(\w+-\d+)-(\w+-\d+)$/.exec(pair.id)
      assert(ids && ids[1] === section)
      const parts: Pair7['parts'] = [byId.get(ids[2])!, byId.get(ids[3])!]
      assert.deepEqual(
        pair.expected,
        parts.flatMap((x) => x.expected),
      )
      trials.push({
        ...pair,
        section,
        group: section,
        tag: 'paired',
        parts,
        title: parts.map((x) => x.title).join(' ／ '),
        guides: [...new Set(parts.flatMap((t) => t.guides))],
      })
    }
  }
  assert.equal(new Set(trials.map((x) => x.id)).size, trials.length)
  return { index, trials, questions: new Map(pool.map((x) => [x.id, x.question])) }
}
