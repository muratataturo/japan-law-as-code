import { differentRecipient, sharedTaxTotal } from './shared.ts'
import { assess, type Facts } from '../../engine.ts'
import { getRule } from '../../registry.ts'
import { salaryBreakdown } from '../salary/model.ts'
import type { Estimate } from '../salary/tax.ts'
import { comparePay } from './pay-comparison.ts'
import { confirmedInputs } from './record.ts'
import type { Plan } from './index.ts'

export const sumVersion = 'jp-law-tax-sum/v1'
export const names = {
  income: '所得税の本税',
  surtax: '復興特別所得税',
  residence: '住民税',
  forest: '森林環境税',
  gift: '贈与税',
}
const keys = ['income', 'surtax', 'residence', 'forest'] as const
export type IncomeTax = (typeof keys)[number]
export type TaxChoice = { basis: 'salary' | 'income'; include: IncomeTax[] }
type Entries = { id: string; facts?: Facts }[]
type Values = Partial<Record<IncomeTax, number>>
type Source = {
  basis: TaxChoice['basis']
  options: IncomeTax[]
  cases: { gross?: number; amounts: Values }[]
  gift: number
}
function due(id: 'income' | 'gift', entries: Entries) {
  const facts = entries.find((p) => p.id === id)?.facts
  if (!facts) return
  const d = assess(getRule(id)!, facts)
  if (d.status === 'calculated' && typeof d.values.tax === 'number' && Number.isSafeInteger(d.values.tax))
    return d.values
}
function salaryCase(t: Estimate) {
  return {
    gross: t.gross,
    amounts: { income: t.income, surtax: t.surtax, residence: t.local?.residence, forest: t.local?.forest },
  }
}

// Use one income basis per calculation. The comparison is an alternative
// salary, never another item to add. No missing or reviewed amount becomes zero.
export function sumSources(entries: Entries, otherGross?: number) {
  const result: Source[] = []
  const gift = due('gift', entries)?.tax
  if (typeof gift !== 'number') return result
  const facts = entries.find((p) => p.id === 'salary')?.facts
  const first = salaryBreakdown(facts)
  if (facts && first) {
    const cases = [salaryCase(first)]
    if (otherGross !== undefined) cases.push(salaryCase(comparePay(facts, otherGross).second))
    const options = keys.filter((k) => cases.every((c) => c.amounts[k] !== undefined))
    result.push({ basis: 'salary', gift, cases, options })
  }
  const { tax: income, surtax } = due('income', entries) ?? {}
  if (typeof income === 'number' && typeof surtax === 'number' && Number.isSafeInteger(surtax))
    result.push({
      basis: 'income',
      gift,
      cases: [{ amounts: { income, surtax } }],
      options: ['income', 'surtax'],
    })
  return result
}

export function taxSum(entries: Entries, otherGross: number | undefined, input: TaxChoice) {
  const source = sumSources(entries, otherGross).find((s) => s.basis === input?.basis)
  const choice = input?.include
  if (
    !source ||
    !Object.hasOwn(input, 'basis') ||
    !Object.hasOwn(input, 'include') ||
    Object.keys(input).length !== 2 ||
    !Array.isArray(choice) ||
    !choice.length ||
    choice.length > keys.length ||
    new Set(choice).size !== choice.length ||
    choice.some((k) => !source.options.includes(k))
  )
    throw Error('贈与税と、同時に集計できる税目を確認してください。')
  const include = source.options.filter((k) => choice.includes(k))
  const rows = source.cases.map(({ gross, amounts }) => {
    const lines: { key: keyof typeof names; amount: number }[] = include.map((key) => ({
      key,
      amount: amounts[key]!,
    }))
    lines.push({ key: 'gift', amount: source.gift })
    const total = lines.reduce((v, n) => v + n.amount, 0)
    if (!Number.isSafeInteger(total)) throw Error('合計できる範囲を超えています。')
    return { ...(gross === undefined ? {} : { gross }), lines, total }
  })
  const regional = include.includes('residence') || include.includes('forest')
  const detail = [
    input.basis === 'income'
      ? include.includes('surtax')
        ? '課税所得から算出した' +
          (include.includes('income') ? '所得税の本税・' : '') +
          '復興特別所得税と贈与税です。住民税・森林環境税は含みません。'
        : '課税所得から算出した所得税の本税と贈与税です。復興特別所得税・住民税・森林環境税は含みません。'
      : '給与の試算から選んだ税額と贈与税です。社会保険料は加えません。',
    regional
      ? '住民税・森林環境税のうち選んだ分は、2027年度の台東区の例です。'
      : input.basis === 'salary' && source.options.length < 4
        ? '地域の税額は保留しています。'
        : '',
    rows.length > 1 ? 'どちらの年収にも同じ贈与税を1回ずつ加え、年収ごとに表示します。' : '',
    '2026年分の試算を使った参考値です。源泉徴収との精算や納付時の端数処理は含みません。',
  ].join('')
  return { version: sumVersion, input: { basis: input.basis, include }, rows, detail }
}
export type TaxSum = ReturnType<typeof taxSum>

export function sourcesFor(plan: Plan) {
  return sumSources(confirmedInputs(plan), plan.compareGross)
}
const sumLanguage =
  /(?:税金?|税額)(?:の|を|は|って|も)?(?:参考)?(?:合計|総計|総額|合わせ|足し|足す|あわせ|合算|全部で)|(?:合計|合わせると|合わせて|あわせて|足すと|全部で|合算すると)(?:の税金|の税額|は?いくら|何円)/

const sumFollowUp =
  /^(?:(?:では|じゃあ|結局|両方|2つ|二つ|全部|それら|税額|税金|それぞれの税金)(?:の|は|を|で|、|,)?)?(?:合計|総額|合算|全部で|合わせると|合わせて|あわせると|あわせて|足すと|足したら|合算すると)(?:額|は|で|すると|して|にすると|を)?(?:いくら|何円|いくらになる|教えて)?(?:ですか|なの|ください|になる|になりますか|になりますかね)?[?。!]*$/

// Never interpret an amount or a change in circumstances in a follow-up as
// permission to reuse the old facts. A named pair must contain just tax names.
export function isSumFollowUp(s: string) {
  if (sumFollowUp.test(s)) return true
  if (!s.includes('贈与税') || !/所得税|住民税|森林環境税|給与の税金/.test(s)) return false
  const tail = s.replace(
    /^(?:(?:復興特別所得税|所得税(?:の本税)?|住民税|森林環境税|給与の税金|贈与税)(?:、|と|,|・|[+]|\uFF0B|の|を|は)?){2,6}/,
    '',
  )
  return tail !== s && sumFollowUp.test(tail)
}

export function asksForSum(text: string) {
  const s = text.normalize('NFKC').replace(/\s/g, '')
  if (
    /不要|いらない|いりません|含めず|含まない|含めない|なしで|除い|除く|抜き|足さな|以外|ではなく|じゃなく|なくて|しない|したくない|相続|手数料|消費税|事業税|固定資産税|[非不]課税|(?:社保|保険料)(?:も|を|と|込み|含め)/.test(
      s,
    )
  )
    return false
  if (differentRecipient(s)) return false
  if (isSumFollowUp(s) || sharedTaxTotal(s)) return true
  if (
    /(?:両方|2つ|二つ)(?:の)?(?:税金|税額)(?:とその|を|の|の参考)?(?:合計|合算|総額)/.test(s) &&
    /贈与|もらった|貰った|受け取った/.test(s) &&
    /年収|給与|所得税|住民税|森林環境税/.test(s)
  )
    return true
  // Both items must precede the request, in the same clause. 「給与の税金の
  // 合計と、贈与税の対象は？」 does not ask to add the two together.
  const phrase = s.split(/[。?!]/).find((part) => sumLanguage.test(part))
  if (!phrase) return false
  const before = phrase.slice(0, phrase.search(sumLanguage) + 1)
  return /贈与税/.test(before) && /年収|給与|所得税|住民税|森林環境税/.test(before)
}

// Infer a subtotal only for an explicit request with a single unambiguous
// pair. Multiple income bases, inheritance, exclusions etc. require selection.
export function automaticChoice(plan: Plan, text: string) {
  if (
    !asksForSum(text) ||
    plan.items.some(({ session }) =>
      differentRecipient(session.question.normalize('NFKC').replace(/\s/g, '')),
    )
  )
    return
  const ids = plan.items.map((p) => p.session.rule.id)
  if (!ids.includes('gift') || ids.length !== 2 || !ids.some((id) => id === 'salary' || id === 'income'))
    return
  const [source] = sourcesFor(plan)
  if (!source) return
  const s = text.normalize('NFKC').replace(/\s/g, '')
  if (source.basis === 'income' && /給与|年収|住民税|森林環境税/.test(s)) return
  const chosen = keys.filter((k) =>
    ({
      income: /(?<!特別)所得税/,
      surtax: /復興特別所得税/,
      residence: /住民税/,
      forest: /森林環境税/,
    })[k].test(s),
  )
  const include: IncomeTax[] = chosen.length
    ? chosen
    : source.basis === 'income'
      ? ['income']
      : source.options
  if (include.some((k) => !source.options.includes(k))) return
  return { basis: source.basis, include }
}

export function selectedSum(plan: Plan) {
  if (plan.taxChoice === null) return
  const input = plan.taxChoice ?? automaticChoice(plan, plan.question)
  if (!input) return
  const sources = sourcesFor(plan)
  if (!sources.some((s) => s.basis === input.basis && input.include.every((k) => s.options.includes(k))))
    return
  return taxSum(confirmedInputs(plan), plan.compareGross, input)
}
export function chooseSum(plan: Plan, input: TaxChoice | null): Plan {
  const taxChoice = input === null ? null : taxSum(confirmedInputs(plan), plan.compareGross, input).input
  return { ...plan, taxChoice, active: undefined }
}
