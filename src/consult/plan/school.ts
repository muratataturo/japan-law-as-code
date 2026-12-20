import { validDate } from '../../engine.ts'
import { progress } from '../dialog.ts'
import { confirm, createPlan, focusTopic, respond, reuse, type Plan } from './index.ts'

function schoolPair(plan: Plan) {
  const ids = plan.items.map((t) => t.session.rule.id)
  return !plan.active && ids.length === 2 && ids.includes('schoolstart') && ids.includes('nurseage')
}
export function schoolDraft(plan: Plan) {
  if (
    !schoolPair(plan) ||
    plan.notices.length ||
    /別の子|別々|兄弟|姉妹|きょうだい|上の子|下の子|それぞれの子|複数|[二2]人/.test(plan.question)
  )
    return
  if (
    !plan.items.every(
      ({ confirmed, origins, session: s }) =>
        !confirmed &&
        !Object.keys(origins).length &&
        !s.last &&
        !s.editing &&
        !s.skipped.length &&
        Object.keys(s.facts).every((k) => k === 'born' && s.proposed.includes(k)),
    )
  )
    return
  const dates = new Set(plan.items.map((t) => t.session.facts.born))
  if (dates.size !== 1) return
  const date = plan.items[0].session.facts.born
  return { born: validDate(date) ? date : '' }
}
// Explicit confirmation links two records. Editing the source date will invalidate the dependent result.
export function schoolConfirm(plan: Plan, born: string, sameChild: boolean) {
  if (!schoolDraft(plan) || !validDate(born) || sameChild !== true)
    throw Error('同じ子の生年月日を確認してください。')
  const ids = plan.items.map((t) => t.session.rule.id)
  const fresh = createPlan('', ids)
  const items = fresh.items.map((item) => ({
    ...item,
    session: { ...item.session, question: plan.question },
  }))
  let next = respond(focusTopic({ ...plan, items }, ids[0]), 'born', born)
  function finish(p: Plan) {
    const { stage, decision } = progress(p.items.find((t) => t.session.rule.id === p.active)!.session)
    if (stage !== 'ready') throw Error(decision.detail)
    return confirm(p)
  }
  next = reuse(focusTopic(finish(next), ids[1]), ids[0])
  return focusTopic(finish(next))
}
export function schoolResult(plan: Plan) {
  if (!schoolPair(plan) || !plan.items.every((t) => t.confirmed)) return
  const first = plan.items.find((t) => t.session.rule.id === 'schoolstart')!.session
  const second = plan.items.find((t) => t.session.rule.id === 'nurseage')!.session
  const born = first.facts.born
  if (!validDate(born) || born !== second.facts.born) return
  const { elementary, middle, end } = progress(first).decision.values
  const cutoff = progress(second).decision.values.end
  if (!validDate(elementary) || !validDate(middle) || !validDate(end) || !validDate(cutoff)) return
  return { born, elementary, middle, end, cutoff }
}
