import { validDate, type Facts } from '../../engine.ts'
import { progress } from '../dialog.ts'
import { confirm, createPlan, focusTopic, itemFor, respond, reuse, type Plan } from './index.ts'

const dates = ['parentend', 'benefitend']
const payments = ['birthpay', 'supportpay']
function pair(p: Plan, ids: string[]) {
  return (
    !p.active &&
    p.items.length === 2 &&
    p.items.every((x) => ids.includes(x.session.rule.id)) &&
    ids.every((id) => p.items.some((x) => x.session.rule.id === id))
  )
}
function clean(p: Plan, ids: string[], keys: string[]) {
  if (
    !pair(p, ids) ||
    p.notices.length ||
    /別の子|別々|兄弟|姉妹|きょうだい|上の子|下の子|それぞれの子|複数|[二2]人|双子|多胎|退職|復職|早期復帰|育休プラス/.test(
      p.question,
    )
  )
    return false
  return p.items.every(
    ({ confirmed, origins, session: s }) =>
      !confirmed &&
      !Object.keys(origins).length &&
      !s.last &&
      !s.editing &&
      !s.skipped.length &&
      Object.keys(s.facts).every((k) => keys.includes(k) && s.proposed.includes(k)),
  )
}
// Only render a comparison from re-evaluated, explicitly confirmed, linked records.
function linked(p: Plan, ids: string[], field: string) {
  if (
    !pair(p, ids) ||
    !p.items.every((x) => x.confirmed && progress(x.session).decision.status === 'calculated')
  )
    return false
  const a = itemFor(p, ids[0]),
    b = itemFor(p, ids[1])
  return (
    (a.origins[field]?.from === ids[1] || b.origins[field]?.from === ids[0]) &&
    a.session.facts[field] === b.session.facts[field]
  )
}
function enter(p: Plan, ids: string[], source: Facts, target: Facts) {
  const items = createPlan(
    '',
    p.items.map((x) => x.session.rule.id),
  ).items.map((x) => ({ ...x, session: { ...x.session, question: p.question } }))
  let next = focusTopic({ ...p, items }, ids[0])
  function fill(facts: Facts) {
    for (const [key, v] of Object.entries(facts)) next = respond(next, key, v)
    const { stage, decision } = progress(itemFor(next).session)
    if (stage !== 'ready') throw Error(decision.detail)
    next = confirm(next)
  }
  fill(source)
  next = reuse(focusTopic(next, ids[1]), ids[0])
  fill(target)
  return focusTopic(next)
}

export function leaveDatesDraft(plan: Plan) {
  if (!clean(plan, dates, ['born'])) return
  const matches = new Set(plan.items.map((x) => x.session.facts.born))
  if (matches.size !== 1) return
  const d = plan.items[0].session.facts.born
  return { born: validDate(d) ? d : '' }
}
export function confirmLeaveDates(plan: Plan, born: string, stage: string, checked: boolean) {
  if (
    !leaveDatesDraft(plan) ||
    !validDate(born) ||
    !['ordinary', 'first', 'second'].includes(stage) ||
    checked !== true
  )
    throw Error('生年月日、対象期間、延長や早期終了の有無を確認してください。')
  const facts = { stage, applicability: 'standard' }
  return enter(plan, dates, { ...facts, born }, facts)
}
export function leaveDatesResult(plan: Plan) {
  if (!linked(plan, dates, 'born')) return
  const a = itemFor(plan, dates[0]).session,
    b = itemFor(plan, dates[1]).session
  if (a.facts.stage !== b.facts.stage) return
  const last = progress(a).decision.values.end
  const end = progress(b).decision.values.end
  if (validDate(last) && validDate(end)) return { last, end, stage: a.facts.stage, born: a.facts.born }
}

export function topUpDraft(plan: Plan) {
  if (
    !clean(plan, payments, ['wageDay', 'birthDays', 'supportDays', 'unitPay']) ||
    /分割|他の育休|通常の育休|入れ替|休業中に勤務/.test(plan.question)
  )
    return
  const a = itemFor(plan, 'birthpay').session.facts
  const b = itemFor(plan, 'supportpay').session.facts
  if (
    a.wageDay !== b.wageDay ||
    (a.birthDays !== undefined && b.supportDays !== undefined && a.birthDays !== b.supportDays)
  )
    return
  return { daily: a.wageDay, days: a.birthDays ?? b.supportDays, wage: a.unitPay }
}
export type TopUpInput = { daily: number; days: number; wage: number; partner: string; checked: boolean }
export function confirmTopUp(plan: Plan, input: TopUpInput) {
  if (
    !topUpDraft(plan) ||
    input.checked !== true ||
    !['enough', 'short', 'exception'].includes(input.partner)
  )
    throw Error('同じ子と同じ対象期間について、配偶者と支給の条件を確認してください。')
  const { daily: wageDay, days, wage: unitPay, partner } = input
  if (!Number.isInteger(days) || days < 1 || days > 28)
    throw Error('1回の休業で1日から28日までを指定してください。')
  if (
    !Number.isInteger(wageDay) ||
    wageDay < 1 ||
    wageDay > 10_000_000 ||
    !Number.isInteger(unitPay) ||
    unitPay < 0 ||
    unitPay > 100_000_000
  )
    throw Error('賃金日額と休業中の賃金を円単位で確認してください。')
  const applicability = 'standard'
  const next = enter(
    plan,
    payments,
    { wageDay, birthDays: days, unitPay, applicability },
    { supportDays: days, partner, applicability },
  )
  if (!Number(progress(itemFor(next, 'birthpay').session).decision.values.benefit))
    throw Error(
      '賃金による調整で出生時の給付額は0円です。支援給付の対象日数を確認するため、項目を個別に開いてください。',
    )
  return next
}
export function topUpResult(plan: Plan) {
  if (!linked(plan, payments, 'wageDay')) return
  const a = itemFor(plan, 'birthpay').session,
    b = itemFor(plan, 'supportpay').session
  const base = progress(a).decision.values.benefit
  const extra = progress(b).decision.values.benefit
  const days = a.facts.birthDays
  if (
    typeof base !== 'number' ||
    !base ||
    typeof extra !== 'number' ||
    typeof days !== 'number' ||
    days !== b.facts.supportDays
  )
    return
  return { base, extra, days, total: base + extra }
}
