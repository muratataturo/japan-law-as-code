import { fraction, interval, mark, summarize, type Observation } from './score.ts'
import type { Advice, Route } from './regression.ts'
import type { Group6, Trial6 } from './sixth-labels.ts'
import type { Facts } from '../../src/engine.ts'
import plan from './sixth-plan.json' with { type: 'json' }
import labels from './sixth-labels/plan.json' with { type: 'json' }

export const pins6 = {
  protocol: labels.protocol,
  selection: labels.selection,
  labels: 'fff02e7da66842f7a8434d7019a8e74094897403',
  reference: plan.reference,
  candidate: plan.candidate,
} as const
export const titles6: Record<Group6, string> = {
  consult: '生活相談',
  road: '自転車の交通ルール',
  two: '別件で2判定',
  mixed: '片方だけ判定',
  labor: '長野県の労働相談',
  tax: '塩尻市の住民税',
  benefit: '堺市の児童手当',
  ish1: '石川県警察 1',
  ish2: '石川県警察 2',
  ish3: '石川県警察 3',
  ish4: '石川県警察 4',
  hyogo: '兵庫県警察',
  saitama: '埼玉県警察',
  tottori: '鳥取県',
}
export const groups6 = Object.keys(titles6) as Group6[]
export function inGroup6(x: Trial6, g: Group6) {
  if (g === 'consult' || g === 'road') return x.tag !== 'paired' && x.source.road === (g === 'road')
  return x.section === g
}
export type Part6 = Route & {
  // id of the original question if a piece can be identified unambiguously
  origin: string | null
  ask?: string
  fields: Record<string, Facts>
  next: Record<string, string>
}
export type Reading6 = { observed: Observation; parts: Part6[] }
export type Attempt6 = Trial6 & { reference: Reading6; candidate: Reading6 }
export type Advice6 = Record<string, Advice>
const union = (list: string[]) => [...new Set(list)]
const same = (a: string[], b: string[]) =>
  new Set(a).size === a.length &&
  a.length === b.length &&
  a.every((x) => b.includes(x)) &&
  new Set(b).size === b.length
export function grade6(item: Trial6, reading: Reading6) {
  const { observed, parts } = reading
  const pieces = observed.parts ?? [observed]
  const targets = item.tag === 'paired' ? item.parts : [item]
  if (!pieces.length || pieces.length !== parts.length) throw Error('別件ごとの観測数を確認してください。')
  const row = mark(item, observed)
  for (const [i, p] of pieces.entries()) {
    const part = parts[i]
    if (
      p.parts ||
      !same(p.selected, p.selected) ||
      !same(p.suggestions, p.suggestions) ||
      !same(part.guides, part.guides) ||
      (part.article && part.guides.length) ||
      (part.origin !== null && !targets.some((t) => t.id === part.origin)) ||
      !same(p.selected, Object.keys(part.fields)) ||
      !same(p.selected, Object.keys(part.next))
    )
      throw Error('判定と条件・案内の対応を確認してください。')
  }
  if (!same(observed.selected, union(pieces.flatMap((p) => p.selected))))
    throw Error('別件の判定と全体が違います。')
  const guides = mark(
    { id: item.id, expected: item.guides },
    { mode: observed.mode, selected: union(parts.flatMap((p) => p.guides)), suggestions: [] },
  )
  const article = parts.some((p) => p.article)
  const requested = !!(row.expected.length || guides.expected.length)
  const noDirect = !row.selected.length && !guides.selected.length
  const assigned = parts.length === targets.length && targets.every((t, i) => t.id === parts[i].origin)
  const topicsOrdered = assigned && targets.every((t, i) => same(t.expected, pieces[i].selected))
  const guidesOrdered = assigned && targets.every((t, i) => same(t.guides, parts[i].guides)) && !article
  const direct = topicsOrdered && guidesOrdered
  const fields = targets.flatMap((t, i) =>
    Object.entries(t.facts ?? {}).flatMap(([topic, values]) =>
      Object.entries(values).map(([key, wanted]) => {
        const field = parts[i]?.fields[topic]
        const available =
          parts[i]?.origin === t.id && !!field && parts.filter((p) => p.origin === t.id).length === 1
        const actual = available ? (field[key] ?? null) : null
        const state = !available
          ? 'unavailable'
          : actual === wanted
            ? 'correct'
            : actual === null
              ? 'missing'
              : 'wrong'
        return { origin: t.id, topic, key, wanted, actual, state }
      }),
    ),
  )
  const uncovered = parts.flatMap((p, i) =>
    Object.entries(p.fields).flatMap(([topic, f]) =>
      Object.keys(f)
        .filter((key) => p.origin !== targets[i]?.id || !Object.hasOwn(targets[i]?.facts?.[topic] ?? {}, key))
        .map((key) => ({ topic, key, part: i })),
    ),
  )
  const anyRelevant = targets.some(
    (t, i) =>
      parts[i]?.origin === t.id &&
      (t.expected.some((k) => pieces[i].selected.includes(k)) ||
        t.guides.some((k) => parts[i].guides.includes(k))),
  )
  const prompted = parts.some((p) => !!p.ask)
  return {
    row,
    guides,
    article,
    requested,
    noDirect,
    assigned,
    topicsOrdered,
    guidesOrdered,
    direct,
    fields,
    uncovered,
    anyRelevant,
    prompted,
  }
}
export const gradeSixth = (sample: Attempt6) => ({
  sample,
  before: grade6(sample, sample.reference),
  after: grade6(sample, sample.candidate),
})
export type Grade6 = ReturnType<typeof grade6>
export type Graded6 = ReturnType<typeof gradeSixth>
function fieldsStats(fields: Grade6['fields']) {
  return {
    exact: fraction(fields.filter((f) => f.state === 'correct').length, fields.length),
    wrong: fields.filter((f) => f.state === 'wrong').length,
    missing: fields.filter((f) => f.state === 'missing').length,
    unavailable: fields.filter((f) => f.state === 'unavailable').length,
  }
}
export function metrics6(items: Grade6[]) {
  const expected = items.filter((x) => x.requested),
    out = items.filter((x) => !x.requested)
  const summary = summarize(items.map((x) => x.row)),
    advice = summarize(items.map((x) => x.guides))
  const fields = items.flatMap((x) => x.fields)
  const count = (list: Grade6[], predicate: (x: Grade6) => boolean) =>
    fraction(list.filter(predicate).length, list.length)
  return {
    ...summary,
    intervals: {
      inScopeExact: interval(summary.inScopeExact),
      outOfScopeOpened: interval(summary.outOfScopeOpened),
      exactWhenOpened: interval(summary.exactWhenOpened),
    },
    guideInScope: advice.inScopeExact,
    guideOutOfScope: advice.outOfScopeOpened,
    guideSet: count(items, (x) => x.guides.exact),
    guideRecall: advice.topicRecall,
    guidePrecision: advice.topicPrecision,
    requested: expected.length,
    unaddressed: out.length,
    direct: count(expected, (x) => x.direct),
    noUnrequested: count(out, (x) => x.noDirect && !x.article),
    noDirect: count(items, (x) => x.noDirect),
    missedDirect: count(expected, (x) => x.noDirect),
    noRelevant: count(expected, (x) => !x.anyRelevant),
    anyRelevant: count(expected, (x) => x.anyRelevant),
    article: items.filter((x) => x.article).length,
    contextPrompt: items.filter((x) => x.prompted).length,
    suggestionsOnly: items.filter((x) => x.noDirect && x.row.suggestions.length).length,
    assigned: count(items, (x) => x.assigned),
    topicsOrdered: count(items, (x) => x.topicsOrdered),
    guidesOrdered: count(items, (x) => x.guidesOrdered),
    bothOrdered: count(items, (x) => x.direct),
    explicit: fieldsStats(fields.filter((x) => x.wanted !== null)),
    blank: fieldsStats(fields.filter((x) => x.wanted === null)),
    otherInputs: items.reduce((n, x) => n + x.uncovered.length, 0),
    withInputs: count(expected, (x) => x.direct && x.fields.every((f) => f.state === 'correct')),
  }
}
export function compareSixth(rows: Graded6[]) {
  const target = rows.filter((x) => x.after.requested)
  return {
    before: metrics6(rows.map((x) => x.before)),
    after: metrics6(rows.map((x) => x.after)),
    improved: target.filter((x) => !x.before.direct && x.after.direct).length,
    regressed: target.filter((x) => x.before.direct && !x.after.direct).length,
  }
}
export function sixthReport(
  rows: Attempt6[],
  sha256: string,
  advice: { reference: Advice6; candidate: Advice6 },
) {
  if (new Set(rows.map((x) => x.id)).size !== rows.length) throw Error('設問IDに重複があります。')
  const grades = rows.map(gradeSixth)
  for (const side of ['reference', 'candidate'] as const) {
    const needed = new Set(
      rows.flatMap((x) => [
        ...x[side].parts.flatMap((p) => p.guides),
        ...(side === 'candidate' ? x.guides : []),
      ]),
    )
    if (!same([...needed], Object.keys(advice[side]))) throw Error('案内の保存内容に過不足があります。')
  }
  const groups = Object.fromEntries(
    groups6.map((g) => [g, compareSixth(grades.filter((x) => inGroup6(x.sample, g)))]),
  ) as Record<Group6, ReturnType<typeof compareSixth>>
  return { format: 'jp-law-ask-sixth-results/v1', ...pins6, sha256, groups, advice }
}
