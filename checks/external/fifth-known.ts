import { compareFifth, gradeFifth, groups5, inGroup5, pins5, type Attempt5 } from './fifth-report.ts'
import { checkSources, knownDetails, replayRows, type Proofs3, type Retry3 } from './third-known.ts'
import type { Advice3 } from './third-report.ts'
import type { Group5 } from './fifth-labels.ts'

export const recheck5 = {
  initial: '28f85d1cf7630bce385cbd18ae066d613ce2949a',
  before: pins5.candidate,
  after: '7afea917eba5566e1e77e82a4e89601945b8a64d',
} as const

// No guide was added in this revision. A new match is scored against the
// frozen label even if the new explanation happens to be useful.
export function review5(initial: Attempt5[], readings: Retry3[]) {
  return replayRows(initial, readings).map((item, i) => {
    const r = gradeFifth(item)
    return {
      ...r,
      followups: readings[i].followups ?? [],
      added: [] as string[],
      recovered: !r.before.topics && r.after.topics && !!item.expected.length,
      stopped: !r.before.topics && r.after.topics && !item.expected.length,
    }
  })
}
export type Known5 = ReturnType<typeof review5>[number]
export const remaining5 = {
  choice: '選択肢で聞き返し',
  prompt: '追加情報を依頼',
  suggestion: '候補だけを表示',
  none: '個別の案内なし',
} as const
// Each case without a direct response occupies exactly one bucket. Displaying
// a generic search box or a list of all topics is not individual assistance.
export function unresolved5(r: Known5): keyof typeof remaining5 | undefined {
  if (!r.after.noDirect) return
  if (r.followups.some((x) => x.choices.length)) return 'choice'
  if (r.followups.length) return 'prompt'
  if (r.after.row.suggestions.length) return 'suggestion'
  return 'none'
}
function groupReport(rows: Known5[]) {
  const strict = compareFifth(rows)
  const extra = knownDetails(rows)
  const remaining = { choice: 0, prompt: 0, suggestion: 0, none: 0 }
  for (const r of rows) {
    const k = unresolved5(r)
    if (k) remaining[k]++
  }
  return {
    ...strict,
    extra: {
      ...extra,
      remaining,
      directRecovered: rows.filter((x) => x.after.requested && !x.before.direct && x.after.direct).length,
      directRegressed: rows.filter((x) => x.after.requested && x.before.direct && !x.after.direct).length,
      noDirectUnchanged: rows.filter((x) => x.before.noDirect && x.after.noDirect).length,
    },
  }
}
export function knownReport5(
  initial: Attempt5[],
  readings: Retry3[],
  hashes: { initial: string; recheck: string },
  introduced: string[],
  advice: Advice3,
  sources: Proofs3,
) {
  if (initial.length !== 74 || ![hashes.initial, hashes.recheck].every((x) => /^[0-9a-f]{64}$/.test(x)))
    throw Error('設問数または指紋が異なります。')
  if (introduced.length) throw Error('この再検査で案内の追加はありません。')
  const rows = review5(initial, readings)
  checkSources(rows, advice, sources)
  const groups = Object.fromEntries(
    groups5.map((g) => [g, groupReport(rows.filter((x) => inGroup5(x.sample, g)))]),
  ) as Record<Group5, ReturnType<typeof groupReport>>
  return { format: 'jp-law-ask-fifth-known/v1', pins: recheck5, hashes, groups, advice, sources }
}
