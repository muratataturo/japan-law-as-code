import { automaticChoice, sourcesFor, chooseSum, isSumFollowUp, taxSum, type TaxSum } from './tax-sum.ts'
import { confirmedInputs } from './record.ts'
import { familyTransfer, familyLoan, loanNotice } from './family-transfer.ts'
import { otherTransfer } from '../../router/language.ts'
import type { Dialog } from '../dialog.ts'
import { begin, confirm, createPlan, focusTopic, respond, setComparison, type Plan } from './index.ts'
import { separateFollowUp } from './requests.ts'
import { topicRule, topicsFor } from './topics.ts'
import { proposeInsurance, type Revision } from './insurance-change.ts'
import { salaryWarnings, yenAmount } from './salary-input.ts'
import { giftNotice } from './spoken.ts'
import { comparePay } from './pay-comparison.ts'

export function carryDialog(session: Dialog, confirmed: boolean): Plan {
  return {
    question: session.question,
    items: [{ session, confirmed, origins: {} }],
    active: session.rule.id,
    notices: [],
  }
}

// Keep each turn in the browser only. In particular do not concatenate them before
// extraction: 5,000万 in the salary question must not turn into a gift amount.
export function questionsOf(plan: Plan) {
  return [...new Set([plan.question, ...plan.items.map((p) => p.session.question)].filter(Boolean))]
}

export type Suggestion =
  | { kind: 'sum'; sum: TaxSum }
  | Revision
  | {
      kind: 'compare'
      gross: number
      before: number
      insurance: number
      locality: boolean
      replaced?: number
    }
  | { kind: 'topics'; next: Plan; added: string[]; existing: string[]; contextual: boolean }
  | { kind: 'unavailable'; reason: string; possible: string[] }

function unavailable(reason: string, possible: string[] = []): Suggestion {
  return { kind: 'unavailable', reason, possible }
}

function compareSuggestion(plan: Plan, text: string): Suggestion | undefined {
  const salary = plan.items.find((item) => item.session.rule.id === 'salary')
  if (!salary?.confirmed) return
  const s = text.normalize('NFKC').trim()
  if (/\d\s+\d/.test(s)) return
  // Only a stand-alone change in gross pay is eligible. Do not reuse insurance
  // or filing assumptions when another amount or circumstance was mentioned.
  const m =
    /^(?:(?:では|じゃあ|それなら|もし|ちなみに)[、,]?)?((?:給与|額面)?(?:年収|年俸)(?:は|が|を|で)?)?([\d,〇零一二三四五六七八九十百千万億]+(?:円|万|億))(なら|の場合|だと|にすると|になったら|で比較|と比べると|だとしたら|だったら|では)?(?:の)?(?:税金と手取り|税金|税額|手取り|差額|所得税(?:と住民税)?|住民税)?(?:は|が|って|だと|を)?(?:いくら|どうなる|いくらになる|どれだけ変わる|教えて|比較)?(?:ですか|でしょうか|ますか|の)?[?。!]*$/.exec(
      s.replace(/\s/g, ''),
    )
  if (!m || (!m[1] && !(m[3] && plan.active === 'salary'))) return
  const gross = yenAmount(m[2])
  if (gross === undefined) return
  const facts = salary.session.facts
  if (facts.gross === gross)
    return unavailable('いまの計算と同じ年収です。年収の結果を開くと条件を確認できます。', ['salary'])
  try {
    const comparison = comparePay(facts, gross)
    return {
      kind: 'compare',
      gross,
      before: comparison.annual.before,
      insurance: Number(facts.insurance),
      locality: facts.locality === 'taito',
      replaced: plan.compareGross,
    }
  } catch (err) {
    return unavailable(err instanceof Error ? err.message : '年収の条件を確認してください。', ['salary'])
  }
}

const idOf = (p: Plan['items'][number]) => p.session.rule.id
function taxContext(plan: Plan, text: string) {
  const hasTax = plan.items.some((p) => ['salary', 'income', 'gift', 'estate', 'allowance'].includes(idOf(p)))
  const s = text.normalize('NFKC').replace(/\s/g, '')
  if (familyLoan(s)) return false
  if (hasTax && familyTransfer(s) && !/報酬|代わりに|お年玉以外/.test(s)) return true
  return (
    hasTax &&
    !otherTransfer(s) &&
    !/給与|報酬|お年玉以外|お返し|代金|給料|返金|相続時精算|手当/.test(s) &&
    /(?:親|父|母|祖父|祖母|両親|祖父母|兄弟|姉妹)から(?:現金|お金)?(?:[\d,〇零一二三四五六七八九十百千万億]+円?)?を?(?:貰った|もらった|受け取った|もらう)/.test(
      s,
    )
  )
}
export function proposeFollowUp(plan: Plan, text: string): Suggestion {
  const q = text.trim()
  if (!q || q.length > 300) return unavailable('追加する質問は1〜300文字で入力してください。')
  const s = q.normalize('NFKC').replace(/\s/g, '')
  if (separateFollowUp(q))
    return unavailable('別件は新しい条件で確認します。今の相談からの引き継ぎや合算はしません。')
  const hasGifts = plan.items.some((p) => idOf(p) === 'gift')
  if (isSumFollowUp(s) && (!s.includes('贈与税') || hasGifts)) {
    const taxIds = plan.items.filter((p) =>
      ['gift', 'income', 'salary', 'estate', 'allowance'].includes(idOf(p)),
    )
    if (taxIds.length) {
      const wanted = automaticChoice(plan, q)
      if (wanted) return { kind: 'sum', sum: taxSum(confirmedInputs(plan), plan.compareGross, wanted) }
      if (taxIds.length === 1 && idOf(taxIds[0]) === 'salary')
        return unavailable('給与にかかる税金の合計や小計は、年収の試算で確認できます。', ['salary'])
      const sources = sourcesFor(plan)
      if (sources.length)
        return unavailable(
          sources.length > 1
            ? '給与の試算と課税所得の計算で所得税が重なるため、相談のまとめで使う方を選んでください。'
            : 'すべては合計できません。相談のまとめで、確認済みの税目を指定できます。相続税の総額や保留分は含められません。',
          taxIds.map(idOf),
        )
      const pair = hasGifts && taxIds.some((p) => ['salary', 'income'].includes(idOf(p)))
      const todo = taxIds.filter((p) => !p.confirmed && ['salary', 'income', 'gift'].includes(idOf(p)))
      return unavailable(
        pair
          ? '先に贈与税と、給与の税額または所得税の条件を確認してください。個別確認が必要な税額は合計できません。'
          : '贈与税と、給与の税額または所得税を組み合わせると参考合計を出せます。相続税の総額や基礎控除は含めません。',
        (pair && todo.length ? todo : taxIds).map(idOf),
      )
    }
  }
  const revision = proposeInsurance(plan, q)
  if (revision) return revision
  const comparison = compareSuggestion(plan, q)
  if (comparison) return comparison
  const { topics, notices } = topicsFor(q)
  const contextual = taxContext(plan, q) && !topics.some((t) => t.id === 'gift')
  const ids = topics.map((t) => t.id)
  if (contextual) ids.push('gift')
  // The standalone picker also recognizes a relative and an explicit sum.
  // It is still only a candidate, regardless of the preceding conversation.
  if (
    ids.includes('gift') &&
    !q.includes('贈与') &&
    !notices.includes(loanNotice) &&
    !notices.includes(giftNotice)
  )
    notices.push(giftNotice)
  if (!ids.length) {
    if (
      plan.items.some((p) => idOf(p) === 'salary') &&
      /学生|高校生|社保|保険|厚生年金|子供|子ども|子が|子は|扶養|配偶者|副業|家賃|株|譲渡益|配当|仮想通貨|暗号資産|ふるさと納税|住宅ローン|医療費控除|住まい|在住/.test(
        q,
      )
    ) {
      const warnings = salaryWarnings(q)
      if (/社保|社会保険料/.test(q))
        warnings.push(
          '年間の控除額を変更する場合は「社会保険料控除は年150万円」のように、年額だけを伝えてください。',
        )
      if (warnings.length) return unavailable(warnings.join(' '), ['salary'])
    }
    const result = begin(q)
    if (result.kind === 'choose')
      return unavailable(
        notices.join(' ') ||
          (result.matches.length
            ? '意味を一つに絞れませんでした。候補からテーマを選べます。'
            : '対応するテーマを特定できませんでした。制度の名前や状況を加えてください。'),
        result.matches.slice(0, 3).map((m) => m.id),
      )
    if (result.kind === 'dialog') ids.push(result.session.rule.id)
  }
  if (!ids.length) return unavailable('テーマを確認してください。')
  const present = new Set(plan.items.map(idOf))
  const next = createPlan(q, ids, notices)
  return {
    kind: 'topics',
    next,
    contextual,
    added: ids.filter((id) => !present.has(id)),
    existing: ids.filter((id) => present.has(id)),
  }
}

// Re-evaluate against the latest plan before applying a user's selection.
export function extendConsult(plan: Plan, text: string, selected: string[]): Plan {
  const p = proposeFollowUp(plan, text)
  if (p.kind === 'sum') {
    if (selected.length) throw Error('合計の対象を確認してください。')
    return chooseSum(plan, p.sum.input)
  }
  if (p.kind === 'compare') {
    if (selected.length) throw Error('年収の比較条件を確認してください。')
    return setComparison(focusTopic(plan, 'salary'), p.gross)
  }
  if (p.kind === 'insurance') {
    if (selected.length) throw Error('社会保険料控除だけを変更できます。')
    return confirm(respond(focusTopic(plan, 'salary'), 'insurance', p.amount))
  }
  if (!selected.length || new Set(selected).size !== selected.length)
    throw Error('追加するテーマを選んでください。')
  const allowed = p.kind === 'topics' ? p.added : p.possible
  if (
    selected.some((id) => !allowed.includes(id) || !topicRule(id) || plan.items.some((t) => idOf(t) === id))
  )
    throw Error('追加できるテーマを選んでください。')
  const source =
    p.kind === 'topics' ? p.next : createPlan(text.trim(), selected, topicsFor(text.trim()).notices)
  const additions = source.items.filter((x) => selected.includes(idOf(x)))
  return {
    ...focusTopic(plan),
    items: [...plan.items, ...additions],
    active: additions.length === 1 ? idOf(additions[0]) : undefined,
    notices: [...new Set([...plan.notices, ...source.notices])],
  }
}
