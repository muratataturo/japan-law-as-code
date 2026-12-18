import { salaryBreakdown } from '../salary/model.ts'
import type { Estimate } from '../salary/tax.ts'
import type { Plan } from './index.ts'
import { yenAmount } from './salary-input.ts'

// Recognise one explicit change to the annual insurance deduction only.
// Monthly amounts, component premiums and two simultaneous edits need a clarification.
function request(text: string) {
  const normalized = text.normalize('NFKC')
  if (normalized.length > 300 || /\d\s+\d/.test(normalized)) return
  const s = normalized.replace(/\s/g, '')
  if (/[円万億]ですか[?。!]*$/.test(s)) return
  const label = String.raw`(?:社会保険料(?:控除(?:額)?)?|社保(?:料|控除)?)(?:の?(?:合計(?:額)?|年額|年間|控除額))?`
  const amount = String.raw`([\d,〇零一二三四五六七八九十百千万億]+(?:円|万|億))`
  const start = String.raw`^(?:(?:では|じゃあ|なら|ちなみに|もし|実は)[、,]?)?(?:2026年(?:分)?の?)?(?:自分の|本人負担の)?(?:年間の?|年額の?)?`
  const end = String.raw`(?:なら|だと|にすると|にして|にしたら|に変えたら|だったら|の場合|で|です|でした|なんですが|払いました|払った場合)?[、,。]?(?:(?:税金と手取り|税金|税額|手取り|差引額)(?:は|が|を|って)?)?(?:いくら(?:になる|になりますか|変わる)?|どう(?:なる|変わる|なりますか)?|教えて|再計算(?:して)?|に変更(?:して)?)?(?:ですか|です|ください|お願いします)?[?。!]*$`
  const forward = new RegExp(start + label + '(?:は|が|を|:|=|の|で)?(?:年間|年額|年)?' + amount + end)
  const backward = new RegExp(start + amount + 'の' + label + end)
  const m = forward.exec(s) ?? backward.exec(s)
  if (!m) return
  return yenAmount(m[1])
}

function difference(before: number, after: number) {
  return { before, after, delta: after - before }
}
function comparison(a: Estimate, b: Estimate) {
  const balance = a.local && b.local ? difference(a.remainder, b.remainder) : undefined
  return {
    gross: a.gross,
    tax: a.local && b.local ? difference(a.total, b.total) : difference(a.national, b.national),
    balance,
  }
}
export type Revision = {
  kind: 'insurance'
  before: number
  amount: number
  rows: ReturnType<typeof comparison>[]
}

export function proposeInsurance(
  plan: Plan,
  text: string,
): Revision | { kind: 'unavailable'; reason: string; possible: string[] } | undefined {
  const pay = plan.items.find((p) => p.session.rule.id === 'salary')
  if (!pay?.confirmed || pay.session.editing) return
  const amount = request(text)
  if (amount === undefined) return
  const facts = pay.session.facts
  const original = salaryBreakdown(facts)
  if (!original) return
  const stop = (reason: string) => ({ kind: 'unavailable' as const, reason, possible: ['salary'] })
  if (amount === original.insurance) return stop('現在と同じ社会保険料控除です。試算の条件を確認できます。')
  if (amount > original.gross)
    return stop('年間の給与を超える控除額は試算できません。単位と年間の負担額を確認してください。')
  if (plan.compareGross !== undefined && amount > plan.compareGross)
    return stop('比較先の年収を超える控除額です。金額を見直すか、年収の比較を終了してください。')
  const proposed = salaryBreakdown({ ...facts, insurance: amount })
  if (!proposed) return stop('計算できる控除額を確認してください。')
  const rows = [comparison(original, proposed)]
  if (plan.compareGross !== undefined) {
    const other = { ...facts, gross: plan.compareGross }
    const a = salaryBreakdown(other),
      b = salaryBreakdown({ ...other, insurance: amount })
    if (!a || !b) return stop('比較に使う年収と控除額を確認してください。')
    rows.push(comparison(a, b))
  }
  return { kind: 'insurance', before: original.insurance, amount, rows }
}
