import { confirm, focusTopic, itemFor, respond, type Plan } from './index.ts'

const pairs = ['lifeallowance', 'deathpay'] as const
export function benefitParts(plan: Plan) {
  if (
    plan.items.length !== pairs.length ||
    !pairs.every((id) => plan.items.some((item) => item.session.rule.id === id))
  )
    return
  const parts = pairs.map((id) => itemFor(plan, id))
  if (parts.some(({ session }) => session.question !== plan.question)) return
  return parts
}

// Only offer the fast path for two separate labelled yen amounts and the
// same explicitly named heir count. One missing or risky detail keeps the two
// independent interviews. No legal qualification is inferred from the wording.
export function canConfirmBenefits(plan: Plan) {
  const parts = benefitParts(plan)
  if (
    !parts ||
    plan.active ||
    plan.notices.length ||
    /放棄|相続人以外|混在|別々の相続|受取人は別|支給未定|複数の被相続人|後妻|内縁|除外|相続権|負担割合|一部のみ|もらえな|受け取れな/.test(
      plan.question,
    )
  )
    return false
  return parts.every(({ confirmed, session, origins }) => {
    const { facts, proposed, last, editing, skipped } = session
    return (
      !confirmed &&
      !last &&
      !editing &&
      !skipped.length &&
      !Object.keys(origins).length &&
      proposed.length === 2 &&
      proposed.includes('count') &&
      proposed.includes('received') &&
      Object.keys(facts).length === 2 &&
      typeof facts.count === 'number' &&
      facts.count > 0 &&
      facts.count === parts[0].session.facts.count &&
      typeof facts.received === 'number'
    )
  })
}
export function confirmBenefits(plan: Plan, accepted: { heirs: boolean; life: boolean; pay: boolean }) {
  if (!canConfirmBenefits(plan) || accepted.heirs !== true || accepted.life !== true || accepted.pay !== true)
    throw Error('人数・受取人とそれぞれの金額の条件を確認してください。')
  let next = plan
  for (const id of pairs) {
    next = focusTopic(next, id)
    next = respond(next, 'recipients', 'heirs')
    next = respond(next, 'applicability', 'standard')
    next = confirm(next)
  }
  return focusTopic(next)
}
