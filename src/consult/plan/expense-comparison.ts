import type { Decision } from '../../engine.ts'
import { yen } from '../../rules/tax.ts'

type Topic = { id: string; decision?: Decision }
type Value = { state: 'calculated'; amount: number } | { state: 'pending' | 'review' | 'unmet' }
function checked(t: Topic): Value {
  const d = t.decision
  if (!d) return { state: 'pending' }
  if (d.rule !== t.id) throw Error('控除額と参照元のテーマが一致しません。')
  if (d.status === 'unmet' || d.status === 'review') return { state: d.status }
  const n = d.values.deduction
  const cap = t.id === 'medotc' ? 88000 : 2000000
  if (d.status !== 'calculated' || typeof n !== 'number' || !Number.isSafeInteger(n) || n < 0 || n > cap)
    throw Error('比較できる医療費控除額がありません。')
  return { state: 'calculated', amount: n }
}
// Only submitted decisions enter the comparison. Unknown, ineligible and
// confirmed zero are three distinct outcomes in the receipt and the UI.
export function compareExpense(topics: readonly Topic[]) {
  const regular = topics.find((t) => t.id === 'medcost')
  const special = topics.find((t) => t.id === 'medotc')
  if (!regular || !special) return
  const ordinary = checked(regular),
    otc = checked(special)
  const base = { year: 2026 as const, ordinary, otc }
  if (ordinary.state !== 'calculated' || otc.state !== 'calculated') return { ...base, kind: 'open' as const }
  const delta = ordinary.amount - otc.amount
  return {
    ...base,
    kind: 'compared' as const,
    difference: Math.abs(delta),
    larger: delta === 0 ? ('equal' as const) : delta > 0 ? ('ordinary' as const) : ('otc' as const),
  }
}
export type ExpenseComparison = NonNullable<ReturnType<typeof compareExpense>>
export const expenseCaution =
  '同じ人の2026年分として比べます。通常と特例はどちらか一方です。差額は税額や還付額の差とは異なります。'
export const salaryExpenseCaution =
  '給与の税額・手取りは医療費控除を加える前の試算例です。控除額を手取りに足したり税額から直接引いたりはできません。'
export function expenseAmount(a: Value) {
  if (a.state === 'calculated') return yen(a.amount)
  if (a.state === 'pending') return '未確定'
  if (a.state === 'unmet') return '条件を満たさない'
  return '要確認'
}
export function expenseSummary(c: ExpenseComparison) {
  if (c.kind === 'open') {
    if (c.otc.state === 'unmet') return '申告者本人の取組がないため特例は選べません'
    if (c.ordinary.state === 'review' || c.otc.state === 'review') return '確認が必要なため差額は保留です'
    return '2つの控除額を確認すると差額が分かります'
  }
  if (c.larger === 'equal')
    return c.ordinary.state === 'calculated' && c.ordinary.amount === 0
      ? 'どちらも控除額は0円です'
      : '控除額は同額です'
  return (c.larger === 'ordinary' ? '通常の控除' : '特例の控除') + 'が' + yen(c.difference) + '多い'
}
