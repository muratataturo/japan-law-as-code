import type { Trial7, Group7 } from './seventh-labels.ts'
import { mark, fraction } from './score.ts'
import { metrics6, type Reading6, type Grade6, type Advice6 } from './sixth-report.ts'
import plan from './seventh-plan.json' with { type: 'json' }
import labels from './seventh-labels/plan.json' with { type: 'json' }

export const pins7 = {
  protocol: labels.protocol,
  selection: labels.selection,
  labels: 'c1e80dbc05f8cc48f824aff72767d5705e7d382c',
  candidate: plan.candidate,
  reference: plan.reference,
} as const
export type Attempt7 = Trial7 & { candidate: Reading6; reference: Reading6 }
export const titles7: Record<Group7, string> = {
  work: '労働',
  life: '暮らし',
  road: '道路・交通',
  two: '別件で2判定',
  mixed: '片方だけ判定',
}
export const groupKeys7 = Object.keys(titles7) as Group7[]

// The published sixth-round code is pinned byte-for-byte. Retain the same
// field semantics and exact set comparison across the new question domains.
const union = (list: string[]) => [...new Set(list)]
const same = (a: string[], b: string[]) =>
  new Set(a).size === a.length &&
  a.length === b.length &&
  a.every((x) => b.includes(x)) &&
  new Set(b).size === b.length
export function grade7(item: Trial7, reading: Reading6): Grade6 {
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
      Object.keys(part.next).some((id) => !part.next[id]) ||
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

export const gradeSeventh = (sample: Attempt7) => ({
  sample,
  before: grade7(sample, sample.reference),
  after: grade7(sample, sample.candidate),
})
export type Graded7 = ReturnType<typeof gradeSeventh>

export function metrics7(items: Grade6[]) {
  const primary = metrics6(items)
  const want = items.filter((x) => x.requested),
    outside = items.filter((x) => !x.requested)
  const count = (rows: Grade6[], check: (g: Grade6) => boolean) =>
    fraction(rows.filter(check).length, rows.length)
  return {
    ...primary,
    irrelevant: count(outside, (x) => !x.noDirect || x.article),
    clarification: count(outside, (x) => x.noDirect && !x.article && x.prompted),
    over: count(want, (x) => !!(x.row.extra.length || x.guides.extra.length || x.article)),
    missed: count(want, (x) => !!(x.row.missed.length || x.guides.missed.length)),
    partly: count(want, (x) => !x.direct && x.anyRelevant),
    falseFill: items.flatMap((x) => x.fields).filter((f) => f.wanted === null && f.state === 'wrong').length,
  }
}
export function compareSeventh(rows: Graded7[]) {
  const want = rows.filter((r) => r.after.requested)
  const outside = rows.filter((r) => !r.after.requested)
  const clear = (g: Grade6) => g.noDirect && !g.article
  return {
    before: metrics7(rows.map((r) => r.before)),
    after: metrics7(rows.map((r) => r.after)),
    improved: want.filter((r) => !r.before.direct && r.after.direct).length,
    regressed: want.filter((r) => r.before.direct && !r.after.direct).length,
    stopped: outside.filter((r) => !clear(r.before) && clear(r.after)).length,
    newlyWrong: outside.filter((r) => clear(r.before) && !clear(r.after)).length,
  }
}
export function seventhReport(
  rows: Attempt7[],
  sha256: string,
  advice: { reference: Advice6; candidate: Advice6 },
) {
  if (new Set(rows.map((x) => x.id)).size !== rows.length) throw Error('設問IDに重複があります。')
  const grades = rows.map(gradeSeventh)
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
    groupKeys7.map((g) => [g, compareSeventh(grades.filter((x) => x.sample.group === g))]),
  ) as Record<Group7, ReturnType<typeof compareSeventh>>
  return {
    format: 'jp-law-ask-seventh-results/v1',
    ...pins7,
    sha256,
    groups,
    originals: compareSeventh(grades.filter((x) => x.sample.tag !== 'paired')),
    advice,
  }
}
