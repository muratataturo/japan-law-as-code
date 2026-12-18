import { digest, issue, replay, type Receipt } from './receipt.ts'
import { getRule } from './registry.ts'
import { statusNames, type Facts, type Scalar } from './engine.ts'

function simple(x: unknown): x is Facts {
  return (
    !!x &&
    typeof x === 'object' &&
    !Array.isArray(x) &&
    Object.values(x).every((v) => typeof v === 'string' || (typeof v === 'number' && Number.isFinite(v)))
  )
}
function value(f: Facts, k: string): Scalar | null {
  return Object.hasOwn(f, k) ? f[k] : null
}

// A version warning is never upgraded to a successful replay. Compute anew from
// only the recorded facts and rule ID. Do not inherit example IDs or review data.
export async function compareVersions(raw: unknown, engine: string) {
  if ((await replay(raw, engine)) !== 'version') throw Error('旧版の判定ログだけを比較できます。')
  const previous = raw as Receipt
  const { decision: old, facts, citations, scope } = previous.record
  const rule = getRule(old.rule)
  if (
    !rule ||
    !simple(facts) ||
    typeof old.rule !== 'string' ||
    Object.keys(facts).some((k) => !Object.hasOwn(rule.fields, k)) ||
    !simple(old.values) ||
    typeof previous.record.engine !== 'string' ||
    typeof previous.record.ledger !== 'string' ||
    typeof old.asOf !== 'string' ||
    typeof old.status !== 'string' ||
    !Object.hasOwn(statusNames, old.status) ||
    typeof old.headline !== 'string' ||
    typeof old.detail !== 'string' ||
    typeof scope !== 'string' ||
    !Array.isArray(old.steps) ||
    !old.steps.every(
      (s) =>
        typeof s?.label === 'string' &&
        typeof s.detail === 'string' &&
        Array.isArray(s.refs) &&
        s.refs.every((r) => typeof r === 'string'),
    ) ||
    (old.fieldsToCheck !== undefined &&
      (!Array.isArray(old.fieldsToCheck) || !old.fieldsToCheck.every((t) => typeof t === 'string'))) ||
    !Array.isArray(old.issues) ||
    !old.issues.every((t) => typeof t === 'string') ||
    !Array.isArray(citations) ||
    !citations.every(
      (c) => typeof c?.key === 'string' && typeof c.label === 'string' && typeof c.sha256 === 'string',
    )
  )
    throw Error('現在の項目と対応付けられない記録です。保存時の版でご確認ください。')
  const current = await issue(rule.id, facts, engine)
  const next = current.record.decision
  const keys = new Set([...Object.keys(old.values), ...Object.keys(next.values)])
  const values = [...keys].sort().flatMap((k) => {
    const before = value(old.values, k),
      after = value(next.values, k)
    return before === after ? [] : [{ key: k, before, after }]
  })
  const changes = {
    status: old.status !== next.status,
    values: values.length > 0,
    wording:
      old.headline !== next.headline ||
      old.detail !== next.detail ||
      (await digest([old.steps, old.issues, old.fieldsToCheck ?? []])) !==
        (await digest([next.steps, next.issues, next.fieldsToCheck ?? []])),
    scope: scope !== current.record.scope,
    asOf: old.asOf !== next.asOf,
    citations: (await digest(citations)) !== (await digest(current.record.citations)),
  }
  return {
    result: 'version' as const,
    rule: rule.id,
    savedHash: previous.sha256,
    saved: {
      engine: previous.record.engine,
      ledger: previous.record.ledger,
      asOf: old.asOf,
      scope,
      status: old.status,
      headline: old.headline,
      detail: old.detail,
      steps: old.steps.map(({ label, detail, refs }) => ({ label, detail, refs })),
      issues: old.issues,
      fieldsToCheck: old.fieldsToCheck ?? [],
    },
    changes,
    values,
    previousCitations: citations.map((c) => ({ key: c.key, label: c.label, sha256: c.sha256 })),
    current,
  }
}
export type VersionComparison = Awaited<ReturnType<typeof compareVersions>>
