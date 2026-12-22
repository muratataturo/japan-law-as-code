import { compareFourth, gradeFourth, groups4, inGroup4, pins4, type Attempt4 } from './fourth-report.ts'
import { checkSources, knownDetails, replayRows, type Proofs3, type Retry3 } from './third-known.ts'
import type { Advice3 } from './third-report.ts'
import type { Group4 } from './fourth-labels.ts'
import { fraction } from './score.ts'

export const recheck4 = {
  initial: 'f7fa9776201a704ab573ff95bf3b738218b1ffc4',
  before: pins4.candidate,
  after: 'e245a5de004a405553bf4b8ab24c34d4aa7b4f12',
} as const

export function review4(initial: Attempt4[], readings: Retry3[], introduced: string[]) {
  const fresh = new Set(introduced)
  if (fresh.size !== introduced.length || introduced.some((x) => !x.trim()))
    throw Error('追加案内の一覧が不正です。')
  return replayRows(initial, readings).map((item, i) => {
    const r = gradeFourth(item)
    if ([...item.guides, ...r.before.guides.selected].some((id) => fresh.has(id)))
      throw Error('初見から存在した案内が追加分に含まれています。')
    // The selection and scoring labels stay frozen, including after a new
    // guide answers a previously unsupported question. Separate attribution
    // from scoring, also for both parts of an ordered pair.
    return {
      ...r,
      followups: readings[i].followups ?? [],
      added: r.after.guides.extra.filter((x) => fresh.has(x)),
      recovered: !r.before.topics && r.after.topics && !!item.expected.length,
      stopped: !r.before.topics && r.after.topics && !item.expected.length,
    }
  })
}
export type Known4 = ReturnType<typeof review4>[number]
function groupReport(rows: Known4[]) {
  const strict = compareFourth(rows)
  const extra = knownDetails(rows)
  const marks = rows.flatMap((r) =>
    r.after.guides.selected.filter((x) => !r.added.includes(x)).map((x) => r.sample.guides.includes(x)),
  )
  const noDirect = rows.filter((x) => x.after.noDirect)
  const choices = noDirect.filter((x) => x.followups.some((f) => f.choices.length))
  const prompts = noDirect.filter((x) => x.followups.length && !x.followups.some((f) => f.choices.length))
  const suggestions = noDirect.filter((x) => !x.followups.length && x.after.row.suggestions.length)
  return {
    ...strict,
    extra: {
      ...extra,
      // Diagnostic only. Never substitute for strict guide precision.
      originalPrecision: fraction(marks.filter(Boolean).length, marks.length),
      originalExtras: [
        ...new Set(rows.flatMap((x) => x.after.guides.extra.filter((k) => !x.added.includes(k)))),
      ].sort(),
      choices: choices.length,
      prompts: prompts.length,
      suggestions: suggestions.length,
      noDirectUnchanged: noDirect.filter((x) => x.before.noDirect).length,
    },
  }
}
export function knownReport4(
  initial: Attempt4[],
  readings: Retry3[],
  hashes: { initial: string; recheck: string },
  introduced: string[],
  advice: Advice3,
  sources: Proofs3,
) {
  if (initial.length !== 150 || Object.values(hashes).some((x) => !/^[0-9a-f]{64}$/.test(x)))
    throw Error('設問数または指紋が異なります。')
  const rows = review4(initial, readings, introduced)
  checkSources(rows, advice, sources)
  const groups = Object.fromEntries(
    groups4.map((g) => [g, groupReport(rows.filter((x) => inGroup4(x.sample, g)))]),
  ) as Record<Group4, ReturnType<typeof groupReport>>
  return { format: 'jp-law-ask-fourth-known/v1', pins: recheck4, hashes, groups, introduced, advice, sources }
}
