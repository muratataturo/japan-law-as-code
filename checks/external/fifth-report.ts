import { fraction, summarize } from './score.ts'
import { gradeIntake, type Grade4 } from './fourth-report.ts'
import type { Reading3, Advice3 } from './third-report.ts'
import type { Trial5, Group5 } from './fifth-labels.ts'
import labels from './fifth-labels/plan.json' with { type: 'json' }
import plan from './fifth-plan.json' with { type: 'json' }

export const pins5 = {
  protocol: labels.protocol,
  selection: labels.selection,
  labels: 'c0c01d889a01d0f450bc0ab72b0fd1b1cee5e60b',
  reference: plan.reference,
  candidate: plan.candidate,
}
export const titles5: Record<Group5, string> = {
  primary: '相談',
  road: '交通',
  saitama: '住民税など',
  labor: '労働',
  care: '介護',
  junior: '小学校高学年',
  teen: '中高生',
  adult: '成人',
  hokkaido: '北海道警察',
  two: '判定2件',
  mixed: '判定と対象外',
}
export const groups5 = Object.keys(titles5) as Group5[]
export type Attempt5 = Trial5 & { reference: Reading3; candidate: Reading3 }
export function inGroup5(row: Trial5, g: Group5) {
  if (g === 'primary') return plan.primary.includes(row.section)
  if (g === 'road') return plan.road.includes(row.section)
  return row.section === g
}
export const gradeFifth = (sample: Attempt5) => ({
  sample,
  before: gradeIntake(sample, sample.reference),
  after: gradeIntake(sample, sample.candidate),
})
export type Graded5 = ReturnType<typeof gradeFifth>

function metrics(items: Grade4[]) {
  const summary = summarize(items.map((x) => x.row))
  const guides = summarize(items.map((x) => x.guides))
  const pairs = items.filter((x) => x.assigned),
    expected = items.filter((x) => x.requested),
    other = items.filter((x) => !x.requested)
  const facts = items.flatMap((x) => x.facts)
  const count = (rows: Grade4[], match: (x: Grade4) => boolean) =>
    fraction(rows.filter(match).length, rows.length)
  const none = items.filter((x) => x.noDirect)
  return {
    ...summary,
    guidePrecision: guides.topicPrecision,
    guideRecall: guides.topicRecall,
    directExact: count(expected, (x) => x.direct),
    noUnrequestedRoute: count(other, (x) => x.noDirect),
    pairsOrdered: count(pairs, (x) => !!x.assigned?.topics),
    pairedGuidesOrdered: count(pairs, (x) => !!x.assigned?.guides),
    bothOrdered: count(pairs, (x) => !!x.assigned?.topics && !!x.assigned?.guides),
    noDirectRoute: none.length,
    suggestionsOnly: none.filter((x) => x.row.suggestions.length).length,
    missedDirect: expected.filter((x) => x.noDirect).length,
    article: items.filter((x) => x.article).length,
    factsExplicit: {
      exact: fraction(facts.filter((x) => x.state === 'correct').length, facts.length),
      wrong: facts.filter((x) => x.state === 'wrong').length,
      missing: facts.filter((x) => x.state === 'missing').length,
    },
  }
}
export function compareFifth(rows: Graded5[]) {
  return {
    before: metrics(rows.map((x) => x.before)),
    after: metrics(rows.map((x) => x.after)),
    improved: rows.filter((x) => !x.before.topics && x.after.topics).length,
    regressed: rows.filter((x) => x.before.topics && !x.after.topics).length,
  }
}
export function fifthReport(
  attempts: Attempt5[],
  sha256: string,
  advice: { reference: Advice3; candidate: Advice3 },
) {
  const rows = attempts.map(gradeFifth)
  if (new Set(rows.map((x) => x.sample.id)).size !== rows.length) throw Error('第5回のIDに重複があります。')
  for (const [key, side] of [
    ['reference', 'before'],
    ['candidate', 'after'],
  ] as const) {
    const ids = new Set(
      rows.flatMap((x) => [...x[side].guides.selected, ...(key === 'candidate' ? x.sample.guides : [])]),
    )
    if (
      ids.size !== Object.keys(advice[key]).length ||
      Array.from(ids).some((id) => !Object.hasOwn(advice[key], id))
    )
      throw Error('第5回の案内の記録に過不足があります。')
  }
  const groups = Object.fromEntries(
    groups5.map((g) => [g, compareFifth(rows.filter((x) => inGroup5(x.sample, g)))]),
  ) as Record<Group5, ReturnType<typeof compareFifth>>
  return { format: 'jp-law-ask-fifth-results/v1', ...pins5, sha256, groups, advice }
}
