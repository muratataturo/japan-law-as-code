import { mark, type Mark, type Observation } from './score.ts'
import type { Attempt } from './report.ts'
import { afterCommit, joinReadings, type Reading, type Route, type Advice } from './regression.ts'
import { grade, secondPins, type SecondAttempt } from './second-report.ts'

// Scores belong to the historical label set. A later, broader catalogue
// must not silently change either the population or what counts as a hit.
export const knownCommit = '34986519cc19747b7f3d34a4e3c0ff2fe6cab3f4'
export const rounds = ['first', 'second'] as const
export type Round = (typeof rounds)[number]
export type Followup = { part: number; prompt: string; choices: string[] }
export type Replay = Reading & { round: Round; followups?: Followup[] }
type Source = Pick<Attempt, 'source' | 'note'>
export type KnownRow = Source & {
  round: Round
  id: string
  section: Attempt['section'] | SecondAttempt['section']
  first: Mark
  prior: Mark
  current: Mark
  priorRoutes: Route[]
  replay: Replay
  parts?: { id: string; expected: string[] }[]
  initialOK: boolean
  priorOK: boolean
  currentOK: boolean
}
function checkReading(row: Replay, round: Round, id: string) {
  if (!row || row.id !== id || row.round !== round) throw Error('再測定の回と行IDが一致しません。')
  const parts = row.observed.parts ?? [row.observed]
  if (
    row.routes.length !== parts.length ||
    row.routes.some((r) => (r.article && r.guides.length) || new Set(r.guides).size !== r.guides.length)
  )
    throw Error('再測定の案内と質問の数や対応が不正です。')
  if (row.observed.parts) {
    const union = [...new Set(parts.flatMap((p) => p.selected))]
    if (!mark({ id, expected: union }, row.observed).exact)
      throw Error('子の選択と合算したテーマが一致しません。')
  }
  const used = new Set<number>()
  for (const { part, prompt, choices } of row.followups ?? []) {
    if (
      !Number.isInteger(part) ||
      !parts[part] ||
      parts[part].selected.length ||
      row.routes[part].article ||
      used.has(part) ||
      !prompt ||
      !Array.isArray(choices)
    )
      throw Error('聞き返しの位置または内容が不正です。')
    used.add(part)
  }
}
function orderOK(parts: KnownRow['parts'], reading: Observation) {
  if (!parts) return true
  const items = reading.parts
  return !!items && items.length === parts.length && parts.every((x, i) => mark(x, items[i]).exact)
}
export function compareKnown(
  first: Attempt[],
  after: Reading[],
  second: SecondAttempt[],
  replay: Replay[],
): KnownRow[] {
  if (
    first.length + second.length !== replay.length ||
    new Set(second.map((x) => x.id)).size !== second.length
  )
    throw Error('再測定の行数または重複を確認してください。')
  const earlier = joinReadings(first, after)
  first.forEach((x, i) => checkReading(replay[i], 'first', x.id))
  const newer = joinReadings(first, replay.slice(0, first.length))
  const a: KnownRow[] = earlier.map(
    ({ sample: s, first: initial, row: prior, parts, reading, partsExact }, i) => {
      const current = newer[i]
      return {
        round: 'first',
        id: s.id,
        section: s.section,
        note: s.note,
        source: s.source,
        first: initial,
        prior,
        current: current.row,
        priorRoutes: reading.routes,
        replay: replay[i],
        parts: parts?.map(({ id, expected }) => ({ id, expected })),
        initialOK: initial.exact && orderOK(parts, initial),
        priorOK: prior.exact && (!parts || partsExact),
        currentOK: current.row.exact && (!parts || current.partsExact),
      }
    },
  )
  const b: KnownRow[] = second.map((sample, i) => {
    const reading = replay[first.length + i]
    checkReading(reading, 'second', sample.id)
    const prior = grade(sample)
    const current = grade({ ...sample, candidate: reading })
    const priorOK = prior.after.exact && prior.afterParts !== false
    return {
      round: 'second',
      id: sample.id,
      section: sample.section,
      note: sample.note,
      source: sample.source,
      first: prior.after,
      prior: prior.after,
      current: current.after,
      priorRoutes: sample.candidate.routes,
      replay: reading,
      parts: sample.parts?.map(({ id, expected }) => ({ id, expected })),
      initialOK: priorOK,
      priorOK,
      currentOK: current.after.exact && current.afterParts !== false,
    }
  })
  return [...a, ...b]
}
export function routesFor(routes: Route[]) {
  return [...new Set(routes.flatMap((r) => r.guides))]
}
export function coverageKind(row: KnownRow) {
  if (row.current.selected.length) return 'opened'
  if (routesFor(row.replay.routes).length) return 'guide'
  if (row.replay.routes.some((x) => x.article)) return 'article'
  if (row.replay.followups?.length) return 'ask'
  if (row.current.suggestions.length) return 'candidate'
  return 'none'
}
export function knownMetrics(rows: KnownRow[]) {
  const count = (where: (r: KnownRow) => boolean) => rows.filter(where).length
  const inside = rows.filter((r) => r.current.expected.length)
  const outside = rows.filter((r) => !r.current.expected.length)
  const stages = (field: 'initialOK' | 'priorOK' | 'currentOK') => ({
    inScope: inside.filter((x) => x[field]).length,
    falseStarts: outside.filter((x) => !x[field]).length,
  })
  const byKind = (kind: ReturnType<typeof coverageKind>) =>
    outside.filter((x) => coverageKind(x) === kind).length
  const beforeMissing = (row: KnownRow) =>
    !row.prior.selected.length && !row.priorRoutes.some((x) => x.guides.length || x.article)
  return {
    total: rows.length,
    inside: inside.length,
    outside: outside.length,
    initial: stages('initialOK'),
    prior: stages('priorOK'),
    current: stages('currentOK'),
    corrected: count((x) => !x.initialOK && x.currentOK),
    regressed: count((x) => x.initialOK && !x.currentOK),
    unresolved: count((x) => !x.initialOK && !x.currentOK),
    coverage: {
      opened: byKind('opened'),
      guide: byKind('guide'),
      article: byKind('article'),
      ask: byKind('ask'),
      candidate: byKind('candidate'),
      none: byKind('none'),
    },
    priorWithoutGuideOrArticle: outside.filter(beforeMissing).length,
    withoutGuideOrArticle: outside.filter(
      (x) => !x.current.selected.length && !x.replay.routes.some((r) => r.article || r.guides.length),
    ).length,
    changedGuides: count((x) => routesFor(x.priorRoutes).join('/') !== routesFor(x.replay.routes).join('/')),
  }
}
export function knownReport(
  rows: KnownRow[],
  hashes: { first: string; after: string; second: string; replay: string },
  advice: Record<string, Advice>,
) {
  const used = new Set(rows.flatMap((r) => routesFor(r.replay.routes)))
  if (Object.keys(advice).length !== used.size || [...used].some((id) => !Object.hasOwn(advice, id)))
    throw Error('使用した案内と根拠の記録が一致しません。')
  return {
    format: 'jp-law-ask-known/v1',
    pins: { first: secondPins.baseline, prior: afterCommit, current: knownCommit },
    hashes,
    scores: Object.fromEntries(
      rounds.map((round) => {
        const group = rows.filter((r) => r.round === round)
        return [
          round,
          {
            original: knownMetrics(group.filter((x) => !x.parts)),
            paired: knownMetrics(group.filter((x) => !!x.parts)),
          },
        ]
      }),
    ),
    advice,
  }
}
