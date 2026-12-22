import { fraction, mark, summarize, type Observation } from './score.ts'
import type { Target3 } from './third-labels.ts'
import type { Reading3, Advice3 } from './third-report.ts'
import type { Group4, Trial4 } from './fourth-labels.ts'
import type { Route } from './regression.ts'
import plan from './fourth-plan.json' with { type: 'json' }
import labels from './fourth-labels/plan.json' with { type: 'json' }

export const pins4 = {
  protocol: labels.protocol,
  selection: labels.selection,
  labels: '5b2127da495ab1e4871f236006c1c8aac9b3e023',
  extractor: 'd1514f5ba22d162e1ac9a605d5ff05b377369021',
  reference: plan.reference,
  candidate: plan.candidate,
} as const
export const groups4: Group4[] = [
  'primary',
  'traffic',
  'labour',
  'city',
  'cycle',
  'police',
  'quiz',
  'two',
  'mixed',
]
export const titles4: Record<Group4, string> = {
  primary: '公式FAQ',
  traffic: 'うち交通安全',
  labour: '労働基準法',
  city: '市民税など',
  cycle: '自転車',
  police: '警察',
  quiz: '交通クイズ',
  two: '判定2件',
  mixed: '判定と対象外',
}
export type Attempt4 = Trial4 & { reference: Reading3; candidate: Reading3 }
export function inGroup4(x: Trial4, group: Group4) {
  if (group === 'primary') return plan.primary.includes(x.section)
  if (group === 'traffic') return x.tag !== 'paired' && x.source.traffic
  return group === x.section
}

function same(expected: string[], actual: string[]) {
  return (
    expected.length === actual.length &&
    new Set(actual).size === actual.length &&
    expected.every((x) => actual.includes(x))
  )
}
export function orderedParts(parts: Target3[], o: Observation[], routes: Route[]) {
  const size = parts.length === o.length && parts.length === routes.length
  return {
    topics: size && parts.every((p, i) => same(p.expected, o[i].selected)),
    guides: size && parts.every((p, i) => same(p.guides, routes[i].guides) && !routes[i].article),
  }
}
export function gradeIntake(sample: Target3 & { parts?: Target3[] }, reading: Reading3) {
  const { observed, routes, fields } = reading
  const pieces = observed.parts ?? [observed]
  if (!pieces.length || routes.length !== pieces.length) throw Error('案内と判定の割り当てが違います。')
  for (const [i, p] of pieces.entries()) {
    const r = routes[i]
    if (
      p.parts ||
      !same(p.selected, p.selected) ||
      !same(r.guides, r.guides) ||
      (r.article && r.guides.length)
    )
      throw Error('別件の分割または案内が不正です。')
  }
  if (!same([...new Set(pieces.flatMap((p) => p.selected))], observed.selected))
    throw Error('別件の判定項目と全体が違います。')
  const assigned = sample.parts ? orderedParts(sample.parts, pieces, routes) : undefined
  const row = mark(sample, observed)
  const guides = mark(
    { id: sample.id, expected: sample.guides },
    { mode: observed.mode, selected: [...new Set(routes.flatMap((r) => r.guides))], suggestions: [] },
  )
  const article = routes.some((r) => r.article)
  const requested = !!(sample.expected.length || sample.guides.length)
  const noDirect = !row.selected.length && !guides.selected.length && !article
  const topics = row.exact && assigned?.topics !== false
  const direct = topics && guides.exact && assigned?.guides !== false && !article
  const expected = sample.parts ? undefined : sample.facts
  for (const [topic, values] of Object.entries(fields ?? {})) {
    if (
      !expected?.[topic] ||
      !row.selected.includes(topic) ||
      !Object.keys(values).length ||
      Object.keys(values).some((k) => !Object.hasOwn(expected[topic], k))
    )
      throw Error('事前に指定した入力だけを採点します。')
  }
  const facts = Object.entries(expected ?? {}).flatMap(([topic, values]) =>
    Object.entries(values).map(([key, wanted]) => {
      const actual = fields?.[topic]?.[key]
      return {
        topic,
        key,
        wanted,
        actual,
        state: actual === undefined ? 'missing' : actual === wanted ? 'correct' : 'wrong',
      }
    }),
  )
  return { row, guides, assigned, article, requested, noDirect, topics, direct, facts }
}
export const gradeFourth = (sample: Attempt4) => ({
  sample,
  before: gradeIntake(sample, sample.reference),
  after: gradeIntake(sample, sample.candidate),
})
export type Graded4 = ReturnType<typeof gradeFourth>
export type Grade4 = Graded4['after']

function metrics(items: Grade4[]) {
  const summary = summarize(items.map((x) => x.row))
  const guides = summarize(items.map((x) => x.guides))
  const facts = items.flatMap((x) => x.facts)
  const pairs = items.filter((x) => x.assigned)
  const natural = items.filter((x) => !x.assigned && x.row.expected.length > 1)
  const positive = items.filter((x) => x.requested),
    negative = items.filter((x) => !x.requested)
  return {
    ...summary,
    guidePrecision: guides.topicPrecision,
    guideRecall: guides.topicRecall,
    guideExact: guides.inScopeExact,
    noDirectRoute: items.filter((x) => x.noDirect).length,
    missedDirect: positive.filter((x) => x.noDirect).length,
    article: items.filter((x) => x.article).length,
    naturalMultiple: fraction(natural.filter((x) => x.topics).length, natural.length),
    pairsOrdered: fraction(pairs.filter((x) => x.assigned?.topics).length, pairs.length),
    pairedGuidesOrdered: fraction(pairs.filter((x) => x.assigned?.guides).length, pairs.length),
    directExact: fraction(positive.filter((x) => x.direct).length, positive.length),
    noUnrequestedRoute: fraction(negative.filter((x) => x.noDirect).length, negative.length),
    factsExplicit: {
      exact: fraction(facts.filter((x) => x.state === 'correct').length, facts.length),
      missing: facts.filter((x) => x.state === 'missing').length,
      wrong: facts.filter((x) => x.state === 'wrong').length,
    },
  }
}
export function compareFourth(rows: Graded4[]) {
  return {
    before: metrics(rows.map((x) => x.before)),
    after: metrics(rows.map((x) => x.after)),
    improved: rows.filter((x) => !x.before.topics && x.after.topics).length,
    regressed: rows.filter((x) => x.before.topics && !x.after.topics).length,
  }
}
export function fourthReport(
  attempts: Attempt4[],
  sha256: string,
  advice: { reference: Advice3; candidate: Advice3 },
) {
  const rows = attempts.map(gradeFourth)
  if (new Set(rows.map((x) => x.sample.id)).size !== rows.length) throw Error('重複した設問があります。')
  for (const [key, which] of [
    ['reference', 'before'],
    ['candidate', 'after'],
  ] as const) {
    const ids = new Set(
      rows.flatMap((x) => [...x[which].guides.selected, ...(key === 'candidate' ? x.sample.guides : [])]),
    )
    if (!same([...ids], Object.keys(advice[key]))) throw Error('案内本文と指定した出典が一致しません。')
  }
  const groups = Object.fromEntries(
    groups4.map((g) => [g, compareFourth(rows.filter((x) => inGroup4(x.sample, g)))]),
  ) as Record<Group4, ReturnType<typeof compareFourth>>
  return { format: 'jp-law-ask-fourth-results/v1', ...pins4, sha256, groups, advice }
}
