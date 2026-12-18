import { assess, fieldError, type Facts, type Rule, type Scalar } from '../engine.ts'
import { getRule } from '../registry.ts'
import { route, suggestions } from '../router/index.ts'
import { unambiguousText } from '../router/inputs.ts'
import { smallNumbers } from './reply.ts'

export type Dialog = {
  rule: Rule
  question: string
  facts: Facts
  proposed: string[]
  skipped: string[]
  editing?: string
  last?: string
}

function hours(text: string) {
  // Accept "8時間働いた" and "45分の休憩" in addition to explicitly labelled durations.
  // Keep qualifiers intact so the existing range, negation and ambiguity checks still run.
  if (
    /拘束|休憩含|分込み|時間込み|引い|含め|うち|毎週|週に|1週間|交代|時から|時間外|残業|交替|[.．]\d|短縮/.test(
      text,
    )
  )
    return text
  return smallNumbers(text)
    .replace(
      /(^|今日|昨日|[はがにでを、。!?,])(\d+時間(?:半|\d+分)?|\d+分)(?:だけ)?(?:働|労働|勤務)/g,
      '$1実働$2',
    )
    .replace(/(^|[はがにでを、。!?,てと])(\d+時間(?:半|\d+分)?|\d+分)の?休憩/g, '$1休憩$2')
    .replace(/(?:昼休み|休けい|休み時間)/g, '休憩')
}
function workplace(rule: Rule, s: string) {
  const f = rule.fields.prefecture
  if (f?.type !== 'choice' || /在住|自宅|転勤|派遣|引越|引っ越|本社|出張|住所|通勤/.test(s)) return
  const names = new Map<string, string>()
  for (const place of Object.keys(f.choices)) {
    names.set(place, place)
    names.set(place.replace(/[都府県]$/, ''), place)
  }
  // Match the longest place at each position. 東京都 must not also match 京都.
  const all = new RegExp([...names.keys()].sort((a, b) => b.length - a.length).join('|'), 'g')
  const found = [...s.matchAll(all)]
  if (found.length !== 1) return
  const [m] = found
  const before = s.slice(0, m.index)
  const after = s.slice(m.index! + m[0].length)
  if (
    /(?:勤務地|勤務先)(?:は|が|:)?$/.test(before) ||
    /^(?:で(?:働|勤務|アルバイト|バイト|パート|時給)|の(?:最賃|最低賃金))/.test(after)
  )
    return names.get(m[0])
}

// Initial values remain visible, removable proposals. No assumptions about legal scope.
export function proposals(rule: Rule, question: string): Facts {
  const s = unambiguousText(question)
  if (!s) return {}
  const facts = suggestions(rule.id, rule.id === 'break' ? hours(s) : s)
  if (rule.id === 'wage') {
    const place = workplace(rule, s)
    if (place) facts.prefecture = place
  }
  return facts
}

export function start(rule: Rule, question = '', previous?: Facts): Dialog {
  const facts = previous ? { ...previous } : proposals(rule, question)
  return { rule, question, facts, proposed: previous ? [] : Object.keys(facts), skipped: [] }
}

export function ask(question: string) {
  const text = question.trim()
  const { state, matches } = route(text)
  if (state === 'candidate') return { kind: 'dialog' as const, session: start(getRule(matches[0].id)!, text) }
  return { kind: 'choose' as const, question: text, matches }
}

// Ask for the unit before the amount. A documented early hold must not solicit more personal data.
const priority: Record<string, string[]> = {
  period: ['event', 'start', 'unit'],
  'mail-return': ['terms'],
  cooling: ['method', 'applicability'],
  cancellation: ['applicability'],
  'consumer-delay': ['applicability'],
}
export function progress(session: Dialog) {
  const { rule, facts, skipped, editing } = session
  const decision = assess(rule, facts)
  const fields = decision.fieldsToCheck ?? []
  const pending = fields.filter((k) => !skipped.includes(k))
  const preferred = priority[rule.id]?.find((k) => pending.includes(k))
  const key = editing ?? (decision.status === 'invalid' ? fields[0] : (preferred ?? pending[0]))
  const stage = key
    ? 'question'
    : decision.status === 'missing'
      ? 'paused'
      : decision.status === 'review'
        ? 'review'
        : 'ready'
  return { key, stage, decision }
}

const dependent: Record<string, Record<string, string>> = {
  leave: { period: 'days' },
  period: { unit: 'amount' },
  registry: { event: 'on' },
}

// Skipping removes a proposed/old value. It never means zero, false or ordinary applicability.
export function answer(session: Dialog, key: string, value?: Scalar): Dialog {
  const { rule } = session
  if (!Object.hasOwn(rule.fields, key)) throw Error('Unknown field')
  if (value !== undefined && fieldError(rule.fields[key], value)) throw Error('Invalid answer')
  const facts = { ...session.facts }
  const discard = new Set([key])
  const depends = dependent[rule.id]?.[key]
  if (depends && facts[key] !== value) {
    discard.add(depends)
    delete facts[depends]
  }
  if (value === undefined) delete facts[key]
  else facts[key] = value
  const skipped = session.skipped.filter((k) => !discard.has(k))
  if (value === undefined) skipped.push(key)
  return {
    ...session,
    facts,
    proposed: session.proposed.filter((k) => !discard.has(k)),
    skipped,
    editing: undefined,
    last: key,
  }
}
