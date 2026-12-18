import { fieldError, type Facts, type Scalar } from '../../engine.ts'
import { answer, ask, progress, type Dialog } from '../dialog.ts'
import { draft } from './facts.ts'
import { topicsFor, topicRule } from './topics.ts'
import { ceiling } from '../salary/tax.ts'
import { salaryScopeWarnings, salaryWarnings } from './salary-input.ts'

export type Origin = { from: string; kind: 'answer' | 'result' }
export type Part = {
  session: Dialog
  confirmed: boolean
  origins: Record<string, Origin>
}
export type Plan = {
  question: string
  items: Part[]
  notices: string[]
  active?: string
}
export const isComplete = (p: Part) => p.confirmed || progress(p.session).stage === 'review'
const idOf = (p: Part) => p.session.rule.id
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
  const { topics, notices } = topicsFor(text)
  const ids = topics.map((t) => t.id)
  if (ids.length > 1 || ids.includes('salary') || (notices.length && ids.length)) {
    return { kind: 'plan' as const, plan: createPlan(text, ids, notices) }
  }
  const one = ask(text)
  if (ids.length === 1 && one.kind === 'choose' && one.matches.filter((m) => m.direct).length > 1) {
    return { kind: 'dialog' as const, session: draft(ids[0], text, ids) }
  }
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

// Only these fields can be offered for explicit reuse. Same spelling alone (applicability,
// taxable, kind, period, months, rate, ...) never means the same thing.
const shared: [string, string, string[], string][] = [
  ['appeal', 'suit', ['made', 'learned'], '同じ処分について確認する場合'],
  [
    'inheritance',
    'estate',
    ['spouse', 'children', 'grandchildren', 'ancestors', 'full', 'half'],
    '相続人の範囲と人数が同じ場合',
  ],
  ['interest', 'damages', ['principal'], '同じ貸付の元本を比べる場合'],
  ['adult', 'election', ['born'], '同じ人について確認する場合'],
  ['quorum', 'repass', ['seats', 'present'], '同じ衆議院の会議について確認する場合'],
]

export type Offer = Origin & { facts: Facts; condition: string }

export function offers(plan: Plan): Offer[] {
  const target = itemFor(plan)
  if (target.confirmed || target.session.editing || progress(target.session).stage !== 'question') return []
  const dest = idOf(target)
  const eligible: Offer[] = []
  for (const source of plan.items) {
    const from = idOf(source)
    if (from === dest || !source.confirmed) continue
    const grant = from === 'leave' && dest === 'designation'
    const mapping = shared.find(([a, b]) => (a === from && b === dest) || (b === from && a === dest))
    if (!mapping && !grant) continue
    const record = grant ? progress(source.session).decision.values : source.session.facts
    const keys = grant ? ['grant'] : mapping![2]
    const current = target.session.facts
    if (keys.some((k) => k in current && record[k] !== current[k])) continue
    const facts: Facts = {}
    for (const k of keys) {
      const value = record[k]
      if (k in current || k in source.origins || value === undefined || target.session.skipped.includes(k))
        continue
      if (!fieldError(target.session.rule.fields[k], value)) facts[k] = value
    }
    if (Object.keys(facts).length)
      eligible.push({
        from,
        kind: grant ? 'result' : 'answer',
        facts,
        condition: grant ? '同じ基準日に新たに付与された日数を使う場合' : mapping![3],
      })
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

function unlink(plan: Plan, from: string): Plan {
  // Answer links can never be re-exported by offers(). Invalidate the accepted group as
  // one unit if its source is edited. Keep explicitly overwritten answers independent.
  const items = plan.items.map((item) => {
    const paths = Object.entries(item.origins).filter(([, link]) => link.from === from)
    if (!paths.length) return item
    const facts = { ...item.session.facts }
    const origins = { ...item.origins }
    for (const [key] of paths) {
      delete facts[key]
      delete origins[key]
    }
    return {
      session: { ...item.session, facts, last: undefined, editing: undefined },
      origins,
      confirmed: false,
    }
  })
  return { ...plan, items }
}

export function removeTopic(plan: Plan, id: string): Plan {
  itemFor(plan, id)
  if (plan.items.length <= 1) throw Error('少なくとも1つのテーマが必要です。')
  const items = unlink(plan, id).items.filter((p) => idOf(p) !== id)
  return { ...plan, items, active: undefined }
}

export function respond(plan: Plan, key: string, value?: Scalar): Plan {
  const item = itemFor(plan)
  const session = answer(item.session, key, value)
  const origins = { ...item.origins }
  delete origins[key]
  const changed = replace(plan, { session, origins, confirmed: false })
  return unlink(changed, idOf(item))
}

export function confirm(plan: Plan): Plan {
  const item = itemFor(plan)
  if (progress(item.session).stage !== 'ready') throw Error('必要な項目を確認してから判定してください。')
  return replace(plan, { ...item, confirmed: true })
}

export function editFact(plan: Plan, key: string): Plan {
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
    salaryScopeWarnings(plan.question).length === 0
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
