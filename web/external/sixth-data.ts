import { gradeSixth, type Attempt6, type Graded6, type Advice6 } from '../../checks/external/sixth-report.ts'
import type { Group6 } from '../../checks/external/sixth-labels.ts'
import observed from '../../checks/external/sixth-observed.jsonl?raw'
import report from '../../checks/external/sixth-report.json' with { type: 'json' }
import { names } from './entries.tsx'
import { normal } from '../ui.tsx'

export const root6 = '#results/unknown/sixth'
export const items6 = observed
  .trimEnd()
  .split('\n')
  .map((s) => gradeSixth(JSON.parse(s) as Attempt6))
export const byId6 = new Map(items6.map((r) => [r.sample.id, r]))
export const advice6: Advice6 = report.advice.candidate
export const studies6: Group6[] = ['consult', 'road', 'two', 'mixed']
export const guidance = (ids: string[]) => ids.map((id) => advice6[id]?.title ?? id).join(' ／ ') || 'なし'
export function why6({ after }: Graded6) {
  if (!after.requested) return after.noDirect && !after.article ? '判定・案内の対象外' : '不要な応答'
  if (!after.anyRelevant) return after.noDirect ? '応答なし' : '取り違え'
  if (!after.direct) return '過不足あり'
  if (after.fields.some((f) => f.state !== 'correct')) return '入力不足'
  return '一致'
}
export type Filter6 = keyof typeof filters6
export const filters6 = {
  all: ['すべて', () => true],
  exact: ['判定・案内が一致', (r) => r.after.requested && r.after.direct],
  some: ['一部一致', (r) => r.after.anyRelevant && !r.after.direct],
  none: ['必要な応答なし', (r) => r.after.requested && !r.after.anyRelevant],
  falseStart: ['判定を誤開始', (r) => !r.after.row.expected.length && !!r.after.row.selected.length],
  inputs: ['入力の不一致', (r) => r.after.fields.some((f) => f.state !== 'correct')],
  better: ['改善した質問', (r) => r.after.requested && !r.before.direct && r.after.direct],
  gap: ['未対応の論点', (r) => r.sample.tag !== 'paired' && !!r.sample.gap],
  out: ['判定・案内の対象外', (r) => !r.after.requested],
} satisfies Record<string, [string, (r: Graded6) => boolean]>

export function keywords(r: Graded6) {
  const { sample: x, after: a } = r
  const parts = x.tag === 'paired' ? x.parts : [x]
  return normal(
    [
      x.title,
      x.id,
      why6(r),
      ...parts.flatMap((p) => [p.note, p.gap ?? '']),
      ...[x.guides, a.guides.selected].flatMap((s) => [...s, guidance(s)]),
      ...[x.expected, a.row.selected, a.row.suggestions].flatMap((s) => [...s, names(s)]),
    ].join(' '),
  )
}
