import { mark, summarize, type Observation, type Mark } from './score.ts'
import plan from './labels/plan.json' with { type: 'json' }

export const labelCommit = '578ba194ae2cb9d6cd791586b23cd3b5f280bbf9'
export const original = ['audit', 'focus', 'municipal'] as const
export const sections = [...original, 'two', 'mixed'] as const
export type Original = (typeof original)[number]
export type Section = (typeof sections)[number]
export type Reason = keyof typeof plan.definitions
export type Expected = { id: string; expected: string[]; tag: Reason; note?: string }
export type Attempt = Expected & {
  section: Section
  stratum: string
  baseline: Observation
  candidate: Observation
  source?: { owner: string; url: string }
  overlap?: { template?: true; similar?: true; page?: true }
}
export const groupName: Record<Section, string> = {
  audit: '公的FAQ',
  focus: '関連語で絞った公的FAQ',
  municipal: '子育てFAQ',
  two: '2テーマの合成',
  mixed: '対象外を含む合成',
}
export const marks = (rows: Attempt[], version: 'baseline' | 'candidate'): Mark[] =>
  rows.map((r) => mark(r, r[version]))
export function compare(rows: Attempt[], prior: Set<string>) {
  const available = rows.filter((r) => r.expected.every((id) => prior.has(id)))
  const clean = rows.filter((r) => r.tag !== 'mixed')
  const partial = rows.filter((r) => r.tag === 'mixed')
  const fresh = rows.filter((r) => !r.overlap)
  const both = (list: Attempt[]) => ({
    baseline: summarize(marks(list, 'baseline')),
    candidate: summarize(marks(list, 'candidate')),
  })
  return {
    ...both(rows),
    available: both(available),
    clean: both(clean),
    partial: both(partial),
    noKnownOverlap: both(fresh),
    overlap: {
      template: rows.filter((r) => r.overlap?.template).length,
      similar: rows.filter((r) => r.overlap?.similar).length,
      page: rows.filter((r) => r.overlap?.page).length,
    },
  }
}
export function overall(rows: Attempt[], prior: string[]) {
  return {
    format: 'jp-law-external-report/v1',
    baseline: plan.baseline,
    candidate: plan.candidate,
    labels: labelCommit,
    prior,
    scores: Object.fromEntries(
      sections.map((k) => [
        k,
        compare(
          rows.filter((r) => r.section === k),
          new Set(prior),
        ),
      ]),
    ) as Record<Section, ReturnType<typeof compare>>,
  }
}
