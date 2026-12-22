import { gradeSeventh, type Attempt7, type Graded7 } from '../../checks/external/seventh-report.ts'
import type { Group7, Original7 } from '../../checks/external/seventh-labels.ts'
import type { Grade6, Advice6 } from '../../checks/external/sixth-report.ts'
import type { Field } from '../../src/engine.ts'
import rows from '../../checks/external/seventh-observed.jsonl?raw'
import report from '../../checks/external/seventh-report.json' with { type: 'json' }
import catalog from '../../checks/external/seventh-catalog.json' with { type: 'json' }
import { normal } from '../ui.tsx'

export const root7 = '#results/unknown/seventh'
export type Set7 = Group7 | 'all'
export type Side7 = 'candidate' | 'reference'
export type Measure7 = typeof report.originals | (typeof report.groups)[Group7]
export const all7 = rows
  .trimEnd()
  .split('\n')
  .map((s) => gradeSeventh(JSON.parse(s) as Attempt7))
export const originals7 = new Map<string, Original7>(
  all7.flatMap(({ sample: s }) => (s.tag === 'paired' ? [] : [[s.id, s]])),
)
type Dictionary = {
  version: string
  rules: Record<
    string,
    {
      name: string
      scope: string
      fields: Record<string, Field>
      primary: string
      source: { url: string; sha256: string; label: string; revision: string }
    }
  >
  laws: Record<string, { title: string; revision: string; volume: string; sha256: string }>
}
export const dictionaries7 = catalog as Record<Side7, Dictionary>
export const advice7: Record<Side7, Advice6> = report.advice
export const topics7 = (ids: string[], side: Side7 = 'candidate') =>
  ids.map((id) => dictionaries7[side].rules[id]?.name ?? id).join('、') || 'なし'
export const guidance7 = (ids: string[], side: Side7 = 'candidate') =>
  ids.map((id) => advice7[side][id]?.title ?? id).join(' ／ ') || 'なし'
export const targets7 = (x: Attempt7) => (x.tag === 'paired' ? x.parts : [x])
export const relevant7 = (g: Grade6) => !g.noDirect || g.article
export const inputIssue7 = (g: Grade6) => g.fields.some((f) => f.state !== 'correct')
export const shift7 = (r: Graded7) =>
  r.after.requested
    ? Number(r.after.direct) - Number(r.before.direct)
    : Number(relevant7(r.before)) - Number(relevant7(r.after))
export function status7(a: Grade6) {
  if (!a.requested) return relevant7(a) ? ['対象外に応答', 'miss'] : ['対象外', 'out']
  if (a.direct) return inputIssue7(a) ? ['入力に不足', 'some'] : ['一致', 'hit']
  if (a.anyRelevant) return ['一部一致', 'some']
  return [a.noDirect ? '必要な応答なし' : '取り違え', 'miss']
}
export const test7 = {
  all: ['すべて', () => true],
  hit: ['一致', (r) => r.after.requested && r.after.direct],
  some: ['一部一致', (r) => r.after.anyRelevant && !r.after.direct],
  miss: ['必要な応答なし', (r) => r.after.requested && !r.after.anyRelevant],
  falseStart: ['判定を誤開始', (r) => !r.after.row.expected.length && !!r.after.row.selected.length],
  spill: ['対象外に応答', (r) => !r.after.requested && relevant7(r.after)],
  outside: ['対応範囲外', (r) => !r.after.requested],
  gap: ['未対応の論点あり', (r) => targets7(r.sample).some((p) => p.gap)],
  issue: ['入力に不一致あり', (r) => inputIssue7(r.after)],
  blank: ['空欄指定あり', (r) => r.after.fields.some((f) => f.wanted === null)],
  filled: ['明示された値あり', (r) => r.after.fields.some((f) => f.wanted !== null)],
  prompted: [
    '聞き返しあり',
    (r) =>
      r.after.prompted ||
      r.sample.candidate.parts.some((p) =>
        Object.entries(p.next).some(([id, key]) => !!dictionaries7.candidate.rules[id]?.fields[key]),
      ),
  ],
  improved: ['改善', (r) => shift7(r) > 0],
  regressed: ['悪化', (r) => shift7(r) < 0],
} satisfies Record<string, [string, (r: Graded7) => boolean]>
export type Filter7 = keyof typeof test7
export const filterIds7 = Object.keys(test7) as Filter7[]
export const search7 = new Map(
  all7.map(({ sample: x, after: a, before: b }) => {
    const values = (g: Grade6, side: Side7) => [
      ...g.row.selected,
      ...g.row.suggestions,
      ...g.guides.selected,
      topics7([...g.row.selected, ...g.row.suggestions], side),
      guidance7(g.guides.selected, side),
      ...g.fields.map((f) => dictionaries7.candidate.rules[f.topic]?.fields[f.key]?.label),
    ]
    const parts = targets7(x)
    const keyword = normal(
      [
        x.id,
        x.title,
        ...x.guides,
        ...x.expected,
        guidance7(x.guides),
        topics7(x.expected),
        ...values(a, 'candidate'),
        ...values(b, 'reference'),
        ...parts.flatMap((p) => [p.id, p.note, p.gap ?? '', p.area, originals7.get(p.id)?.source.owner]),
      ].join(' '),
    )
    return [x.id, keyword] as const
  }),
)
export const inSet7 = (r: Graded7, g: Set7) =>
  g === 'all' ? r.sample.tag !== 'paired' : r.sample.group === g
export function download7(item: Graded7) {
  const { sample: x, before, after } = item
  const reference = (side: Side7) => {
    const dict = dictionaries7[side]
    const graded = side === 'candidate' ? after : before
    const guideIds = [...new Set([...graded.guides.selected, ...(side === 'candidate' ? x.guides : [])])]
    const ruleIds = [
      ...new Set([
        ...graded.row.selected,
        ...graded.row.suggestions,
        ...(side === 'candidate' ? x.expected : []),
      ]),
    ]
    const keys = new Set([
      ...guideIds.flatMap((k) => advice7[side][k].refs),
      ...ruleIds.map((k) => dict.rules[k].primary),
    ])
    return {
      version: dict.version,
      guides: Object.fromEntries(guideIds.map((id) => [id, advice7[side][id]])),
      rules: Object.fromEntries(ruleIds.map((id) => [id, dict.rules[id]])),
      laws: Object.fromEntries([...keys].map((k) => [k, dict.laws[k]])),
    }
  }
  return {
    format: 'jp-law-ask-seventh-item/v1',
    protocol: report.protocol,
    selection: report.selection,
    labels: report.labels,
    fileSha256: report.sha256,
    sample: x,
    grade: { before, after },
    sources: targets7(x).map((p) => ({ id: p.id, ...originals7.get(p.id)!.source })),
    candidate: reference('candidate'),
    reference: reference('reference'),
  }
}
