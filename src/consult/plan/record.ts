import { assess, fieldError, type Facts } from '../../engine.ts'
import { digest, issue, type replay } from '../../receipt.ts'
import { getRule, rules } from '../../registry.ts'
import lawLock from '../../../data/sources.lock.json' with { type: 'json' }
import guideLock from '../../../data/salary-sources.lock.json' with { type: 'json' }
import { salary, salaryBreakdown } from '../salary/model.ts'
import { sources } from '../salary/sources.ts'
import type { Origin, Plan } from './index.ts'
import { visitorSummary } from './visitor-summary.ts'
import { compareExpense } from './expense-comparison.ts'
import { sharing } from './share.ts'

const format = 'jp-law-consult/v1'
const ruleFor = (id: string) => (id === 'salary' ? salary : getRule(id))
const sourceIndex = Object.fromEntries(
  Object.entries(sources).map(([key, source]) => {
    const doc = guideLock.documents.find((d) => d.url === source.url.split('#')[0])
    if (!doc) throw Error('給与試算の参考資料が未収録です。')
    return [key, { ...source, sha256: doc.sha256 }]
  }),
)

type Entry = { id: string; facts?: Facts; origins?: Record<string, Origin> }
// The UI projects only submitted data. A question, unresolved fields, drafts,
// candidate labels and the app's undo stack never enter a receipt.
export function confirmedInputs(plan: Plan): Entry[] {
  return plan.items.map(({ session, confirmed, origins }) => {
    const { rule, facts } = session
    if (!confirmed && !(session.last && assess(rule, facts).status === 'review')) return { id: rule.id }
    return { id: rule.id, facts, ...(Object.keys(origins).length ? { origins } : {}) }
  })
}
function object(v: unknown): v is Record<string, unknown> {
  return (
    !!v &&
    typeof v === 'object' &&
    !Array.isArray(v) &&
    [Object.prototype, null].includes(Object.getPrototypeOf(v))
  )
}
function bad(): never {
  throw Error('テーマ、確定した入力と引き継ぎ元を確認してください。')
}

function readEntries(raw: unknown): Entry[] {
  if (!Array.isArray(raw) || !raw.length || raw.length > rules.length + 1) bad()
  const ids = new Set<string>()
  const entries = raw.map((item): Entry => {
    if (!object(item) || typeof item.id !== 'string' || ids.has(item.id)) bad()
    const { id, facts, origins } = item
    const rule = ruleFor(id)
    if (!rule || Object.keys(item).some((k) => !['id', 'facts', 'origins'].includes(k))) bad()
    ids.add(id)
    if (!('facts' in item)) {
      if ('origins' in item) bad()
      return { id }
    }
    if (
      !object(facts) ||
      Object.entries(facts).some(([k, v]) => !Object.hasOwn(rule.fields, k) || fieldError(rule.fields[k], v))
    )
      bad()
    const decision = assess(rule, facts)
    if (!['met', 'unmet', 'calculated', 'review'].includes(decision.status)) bad()
    if ('origins' in item) {
      if (!object(origins) || !Object.keys(origins).length) bad()
      for (const [key, origin] of Object.entries(origins)) {
        if (
          !Object.hasOwn(facts, key) ||
          !object(origin) ||
          Object.keys(origin).length !== 2 ||
          typeof origin.from !== 'string' ||
          !['result', 'answer'].includes(String(origin.kind))
        )
          bad()
        const link = sharing(origin.from, id, facts as Facts)
        if (!link || !link.keys.includes(key) || origin.kind !== link.kind) bad()
      }
    }
    return { id, facts: facts as Facts, ...(origins ? { origins: origins as Record<string, Origin> } : {}) }
  })
  if (!entries.some((e) => e.facts)) bad()
  for (const entry of entries) {
    for (const [key, origin] of Object.entries(entry.origins ?? {})) {
      const source = entries.find((p) => p.id === origin.from)
      if (!source?.facts || source.origins?.[key]) bad()
      const decision = assess(ruleFor(source.id)!, source.facts)
      if (decision.status === 'review') bad()
      const original = origin.kind === 'result' ? decision.values : source.facts
      if (original[key] !== entry.facts![key]) bad()
    }
  }
  return entries
}

async function explain(entry: Entry, engine: string) {
  const { id, facts } = entry
  const rule = ruleFor(id)!
  if (!facts) return { id, name: rule.name, pending: true as const }
  if (id !== 'salary') {
    const receipt = await issue(id, facts, engine)
    return { id, name: rule.name, decision: receipt.record.decision, receipt }
  }
  const decision = assess(salary, facts)
  const estimate = salaryBreakdown(facts)
  return {
    id,
    name: rule.name,
    decision,
    scope: salary.scope,
    references: { checkedOn: guideLock.checkedOn, sources: sourceIndex },
    ...(estimate
      ? {
          estimate,
          income: await issue('income', { taxable: estimate.taxable, applicability: 'standard' }, engine),
        }
      : {}),
  }
}

export async function issueConsult(raw: unknown, engine: string, consult: string) {
  const inputs = readEntries(structuredClone(raw))
  const topics = await Promise.all(inputs.map((entry) => explain(entry, engine)))
  const expense = compareExpense(topics)
  const visitor = visitorSummary(topics, inputs)
  const record = {
    format,
    engine,
    consult,
    ledger: lawLock.provisionsSha256,
    inputs,
    topics,
    ...(expense ? { expense } : {}),
    ...(visitor ? { visitor } : {}),
  }
  return { ...record, sha256: await digest(record) }
}
export type ConsultRecord = Awaited<ReturnType<typeof issueConsult>>
export async function verifyConsult(
  raw: unknown,
  engine: string,
  consult: string,
): Promise<Awaited<ReturnType<typeof replay>>> {
  try {
    if (
      !object(raw) ||
      raw.format !== format ||
      typeof raw.sha256 !== 'string' ||
      typeof raw.engine !== 'string' ||
      typeof raw.consult !== 'string' ||
      typeof raw.ledger !== 'string' ||
      !Array.isArray(raw.topics) ||
      !Array.isArray(raw.inputs)
    )
      return 'invalid'
    const { sha256, ...body } = raw
    if ((await digest(body)) !== sha256) return 'modified'
    if (body.engine !== engine || body.ledger !== lawLock.provisionsSha256 || body.consult !== consult)
      return 'version'
    const expected = await issueConsult(body.inputs, engine, consult)
    return expected.sha256 === sha256 ? 'match' : 'mismatch'
  } catch {
    return 'invalid'
  }
}
