import { mark, summarize, type Observation } from './score.ts'
import { sections, type Attempt } from './report.ts'

// This is a replay after examining the first errors. It must never overwrite
// the original results, labels or the subset withheld from development.
export const afterCommit = 'a58e3c19cb53ddd542c77d6307eed693cb38bbcd'
export type Route = { article: boolean; guides: string[] }
export type Reading = { id: string; observed: Observation; routes: Route[] }
export type Change = 'recovered' | 'stopped' | 'regressed' | 'stable' | 'unresolved'
export const changeNames: Record<Change, string> = {
  recovered: '選択を修正',
  stopped: '誤開始を解消',
  regressed: '新たに不一致',
  stable: '両方で一致',
  unresolved: '不一致が継続',
}
export function assess(sample: Attempt, reading: Reading, byId: Map<string, Attempt>) {
  if (sample.id !== reading.id) throw Error('初回と再測定のIDが一致しません。')
  const first = mark(sample, sample.candidate)
  const row = mark(sample, reading.observed)
  if (reading.routes.length !== (row.parts?.length ?? 1)) throw Error('別件の案内数が対応しません。')
  // A union of the selected topics can be correct even when they were assigned
  // to the wrong person. The synthetic questions have two known originals.
  const paired = sample.section === 'two' || sample.section === 'mixed'
  const parts = paired
    ? sample.id
        .split('-')
        .slice(1)
        .map((id, i) => {
          const child = byId.get(id)
          if (!child || child.section === 'two' || child.section === 'mixed')
            throw Error('合成元が確認できません。')
          const selected = row.parts?.[i]
          return { id, expected: child.expected, exact: !!selected && mark(child, selected).exact }
        })
    : undefined
  if (parts && parts.length !== 2) throw Error('原問の数が違います。')
  const partsExact = !!parts && row.parts?.length === 2 && parts.every((p) => p.exact)
  const change: Change = first.exact
    ? row.exact
      ? 'stable'
      : 'regressed'
    : !row.exact
      ? 'unresolved'
      : row.expected.length
        ? 'recovered'
        : 'stopped'
  const article = reading.routes.some((r) => r.article)
  const guides = [...new Set(reading.routes.flatMap((r) => r.guides))]
  const empty = !article && !guides.length && !row.selected.length
  return { sample, reading, first, row, parts, partsExact, change, guides, article, empty }
}
export type Review = ReturnType<typeof assess>
export function joinReadings(samples: Attempt[], readings: Reading[]) {
  const byId = new Map(samples.map((x) => [x.id, x]))
  if (byId.size !== samples.length || samples.length !== readings.length)
    throw Error('初回と再測定の件数または重複を確認してください。')
  return samples.map((x, i) => assess(x, readings[i], byId))
}
export function statsFor(rows: Review[]) {
  const outside = rows.filter((x) => !x.row.expected.length)
  const noStart = outside.filter((x) => !x.row.selected.length)
  const paired = rows.filter((x) => x.parts)
  const count = (kind: Change) => rows.filter((x) => x.change === kind).length
  return {
    after: summarize(rows.map((x) => x.row)),
    recovered: count('recovered'),
    stopped: count('stopped'),
    regressed: count('regressed'),
    unresolved: count('unresolved'),
    parts: { n: paired.filter((x) => x.partsExact).length, total: paired.length },
    guided: rows.filter((x) => x.guides.length).length,
    lookup: rows.filter((x) => x.article).length,
    // The following buckets are mutually exclusive. If multiple types appear
    // in a batch, count the presence of a guide first, then an article lookup.
    outside: {
      total: outside.length,
      opened: outside.length - noStart.length,
      guide: noStart.filter((x) => x.guides.length).length,
      article: noStart.filter((x) => !x.guides.length && x.article).length,
      neither: noStart.filter((x) => x.empty).length,
      suggestionsOnly: noStart.filter((x) => x.empty && x.row.suggestions.length).length,
    },
  }
}
export type Advice = {
  title: string
  answer: string
  limit: string
  refs: string[]
  sources: { url: string; title: string; locator?: string }[]
}
export function regressionReport(
  rows: Review[],
  initialSha256: string,
  sha256: string,
  advice: Record<string, Advice>,
) {
  return {
    format: 'jp-law-ask-regression/v1',
    after: afterCommit,
    initialSha256,
    sha256,
    advice,
    scores: Object.fromEntries(
      sections.map((k) => [k, statsFor(rows.filter((x) => x.sample.section === k))]),
    ),
  }
}
