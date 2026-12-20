import { fraction, mark, summarize, type Observation } from './score.ts'
import type { Advice, Route } from './regression.ts'
import type { SecondLabel } from './second-labels.ts'

export const secondPins = {
  protocol: '21ba97c3090f82d5c06c1e77b049a73bb38b3b01',
  labels: 'b25d1aad48780646a8b74b4663c1c414d8c6bc18',
  baseline: '1c22e7ef8bfeb25942ff86de1d192257ed53accb',
  candidate: 'a58e3c19cb53ddd542c77d6307eed693cb38bbcd',
} as const
export const groups = ['reserve', 'work', 'bicycle', 'two', 'mixed'] as const
export type SecondGroup = (typeof groups)[number]
export const groupTitles: Record<SecondGroup, string> = {
  reserve: '予備のFAQ',
  work: '労働相談',
  bicycle: '自転車',
  two: '別件2テーマ',
  mixed: '別件と対象外',
}
export type Target = Pick<SecondLabel, 'id' | 'guides' | 'expected'>
export type Trial = Target & {
  section: SecondGroup
  tag: SecondLabel['tag'] | 'paired'
  note?: string
  source?: { owner: string; url: string; group: string }
  overlap?: { template?: true; similar?: true; reference?: true }
  parts?: [Target, Target]
}
export type SecondReading = { observed: Observation; routes: Route[] }
export type SecondAttempt = Trial & {
  baseline: Observation
  candidate: SecondReading
}
function ordered(parts: Target[] | undefined, read: Observation) {
  if (!parts) return null
  const items = read.parts
  return !!items && items.length === parts.length && parts.every((part, i) => mark(part, items[i]).exact)
}
export function grade(attempt: SecondAttempt) {
  const { candidate, baseline, parts } = attempt
  const before = mark(attempt, baseline)
  const after = mark(attempt, candidate.observed)
  const routes = candidate.routes
  if (routes.length !== (after.parts?.length ?? 1) || routes.some((r) => r.article && r.guides.length))
    throw Error('質問と案内の対応が不正です。')
  const guides = mark(
    { id: attempt.id, expected: attempt.guides },
    {
      mode: after.mode,
      selected: [...new Set(routes.flatMap((r) => r.guides))],
      suggestions: [],
    },
  )
  const article = routes.some((r) => r.article)
  const beforeParts = ordered(parts, before)
  const afterParts = ordered(parts, after)
  const guideParts = parts
    ? routes.length === parts.length &&
      parts.every(
        (part, i) =>
          mark(
            { id: part.id, expected: part.guides },
            { mode: after.mode, selected: routes[i].guides, suggestions: [] },
          ).exact,
      )
    : null
  return { attempt, before, after, beforeParts, afterParts, guides, guideParts, article }
}
export type Graded = ReturnType<typeof grade>
function stats(rows: Graded[], version: 'before' | 'after') {
  const marks = rows.map((x) => x[version])
  const partial = rows.filter((x) => x.attempt.tag === 'mixed')
  const paired = rows.filter((x) => x.attempt.parts)
  return {
    ...summarize(marks),
    missed: fraction(
      marks.filter((x) => x.missed.length).length,
      marks.filter((x) => x.expected.length).length,
    ),
    extra: fraction(marks.filter((x) => x.extra.length).length, marks.length),
    partial: fraction(partial.filter((x) => x[version].exact).length, partial.length),
    partExact: fraction(
      paired.filter((x) => (version === 'before' ? x.beforeParts : x.afterParts)).length,
      paired.length,
    ),
  }
}
export function secondMetrics(rows: Graded[]) {
  const guidance = summarize(rows.map((x) => x.guides))
  const guidePairs = rows.filter(
    (x) => x.attempt.parts && (x.guides.expected.length || x.guides.selected.length),
  )
  const aside = rows.filter((x) => !x.after.expected.length && !x.after.selected.length)
  const changed = (f: (r: Graded) => unknown) => rows.filter(f).length
  return {
    before: stats(rows, 'before'),
    after: stats(rows, 'after'),
    guidePrecision: guidance.topicPrecision,
    guideRecall: guidance.topicRecall,
    guidePartExact: fraction(guidePairs.filter((x) => x.guideParts).length, guidePairs.length),
    guideExtra: changed((x) => x.guides.extra.length),
    guideMissed: changed((x) => x.guides.missed.length),
    improved: changed((x) => !x.before.exact && x.after.exact),
    regressed: changed((x) => x.before.exact && !x.after.exact),
    unresolved: changed((x) => !x.before.exact && !x.after.exact),
    outside: {
      guided: aside.filter((x) => x.guides.selected.length).length,
      lookup: aside.filter((x) => !x.guides.selected.length && x.article).length,
      neither: aside.filter((x) => !x.guides.selected.length && !x.article).length,
    },
  }
}
export function secondReport(rows: SecondAttempt[], sha256: string, advice: Record<string, Advice>) {
  const all = rows.map(grade)
  const singles = all.filter((x) => !x.attempt.parts)
  const overlap = singles.filter((x) => x.attempt.overlap && Object.keys(x.attempt.overlap).length)
  return {
    format: 'jp-law-second-report/v1',
    ...secondPins,
    sha256,
    scores: Object.fromEntries(
      groups.map((k) => [k, secondMetrics(all.filter((x) => x.attempt.section === k))]),
    ) as Record<SecondGroup, ReturnType<typeof secondMetrics>>,
    originals: secondMetrics(singles),
    paired: secondMetrics(all.filter((x) => x.attempt.parts)),
    overlap: {
      count: overlap.length,
      template: overlap.filter((x) => x.attempt.overlap?.template).length,
      similar: overlap.filter((x) => x.attempt.overlap?.similar).length,
      reference: overlap.filter((x) => x.attempt.overlap?.reference).length,
    },
    withoutOverlap: secondMetrics(singles.filter((x) => !overlap.includes(x))),
    advice,
  }
}
