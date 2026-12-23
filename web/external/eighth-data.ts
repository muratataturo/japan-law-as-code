import { createContext, useContext } from 'react'
import type { report8 as computeReport } from '../../checks/external/eighth-report.ts'
import { buckets8, grade8, type Attempt8, type Grade8 } from '../../checks/external/eighth-grade.ts'
import type { Advice6 } from '../../checks/external/sixth-report.ts'
import type { Trial8 } from '../../checks/external/eighth-labels.ts'
import type { Field } from '../../src/engine.ts'
import { normal, base } from '../ui.tsx'

export type Side = 'candidate' | 'reference'
export type Stats = ReturnType<typeof computeReport>['groups'][string]
export type Catalog = {
  version: string
  rules: Record<
    string,
    {
      name: string
      scope: string
      primary: string
      fields: Record<string, Field>
      source: { url: string; label: string; revision: string; sha256: string }
    }
  >
  laws: Record<string, { title: string; volume: string; sha256: string; revision: string }>
}

export const targets = (t: Trial8) => (t.tag === 'paired' ? t.parts : [t])
export const kinds = {
  single: '全分野',
  work: '労働',
  life: '暮らし',
  road: '道路・交通',
  pairs: '複合',
}
export const groupKeys = Object.keys(kinds) as (keyof typeof kinds)[]
export const principal = {
  exact: '一致',
  part: '一部一致',
  miss: '見落とし',
  extra: '対象外に応答',
  pass: '対象外で保留',
}
export function verdict(g: Grade8[Side]): keyof typeof principal {
  if (!g.requested) return g.noDirect && !g.article ? 'pass' : 'extra'
  if (g.direct) return 'exact'
  return g.anyRelevant ? 'part' : 'miss'
}
export const filters = {
  all: 'すべて',
  ...principal,
  start: '対象外で判定を開始',
  unwanted: '判定が不要なのに開始',
  asked: '曖昧な相談',
  filled: '明示値のある相談',
  blank: '空欄を保つ相談',
  joint: '入力まで一致',
  separated: '元の順序で分割',
  mismatch: '一致で入力に差',
  changed: '評価が変化',
  worse: '評価が悪化',
  unchecked: '採点外の入力',
  unmet: '未対応の論点あり',
}
export type Filter = keyof typeof filters
export const test8 = ({ row: r, candidate: g, reference: b }: Grade8, k: Filter) => {
  switch (k) {
    case 'all':
      return true
    case 'start':
      return !g.requested && !!g.row.selected.length
    case 'unwanted':
      return !r.expected.length && !!g.row.selected.length
    case 'asked':
      return r.tag === 'vague'
    case 'filled':
      return g.fields.some((x) => x.wanted !== null)
    case 'blank':
      return g.fields.some((x) => x.wanted === null)
    case 'joint':
      return g.requested && g.direct && g.fields.every((f) => f.state === 'correct')
    case 'separated':
      return g.assigned && r.tag === 'paired'
    case 'mismatch':
      return g.requested && g.direct && g.fields.some((f) => f.state !== 'correct')
    case 'changed':
      return verdict(g) !== verdict(b)
    case 'worse':
      return g.requested ? b.direct && !g.direct : verdict(b) === 'pass' && verdict(g) === 'extra'
    case 'unchecked':
      return !!g.uncovered.length
    case 'unmet':
      return targets(r).some((p) => !!p.gap)
    default:
      return verdict(g) === k
  }
}

export function dataset8(
  split: 'audit' | 'confirm',
  observations: string,
  report: {
    sha256: string
    pins: ReturnType<typeof computeReport>['pins']
    advice: Record<Side, Advice6>
    groups: Record<string, Stats>
  },
  catalog: Record<Side, Catalog>,
) {
  const confirm = split === 'confirm'
  const root8 = '#results/unknown/eighth' + (confirm ? '-confirm' : '')
  const all8 = observations
    .trimEnd()
    .split('\n')
    .map((line) => grade8(JSON.parse(line) as Attempt8))
  const sources8 = new Map(
    all8.flatMap(({ row: r }) => (r.tag === 'paired' ? [] : [[r.id, r.source] as const])),
  )
  const items8 = buckets8(all8)
  if (confirm) delete items8.roadsWithoutAkita

  const details = catalog
  const advice: Record<Side, Advice6> = report.advice
  const report8 = report
  const versions = (side: Side) => base + '/tree/' + report.pins[side]
  const summary: Record<string, Stats> = report.groups

  const labelRule = (k: string, s: Side = 'candidate') => details[s].rules[k]?.name ?? k
  const labelGuide = (k: string, s: Side = 'candidate') => advice[s][k]?.title ?? k

  function groupFor(scope: string): keyof typeof kinds {
    if (scope === 'two' || scope === 'mixed') return 'pairs'
    if (scope === 'roadsWithoutAkita') return 'road'
    if (Object.hasOwn(kinds, scope)) return scope as keyof typeof kinds
    const item = items8[scope]?.[0]
    if (!item || item.row.tag === 'paired') return 'single'
    return item.row.group
  }
  function labelGroup(key: string) {
    if (Object.hasOwn(kinds, key)) return kinds[key as keyof typeof kinds]
    if (key === 'two') return '2件とも判定'
    if (key === 'mixed') return '片方だけ判定'
    if (key === 'roadsWithoutAkita') return '秋田県警察を除く道路・交通'
    const r = items8[key]?.[0]?.row
    return r && r.tag !== 'paired' ? r.source.owner : key
  }

  const keywords = new Map(
    all8.map(({ row: r, candidate: g, reference: b }) => {
      const content = (side: Side, x: Grade8[Side]) => [
        ...x.row.selected,
        ...x.guides.selected,
        ...x.row.suggestions,
        ...x.row.selected.map((k) => labelRule(k, side)),
        ...x.guides.selected.map((k) => labelGuide(k, side)),
        ...x.fields.map((f) => details.candidate.rules[f.topic].fields[f.key]?.label),
        ...r[side].parts.flatMap((p) => [p.ask, ...Object.values(p.next)]),
      ]
      const text = [
        r.id,
        r.title,
        principal[verdict(g)],
        ...r.expected,
        ...r.guides,
        ...r.expected.map((k) => labelRule(k)),
        ...r.guides.map((k) => labelGuide(k)),
        ...targets(r).flatMap((t) => [t.id, t.area, t.note, t.gap, sources8.get(t.id)?.owner]),
        ...content('candidate', g),
        ...content('reference', b),
      ].join(' ')
      return [r.id, normal(text)] as const
    }),
  )
  function search8(rows: Grade8[], query: string) {
    const words = query.trim().split(/\s+/).map(normal).filter(Boolean)
    return !words.length ? rows : rows.filter((x) => words.every((q) => keywords.get(x.row.id)!.includes(q)))
  }
  function entry8(item: Grade8) {
    const { row } = item
    const reduce = (side: Side) => {
      const r = side === 'candidate' ? [...row.expected, ...item[side].row.selected] : item[side].row.selected
      const g =
        side === 'candidate' ? [...row.guides, ...item[side].guides.selected] : item[side].guides.selected
      const refs = new Set([
        ...r.map((k) => details[side].rules[k].primary),
        ...g.flatMap((k) => advice[side][k].refs),
      ])
      return {
        rules: Object.fromEntries(r.map((k) => [k, details[side].rules[k]])),
        guides: Object.fromEntries(g.map((k) => [k, advice[side][k]])),
        laws: Object.fromEntries([...refs].map((k) => [k, details[side].laws[k]])),
      }
    }
    return {
      format: 'jp-law-eighth-record/v1',
      split,
      pins: report.pins,
      observationsSha256: report.sha256,
      origins: targets(row).map((t) => ({ id: t.id, ...sources8.get(t.id) })),
      ...item,
      evidence: { reference: reduce('reference'), candidate: reduce('candidate') },
    }
  }
  return {
    root8,
    confirm,
    split,
    sources8,
    items8,
    details,
    advice,
    report8,
    versions,
    summary,
    labelRule,
    labelGuide,
    groupFor,
    labelGroup,
    search8,
    entry8,
  }
}
export const EighthContext = createContext<ReturnType<typeof dataset8> | null>(null)
export function useEighth() {
  const data = useContext(EighthContext)
  if (!data) throw Error('検査記録がありません。')
  return data
}
