import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { digest, govArchive, sampleCorpus } from '../checks/external/sampling.ts'
import { municipalCorpus, council } from '../checks/external/municipal.ts'
import { focusCorpus } from '../checks/external/focus.ts'
import { pairQuestions } from '../checks/external/pair.ts'
import { original, type Expected, type Original, type Attempt } from '../checks/external/report.ts'
import { councilQuestions } from './read-council.ts'
import auditSplit from '../checks/external/split.json' with { type: 'json' }
import focusSplit from '../checks/external/focus.json' with { type: 'json' }
import municipalSplit from '../checks/external/municipal.json' with { type: 'json' }
import plan from '../checks/external/labels/plan.json' with { type: 'json' }

export type Prompt = Omit<Attempt, 'baseline' | 'candidate' | 'overlap'> & { question: string }
export function expected(section: Original) {
  const file = readFileSync('checks/external/labels/' + section + '.jsonl', 'utf8')
  const data: Expected[] = file
    .trimEnd()
    .split('\n')
    .map((s) => JSON.parse(s))
  for (const x of data) {
    assert.match(x.id, section === 'municipal' ? /^k[1-9][0-9]*$/ : /^[1-9][0-9]*$/)
    assert.ok(Object.hasOwn(plan.definitions, x.tag))
    assert.ok(Array.isArray(x.expected) && x.expected.every((id) => typeof id === 'string'))
    assert.equal(new Set(x.expected).size, x.expected.length)
    assert.equal(x.expected.length > 0, x.tag === 'in' || x.tag === 'mixed')
    if (x.tag === 'mixed') assert.ok(x.note)
  }
  assert.deepEqual(
    {
      questions: data.length,
      some: data.filter((x) => x.expected.length).length,
      mixed: data.filter((x) => x.tag === 'mixed').length,
      multi: data.filter((x) => x.expected.length > 1).length,
    },
    plan.datasets[section],
  )
  return data
}

export function prompts() {
  const gov = readFileSync('.local/external/data.jsonl')
  assert.equal(digest(gov), govArchive.sha256)
  const corpus = sampleCorpus(gov.toString('utf8'))
  assert.deepEqual(corpus.protocol, auditSplit)
  const focus = focusCorpus(corpus)
  assert.deepEqual(focus.plan, focusSplit)
  const column = councilQuestions(readFileSync('.local/external/kosodate.xlsx'))
  const municipal = municipalCorpus(column, [...Object.values(corpus.groups).flat(), ...focus.rows])
  assert.deepEqual(municipal.plan, municipalSplit)
  const strata = focus.plan.manifest.flatMap((g) => Array<string>(g.selected).fill(g.area))
  const samples = { audit: corpus.groups.audit, focus: focus.rows, municipal: municipal.rows }
  const rows: Prompt[] = []
  for (const section of original) {
    const labels = expected(section)
    assert.equal(labels.length, samples[section].length)
    for (const [i, s] of samples[section].entries()) {
      const x = labels[i]
      assert.equal(x.id, (section === 'municipal' ? 'k' : '') + s.line)
      const fromGov = section === 'municipal' ? undefined : samples[section][i]
      const source = fromGov
        ? { owner: fromGov.owner, url: fromGov.url }
        : { owner: council.owner, url: council.source }
      const stratum = section === 'focus' ? strata[i] : (fromGov?.category ?? 'municipal')
      rows.push({ ...x, section, stratum, source, question: s.question })
    }
  }
  assert.equal(new Set(rows.map((r) => r.id)).size, rows.length)
  const pool = rows.filter((r) => r.tag !== 'mixed')
  for (const section of ['two', 'mixed'] as const) {
    for (const p of pairQuestions(pool, section)) {
      rows.push({ ...p, section, stratum: section, tag: section === 'two' ? 'in' : 'mixed' })
    }
  }
  return rows
}
