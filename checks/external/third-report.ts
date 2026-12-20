import { fraction, mark, summarize, type Observation } from './score.ts'
import type { Advice, Route } from './regression.ts'
import type { Trial3, Group3 } from './third-labels.ts'
import type { Facts } from '../../src/engine.ts'
import plan from './third-plan.json' with { type: 'json' }
import labels from './third-labels/plan.json' with { type: 'json' }

export const pins3 = {
  protocol: labels.protocol,
  selection: labels.selection,
  labels: '98cbdceaab4649390279e5c9c02d0ca49d1aaf76',
  reference: plan.reference,
  candidate: plan.candidate,
} as const
export const groups3: Group3[] = ['work', 'tax', 'family', 'privacy', 'road', 'two', 'mixed']
export const titles3: Record<Group3, string> = {
  work: '労働相談',
  tax: '地方税',
  family: '家事事件',
  privacy: '個人情報',
  road: '道路の参考群',
  two: '別件で2テーマ',
  mixed: '対象外と合成',
}
export type Advice3 = Record<string, Advice>
export type Reading3 = { observed: Observation; routes: Route[]; fields?: Record<string, Facts> }
export type Attempt3 = Trial3 & { reference: Reading3; candidate: Reading3 }

function validate(read: Reading3) {
  const { routes, observed: o } = read
  const items = o.parts ?? [o]
  if (!items.length || items.length !== routes.length) throw Error('本文と案内の対応が異なります。')
  for (const [i, item] of items.entries()) {
    const { guides, article } = routes[i]
    if ((article && guides.length) || new Set(guides).size !== guides.length)
      throw Error('案内の集計を確認してください。')
    if (item.parts || item.selected.length !== new Set(item.selected).size)
      throw Error('質問の分割が不正です。')
  }
  if (o.parts && !mark({ id: '', expected: [...new Set(items.flatMap((x) => x.selected))] }, o).exact)
    throw Error('合成と各件のテーマが異なります。')
}
export function scoreThird(sample: Trial3, reading: Reading3) {
  validate(reading)
  const { observed, routes, fields } = reading
  const row = mark(sample, observed)
  const pieces = observed.parts
  const paired = sample.tag === 'paired'
  const assigned = paired
    ? !!pieces &&
      pieces.length === sample.parts.length &&
      sample.parts.every((part, i) => mark(part, pieces[i]).exact)
    : undefined
  const success = row.exact && assigned !== false
  const guides = mark(
    { id: sample.id, expected: sample.guides },
    { mode: observed.mode, selected: [...new Set(routes.flatMap((r) => r.guides))], suggestions: [] },
  )
  const article = routes.some((r) => r.article)
  const noDirect = !row.selected.length && !guides.selected.length && !article
  const known = paired ? undefined : sample.facts
  for (const [topic, values] of Object.entries(fields ?? {})) {
    if (
      !known?.[topic] ||
      !row.selected.includes(topic) ||
      !Object.keys(values).length ||
      Object.keys(values).some((k) => !Object.hasOwn(known[topic], k))
    )
      throw Error('事前に指定した入力だけを採点します。')
  }
  const facts = Object.entries(known ?? {}).flatMap(([topic, values]) =>
    Object.entries(values).map(([key, expected]) => {
      const actual = fields?.[topic]?.[key]
      return {
        topic,
        key,
        expected,
        actual,
        state: actual === undefined ? 'missing' : actual === expected ? 'correct' : 'wrong',
      }
    }),
  )
  return { row, success, assigned, article, guides, noDirect, facts }
}
export function gradeThird(x: Attempt3) {
  return { sample: x, before: scoreThird(x, x.reference), after: scoreThird(x, x.candidate) }
}
export type Graded3 = ReturnType<typeof gradeThird>
export const original3 = (x: Graded3) => x.sample.section !== 'road' && x.sample.tag !== 'paired'
function metrics(rows: Graded3[], which: 'before' | 'after') {
  const scored = rows.map((x) => x[which])
  const summary = summarize(scored.map((x) => x.row))
  const guides = summarize(scored.map((x) => x.guides))
  const facts = scored.flatMap((x) => x.facts)
  const pairs = scored.filter((x) => x.assigned !== undefined)
  const multiple = scored.filter((x) => x.assigned === undefined && x.row.expected.length > 1)
  return {
    ...summary,
    naturalMultiple: fraction(multiple.filter((x) => x.success).length, multiple.length),
    pairsOrdered: fraction(pairs.filter((x) => x.success).length, pairs.length),
    missed: scored.filter((x) => x.row.missed.length).length,
    extra: scored.filter((x) => x.row.extra.length).length,
    guidePrecision: guides.topicPrecision,
    guideRecall: guides.topicRecall,
    missingGuide: scored.filter((x) => x.guides.missed.length).length,
    extraGuide: scored.filter((x) => x.guides.extra.length).length,
    article: scored.filter((x) => x.article).length,
    noDirectRoute: scored.filter((x) => x.noDirect).length,
    outsideWithoutRoute: scored.filter((x) => !x.row.expected.length && x.noDirect).length,
    factsExplicit: {
      exact: fraction(facts.filter((x) => x.state === 'correct').length, facts.length),
      missing: facts.filter((x) => x.state === 'missing').length,
      wrong: facts.filter((x) => x.state === 'wrong').length,
    },
  }
}
export function compareThird(rows: Graded3[]) {
  return {
    before: metrics(rows, 'before'),
    after: metrics(rows, 'after'),
    improved: rows.filter((x) => !x.before.success && x.after.success).length,
    regressed: rows.filter((x) => x.before.success && !x.after.success).length,
  }
}
export function thirdReport(
  attempts: Attempt3[],
  sha256: string,
  advice: { reference: Advice3; candidate: Advice3 },
) {
  const rows = attempts.map(gradeThird)
  if (new Set(attempts.map((x) => x.id)).size !== rows.length)
    throw Error('同一の行を重複して採点しています。')
  for (const [set, which] of [
    ['candidate', 'after'],
    ['reference', 'before'],
  ] as const) {
    const ids = new Set(
      rows.flatMap((r) => [...r[which].guides.selected, ...(set === 'candidate' ? r.sample.guides : [])]),
    )
    if (
      [...ids].some((id) => !Object.hasOwn(advice[set], id)) ||
      ids.size !== Object.keys(advice[set]).length
    )
      throw Error('案内の記録が一致しません。')
  }
  return {
    format: 'jp-law-ask-third-report/v1',
    pins: pins3,
    sha256,
    main: compareThird(rows.filter(original3)),
    pairs: compareThird(rows.filter((x) => x.sample.tag === 'paired')),
    groups: Object.fromEntries(
      groups3.map((section) => [section, compareThird(rows.filter((x) => x.sample.section === section))]),
    ),
    advice,
  }
}
