import type { Facts } from '../../engine.ts'
import { salaryBreakdown } from '../salary/model.ts'
import { ceiling } from '../salary/tax.ts'

export type Difference = { label: string; before: number; after: number; delta: number }
function row(label: string, before: number, after: number): Difference {
  return { label, before, after, delta: after - before }
}

// Always re-run both calculations under the same profile and fixed insurance.
// If either locality is unknown, take differences only on their common scope.
export function comparePay(facts: Facts, gross: number) {
  if (!Number.isSafeInteger(gross) || gross < 0 || gross > ceiling || facts.gross === gross)
    throw Error('現在とは異なる年収を0円から3億3,000万円の範囲で指定してください。')
  if (typeof facts.insurance === 'number' && gross < facts.insurance)
    throw Error('比較する年収が社会保険料控除を下回っています。')
  const a = salaryBreakdown(facts)
  const b = salaryBreakdown({ ...facts, gross })
  if (!a || !b) throw Error('比較に使う給与の条件を確認してください。')
  const rows = [row('所得税', a.income, b.income), row('復興特別所得税', a.surtax, b.surtax)]
  const annual = row('給与年収', a.gross, b.gross)
  if (a.local && b.local) {
    rows.push(
      row('住民税', a.local.residence, b.local.residence),
      row('森林環境税', a.local.forest, b.local.forest),
    )
    return {
      annual,
      rows,
      tax: row('4税の合計', a.total, b.total),
      balance: row('年間の差引額', a.remainder, b.remainder),
      second: b,
    }
  }
  return {
    annual,
    rows,
    tax: row('所得税と復興特別所得税の小計', a.national, b.national),
    pending: a.pending || b.pending,
    second: b,
  }
}

export type PayComparison = ReturnType<typeof comparePay>
