import { emergency } from '../immediate.ts'
import { needsPicture } from '../missing-details.ts'
import { missingSubject, needsSubjectBeforeRouting, notACalculation } from '../subject-details.ts'
import { articleIntent } from '../articles.ts'
import { differentRecipientNotice } from './shared.ts'
import type { TaxChoice } from './tax-sum.ts'
import { calendarNotice } from './calendar.ts'
import { ceremonialNotice, loanNotice } from './family-transfer.ts'
import type { GiftInput } from './gift.ts'
import { isFamily, separateFamily, type FamilyInput } from './family.ts'
import { filingChoices } from './filing.ts'
import { pregnancyLeaveChoices } from './workplace.ts'
import { inheritanceExemptionChoices } from './inheritance-tax.ts'
import { sharing, unlink } from './share.ts'
import {
  distinctLeavePeriods,
  giftNotice,
  deductionNotice,
  membershipNotice,
  minorNotice,
  debtNotice,
  annualRateNotice,
} from './spoken.ts'
import { fieldError, type Facts, type Scalar } from '../../engine.ts'
import { answer, ask, progress, type Dialog } from '../dialog.ts'
import { draft } from './facts.ts'
import { topicsFor, topicRule } from './topics.ts'
import { ceiling } from '../salary/tax.ts'
import { comparePay } from './pay-comparison.ts'
import { salaryPair, salaryScopeWarnings, salaryWarnings, studentNotice } from './salary-input.ts'

export type Origin = { from: string; kind: 'answer' | 'result' }
export type Part = {
  session: Dialog
  confirmed: boolean
  origins: Record<string, Origin>
}
export type Plan = {
  question: string
  items: Part[]
  family?: FamilyInput
  gift?: GiftInput
  compareGross?: number
  taxChoice?: TaxChoice | null
  notices: string[]
  active?: string
}
// A review triggered solely by inferred values has no submitted answer yet.
// Keep the overview, next topic and exported receipt in sync.
export const isComplete = (p: Part) =>
  p.confirmed || (!!p.session.last && progress(p.session).stage === 'review')

export function acknowledgeReview(plan: Plan): Plan {
  const item = itemFor(plan)
  const { session } = item
  const last = session.proposed.at(-1)
  if (
    session.last ||
    item.confirmed ||
    !last ||
    progress(session).stage !== 'review' ||
    !session.proposed.every((key) => Object.hasOwn(session.facts, key))
  )
    throw Error('確認待ちの読み取り内容がありません。')
  // This acknowledges the read-back only. The legal result remains under review.
  return replace(plan, { ...item, session: { ...session, last, proposed: [] } })
}
const idOf = (p: Part) => p.session.rule.id
// Independent questions in a plan may concern different transactions. Expose
// conflicting assumptions without changing a separately entered answer.
export function contractWarnings(plan: Plan, active?: string) {
  const concerns = (...targets: string[]) =>
    active ? targets.includes(active) : plan.items.some((row) => targets.includes(idOf(row)))
  const prior = (id: string) => plan.items.find((row) => idOf(row) === id && isComplete(row))
  const messages: string[] = []
  const qualified = prior('svcqual')
  if (
    qualified &&
    concerns('svcquit', 'svcfee', 'svcgoods', 'cooling', 'coolnotice', 'coolcost') &&
    progress(qualified.session).decision.status !== 'met'
  )
    messages.push(
      '期間・金額などの確認で特定継続的役務の対象と判断できていません。同じ契約にこの制度の解除・請求上限の結果は使えません。別契約や訪問販売などの可能性は個別に確認してください。',
    )
  const quit = prior('svcquit')
  if (
    quit &&
    concerns('svcfee') &&
    (quit.session.facts.subject !== 'direct' || progress(quit.session).decision.status !== 'met')
  )
    messages.push(
      '中途解約の確認では、対象の役務提供契約で49条1項の条件がそろっていません。同じ契約なら中途解約料の試算を使わず、契約の種類や期間を再確認してください。',
    )
  const small = prior('cashsale')
  if (
    small &&
    concerns('cooling', 'coolnotice', 'coolcost') &&
    progress(small.session).decision.values.exempt === 1
  )
    messages.push(
      '少額取引の例外に該当しました。同じ取引に訪問販売・電話勧誘販売のクーリング・オフの期間や効果は適用できません。',
    )
  return messages
}

export function planNotices(plan: Plan) {
  const ids = new Set(plan.items.map(idOf))
  const pendingGift = plan.items.some((item) => idOf(item) === 'gift' && !isComplete(item))
  const notes = plan.notices.filter(
    (n) =>
      (n !== studentNotice || ids.has('salary')) &&
      (n !== giftNotice || pendingGift) &&
      (n !== deductionNotice || ids.has('allowance')) &&
      (n !== minorNotice || ids.has('minor')) &&
      (n !== membershipNotice || ids.has('cancellation') || ids.has('consumer-delay')) &&
      ((n !== debtNotice && n !== annualRateNotice) || ids.has('interest') || ids.has('damages')) &&
      ((n !== ceremonialNotice && n !== loanNotice && n !== differentRecipientNotice) || ids.has('gift')),
  )
  notes.push(...contractWarnings(plan))
  if (ids.has('period') && ids.has('court-day')) notes.push(calendarNotice)
  if (!ids.has('salary') || !ids.has('income')) return notes
  return [
    ...notes,
    '年収からの試算にも所得税を含みます。課税所得から計算した所得税と二重に足さないでください。',
  ]
}

export function itemFor(plan: Plan, id = plan.active) {
  const p = plan.items.find((item) => idOf(item) === id)
  if (!p) throw Error('この相談に含まれていないテーマです。')
  return p
}

export function createPlan(question: string, ids: string[], notices: string[] = []): Plan {
  const unique = [...new Set(ids)]
  if (!unique.length || question.length > 300) throw Error('テーマと質問の長さを確認してください。')
  return {
    question,
    items: unique.map((id) => ({ session: draft(id, question, unique), confirmed: false, origins: {} })),
    notices,
    active: unique.length === 1 ? unique[0] : undefined,
  }
}

// Preserve the simple single-rule interface and the ambiguity picker. A plan is needed
// for a composed estimate, multiple requests, or an explicit partial-coverage notice.
export function begin(question: string) {
  const text = question.trim()
  const article = articleIntent(text)
  if (
    emergency(text) ||
    article?.lookup ||
    needsPicture(text) ||
    needsSubjectBeforeRouting(text) ||
    notACalculation(text)
  )
    return { kind: 'choose' as const, question: text, matches: [], notices: [] as string[] }
  const alternatives = inheritanceExemptionChoices(text) ?? pregnancyLeaveChoices(text) ?? filingChoices(text)
  if (alternatives) return alternatives
  const { topics, notices, withheld } = topicsFor(text)
  const ids = topics.map((t) => t.id)
  if (ids.length > 1 || ids.includes('salary') || (notices.length && ids.length)) {
    return { kind: 'plan' as const, plan: createPlan(text, ids, notices) }
  }
  if (ids.length === 1 && ids[0] === 'period')
    return { kind: 'dialog' as const, session: draft('period', text, ids) }
  const one = ask(text)
  // A second, independent search must not bring back a topic that the user
  // excluded or a contextual boundary removed. Likewise use a sole clear
  // contextual topic even if a similarity-only search missed it.
  if (ids.length === 1) {
    if (one.kind === 'dialog' && one.session.rule.id === ids[0]) return one
    return { kind: 'dialog' as const, session: draft(ids[0], text, ids) }
  }
  if (
    withheld?.length ||
    notices.length ||
    one.kind === 'dialog' ||
    (one.matches.length && missingSubject(text))
  )
    return { kind: 'choose' as const, question: text, matches: [], notices }
  return one
}

export function focusTopic(plan: Plan, id?: string): Plan {
  if (id) itemFor(plan, id)
  const items = plan.items.map((p) =>
    p.session.editing ? { ...p, session: { ...p.session, editing: undefined } } : p,
  )
  return { ...plan, items, active: id }
}

export function includeTopic(plan: Plan, id: string): Plan {
  if (!topicRule(id)) throw Error('未収録のテーマです。')
  if (plan.items.some((item) => idOf(item) === id)) return focusTopic(plan, id)
  const ids = [...plan.items.map(idOf), id]
  // A manually added topic was not identified with confidence. Start it with blank fields.
  const item = { session: { ...draft(id, '', ids), question: plan.question }, confirmed: false, origins: {} }
  return {
    ...plan,
    items: [...plan.items, item],
    active: id,
    notices:
      id === 'salary' ? [...new Set([...plan.notices, ...salaryWarnings(plan.question)])] : plan.notices,
  }
}

export type Offer = Origin & { facts: Facts; condition: string }

export function offers(plan: Plan): Offer[] {
  const target = itemFor(plan)
  if (target.confirmed || target.session.editing || progress(target.session).stage !== 'question') return []
  const dest = idOf(target)
  const eligible: Offer[] = []
  for (const source of plan.items) {
    const from = idOf(source)
    if (from === dest || !source.confirmed) continue
    if (
      from === 'leave' &&
      dest === 'designation' &&
      distinctLeavePeriods(source.session.question + '。' + target.session.question)
    )
      continue
    if (
      ((from === 'parkamount' && dest === 'parkuse') || (from === 'parkuse' && dest === 'parkamount')) &&
      (source.session.facts.vehicle === 'unknown' ||
        /別件|別の(?:自動)?車|違う車|異なる車|別々の車|複数台|[2-9二三四五六七八九]台|それぞれの車|他の車|もう一台|車を替/.test(
          (source.session.question + '。' + target.session.question).normalize('NFKC').replace(/\s/g, ''),
        ))
    )
      continue
    if (
      from === 'mednet' &&
      dest === 'medcost' &&
      /別件|別の人|夫婦別|別々に|別の年|異なる年|前年度|昨年(?:の|分)|去年(?:の|分)|来年(?:の|分)|別に計算|2人分|二人分/.test(
        (source.session.question + '。' + target.session.question).normalize('NFKC').replace(/\s/g, ''),
      )
    )
      continue
    if (
      from === 'jobdaily' &&
      dest === 'rejob' &&
      (/別件|別の人|別の離職|別の受給資格|夫婦|配偶者|夫[のはが]|妻[のはが]|私と|家族|同僚|友人|2人|二人|別々|転職を繰り返/.test(
        (source.session.question + '。' + target.session.question).normalize('NFKC').replace(/\s/g, ''),
      ) ||
        (target.session.facts.lossAge !== undefined &&
          target.session.facts.lossAge !== source.session.facts.basicAge))
    )
      continue
    if (
      from === 'visitdocs' &&
      dest === 'visitperiod' &&
      /別の|別件|違う|夫婦|2人|二人|他の|友人|家族|比較|それぞれ|別々/.test(
        (source.session.question + '。' + target.session.question).normalize('NFKC').replace(/\s/g, ''),
      )
    )
      continue
    const sameExpiry =
      (from === 'termnotice' && dest === 'termletter') || (from === 'termletter' && dest === 'termnotice')
    if (sameExpiry) {
      const both = (source.session.question + '。' + target.session.question)
        .normalize('NFKC')
        .replace(/\s/g, '')
      if (
        /別件|別の(?:人|勤務先|職場|期間|有期|雇用|労働|会社|契約)|前職|前の会社|異なる|違う|複数|二人|2人|夫婦|子供の|家族の|ふたり|同僚|[AB甲乙]社|前回と今回|以前の契約/.test(
          both,
        )
      )
        continue
      if (
        (from === 'termnotice' && source.session.facts.termScene !== 'end') ||
        (from === 'termletter' && !['told', 'ended'].includes(String(source.session.facts.letterStage)))
      )
        continue
    }
    const link = sharing(from, dest, target.session.facts)
    if (!link) continue
    const { kind, keys, condition } = link
    const record = kind === 'result' ? progress(source.session).decision.values : source.session.facts
    const current = target.session.facts
    if (keys.some((k) => k in current && record[k] !== current[k])) continue
    const facts: Facts = {}
    for (const k of keys) {
      const value = record[k]
      if (k in current || k in source.origins || value === undefined || target.session.skipped.includes(k))
        continue
      if (!fieldError(target.session.rule.fields[k], value)) facts[k] = value
    }
    if (
      sameExpiry &&
      target.session.rule
        .inactive?.({ ...current, ...facts })
        .some((k) => Object.hasOwn(current, k) || Object.hasOwn(facts, k))
    )
      continue
    if (['avgwage', 'offamount', 'fireamount', 'rejob', 'visitperiod'].includes(dest)) {
      const inactive = target.session.rule.inactive?.({ ...current, ...facts })
      if (inactive?.some((k) => Object.hasOwn(facts, k))) continue
    }
    if (Object.keys(facts).length) eligible.push({ from, kind, facts, condition })
  }
  return eligible
}

function replace(plan: Plan, next: Part): Plan {
  const items = plan.items.map((item) => (idOf(item) === idOf(next) ? next : item))
  return { ...plan, items }
}

export function reuse(plan: Plan, from: string): Plan {
  const match = offers(plan).find((m) => m.from === from)
  if (!match) throw Error('引き継げる項目がありません。')
  const item = itemFor(plan)
  const origins = { ...item.origins }
  let session = item.session
  for (const [key, value] of Object.entries(match.facts)) {
    session = answer(session, key, value)
    origins[key] = { from, kind: match.kind }
  }
  return replace(plan, { ...item, session, origins })
}

export function removeTopic(plan: Plan, id: string): Plan {
  itemFor(plan, id)
  if (plan.items.length <= 1) throw Error('少なくとも1つのテーマが必要です。')
  if (plan.family && isFamily(id)) plan = separateFamily(plan)
  const items = unlink(plan, id).items.filter((p) => idOf(p) !== id)
  return {
    ...plan,
    items,
    active: undefined,
    gift: id === 'gift' ? undefined : plan.gift,
    compareGross: id === 'salary' ? undefined : plan.compareGross,
    taxChoice: id === 'gift' || plan.taxChoice?.basis === id ? null : plan.taxChoice,
  }
}

export function respond(plan: Plan, key: string, value?: Scalar): Plan {
  if (plan.gift && plan.active === 'gift') throw Error('贈与の区分を決めた条件を変更してください。')
  if (plan.family && isFamily(plan.active)) throw Error('まとめて入力した家族構成を変更してください。')
  const item = itemFor(plan)
  const session = answer(item.session, key, value)
  const origins = { ...item.origins }
  delete origins[key]
  // A change to the recipient's facts may invalidate a previously offered
  // result even though the source calculation has not been edited.
  if (
    idOf(item) === 'rejob' &&
    origins.jobDaily?.from === 'jobdaily' &&
    (session.facts.applicability !== 'standard' ||
      (session.facts.lossAge !== undefined &&
        session.facts.lossAge !== itemFor(plan, 'jobdaily').session.facts.basicAge) ||
      session.rule.inactive?.(session.facts).includes('jobDaily'))
  ) {
    delete session.facts.jobDaily
    delete origins.jobDaily
  }
  for (const k of Object.keys(origins)) if (!Object.hasOwn(session.facts, k)) delete origins[k]
  const changed = replace(plan, { session, origins, confirmed: false })
  if (idOf(item) === 'salary' && changed.compareGross !== undefined) {
    if (key === 'gross' || key === 'profile') delete changed.compareGross
    else if (key === 'insurance' && typeof value === 'number' && value > changed.compareGross) {
      delete changed.compareGross
      changed.notices = [
        ...new Set([
          ...changed.notices,
          '社会保険料控除が比較先の年収を超えたため、年収の比較を解除しました。',
        ]),
      ]
    }
  }
  return unlink(changed, idOf(item))
}

export function confirm(plan: Plan): Plan {
  const item = itemFor(plan)
  if (progress(item.session).stage !== 'ready') throw Error('必要な項目を確認してから判定してください。')
  return replace(plan, { ...item, confirmed: true })
}

export function editFact(plan: Plan, key: string): Plan {
  if (plan.gift && plan.active === 'gift') throw Error('贈与の区分を決めた条件を変更してください。')
  if (plan.family && isFamily(plan.active)) throw Error('まとめて入力した家族構成を変更してください。')
  const item = itemFor(plan)
  if (!Object.hasOwn(item.session.rule.fields, key)) throw Error('未定義の項目です。')
  return replace(plan, { ...item, session: { ...item.session, editing: key } })
}

// An example is deliberately a separate assumption. It is available only after an
// unambiguous annual amount and a user action. Never silently substitute 0 for a skip.
export function canPreviewSalary(plan: Plan) {
  if (!plan.active) return false
  const item = itemFor(plan)
  const { gross, insurance, profile, locality } = item.session.facts
  return (
    idOf(item) === 'salary' &&
    typeof gross === 'number' &&
    gross <= ceiling &&
    (insurance === undefined || (typeof insurance === 'number' && insurance <= gross)) &&
    !item.session.skipped.length &&
    !item.session.editing &&
    profile === undefined &&
    locality === undefined &&
    salaryScopeWarnings(item.session.question).length === 0
  )
}
export function previewSalary(plan: Plan): Plan {
  if (!canPreviewSalary(plan)) throw Error('給与の前提を確認してください。')
  const { insurance } = itemFor(plan).session.facts
  let p = respond(plan, 'profile', 'example')
  if (insurance === undefined) p = respond(p, 'insurance', 0)
  p = respond(p, 'locality', 'taito')
  return confirm(p)
}

export function proposedComparison(plan: Plan) {
  if (plan.active !== 'salary') return
  const p = itemFor(plan)
  if (p.confirmed || p.session.editing || p.session.skipped.length || Object.keys(p.session.facts).length)
    return
  return salaryPair(p.session.question)
}

export function startComparison(plan: Plan, mode: 'quick' | 'custom'): Plan {
  const pair = proposedComparison(plan)
  if (!pair) throw Error('比較する年収を2つ確認してください。')
  const withGross = respond(plan, 'gross', pair[0])
  const next = mode === 'quick' ? previewSalary(withGross) : respond(withGross, 'profile', 'example')
  return { ...next, compareGross: pair[1] }
}

export function setComparison(plan: Plan, gross?: number): Plan {
  const item = itemFor(plan)
  if (plan.active !== 'salary' || !item.confirmed) throw Error('給与の試算を先に確定してください。')
  if (gross !== undefined) comparePay(item.session.facts, gross)
  return { ...plan, compareGross: gross }
}

export function confirmedComparison(plan: Plan) {
  return plan.items.some((item) => idOf(item) === 'salary' && item.confirmed) ? plan.compareGross : undefined
}
