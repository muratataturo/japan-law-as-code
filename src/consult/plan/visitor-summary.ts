import type { Decision, Facts } from '../../engine.ts'
import { displayDate } from '../../rules/dates.ts'

type Topic = { id: string; decision?: Decision }
type Entry = { id: string; facts?: Facts }
export const visitorLabels = {
  visitdocs: '証書・様式',
  visitperiod: '運転期間',
  visituse: '用途・携帯',
} as const
const order = Object.keys(visitorLabels) as (keyof typeof visitorLabels)[]
type State = 'open' | 'mismatch' | 'excluded' | 'review' | 'partial' | 'checked'
const summaries: Record<State, string> = {
  open: '未確認の条件があります',
  mismatch: '確認した証書の種類が一致しません',
  excluded: '満たしていない条件があります',
  review: '窓口での確認が必要です',
  partial: '未選択の条件があります',
  checked: '3つの項目を確認しました',
}
const advice: Record<State, string> = {
  open: '残りの項目を確認してください。期間だけでは運転できるか判断できません。',
  mismatch: '証書と運転期間で選んだ種類が異なります。同じ証書を使う場合は、入力を見直してください。',
  excluded: '期間が残っていても、満たしていない条件があるまま運転はできません。',
  review:
    'この結果で運転できるとは判断できません。運転前に原本と出入国記録などを運転免許窓口に提示してください。',
  partial: '選んだ項目に限った確認です。ほかの条件も確認してください。',
  checked:
    '運転の許可を示すものではありません。原本の有効性や年齢など、残りの条件も運転前に確認してください。',
}

// Only confirmed evidence is compared. The earlier limit is never a
// licence to drive, especially when the two steps use different papers.
export function visitorSummary(topics: readonly Topic[], entries: readonly Entry[]) {
  const selected = order.filter((id) => topics.some((t) => t.id === id))
  if (selected.length < 2) return
  const find = (id: (typeof order)[number]) => topics.find((t) => t.id === id)?.decision
  const checks = order.map((id) => {
    const d = find(id)
    if (d && (d.rule !== id || !['met', 'unmet', 'calculated', 'review'].includes(d.status)))
      throw Error('確認済みの証書・期間・携帯の結果が必要です。')
    return { id, status: d?.status ?? (selected.includes(id) ? ('pending' as const) : ('absent' as const)) }
  })
  const docs = find('visitdocs'),
    period = find('visitperiod')
  const paper = period && entries.find((e) => e.id === 'visitperiod')?.facts?.termPaper
  const mismatch =
    docs?.status === 'met' &&
    (paper === 'idp' || paper === 'annex9' || paper === 'local') &&
    docs.values.termPaper !== paper
  const excluded = checks.some((c) => c.status === 'unmet')
  const state: State = excluded
    ? 'excluded'
    : mismatch
      ? 'mismatch'
      : checks.some((c) => c.status === 'review')
        ? 'review'
        : checks.some((c) => c.status === 'pending')
          ? 'open'
          : checks.some((c) => c.status === 'absent')
            ? 'partial'
            : 'checked'
  const through = period?.values.through
  const limit =
    state === 'checked' && typeof through === 'string' ? displayDate(through) + 'が期間の上限です。' : ''
  const note = limit + advice[state] + (excluded && mismatch ? ' ' + advice.mismatch : '')
  return { state, checks, headline: summaries[state], note }
}
export type VisitorSummary = NonNullable<ReturnType<typeof visitorSummary>>
