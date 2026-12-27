import { licenceEvidence } from './rules/lic-fine.ts'
import { phoneEvidence } from './rules/phone-fine.ts'
import { offenceEvidence } from './rules/offences.ts'
import { speedEvidence } from './rules/velocity.ts'
import { decide, getRule } from './registry.ts'
import { cite } from './source.ts'
import { examples } from './examples/index.ts'
import lock from '../data/sources.lock.json' with { type: 'json' }

// The receipt is deterministic for JSON data. Deliberately omit wall clock and device identifiers.
function canonical(data: unknown, depth = 0): string {
  if (depth > 32) throw new Error('JSON の階層が深すぎます。')
  if (data === null || typeof data === 'boolean' || typeof data === 'string') return JSON.stringify(data)
  if (typeof data === 'number' && Number.isFinite(data)) return JSON.stringify(data)
  if (Array.isArray(data)) return '[' + data.map((x) => canonical(x, depth + 1)).join(',') + ']'
  if (typeof data === 'object')
    return (
      '{' +
      Object.keys(data)
        .sort()
        .map(
          (key) => JSON.stringify(key) + ':' + canonical((data as Record<string, unknown>)[key], depth + 1),
        )
        .join(',') +
      '}'
    )
  throw new Error('JSON として記録できない値です。')
}
export async function digest(data: unknown) {
  const bytes = new TextEncoder().encode(canonical(data))
  const value = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(value), (x) => x.toString(16).padStart(2, '0')).join('')
}
export async function issue(id: string, facts: unknown, engine: string, sampleId?: string) {
  if (!getRule(id)) throw new Error('未収録のルールです。')
  const example = sampleId === undefined ? undefined : examples.find((e) => e.id === sampleId)
  if (
    sampleId !== undefined &&
    (!example || example.rule !== id || canonical(example.facts) !== canonical(facts))
  )
    throw Error('事例のルールまたは入力が一致しません。')
  const decision = decide(id, facts)
  const schedule =
    speedEvidence(decision, facts) ??
    offenceEvidence(decision, facts) ??
    phoneEvidence(decision, facts) ??
    licenceEvidence(decision, facts)
  const record = {
    format: 'jp-law-receipt/v1',
    engine,
    ledger: lock.provisionsSha256,
    facts,
    ...(example ? { example: structuredClone(example) } : {}),
    decision,
    scope: getRule(id)!.scope,
    citations: decision.refs.map(cite),
    ...(schedule ? { schedule } : {}),
    reading: getRule(id)!.reading ?? [],
  }
  return { record, sha256: await digest(record) }
}
export type Receipt = Awaited<ReturnType<typeof issue>>
export async function replay(raw: unknown, engine: string) {
  try {
    const { record, sha256 } = raw as Receipt
    if (record.format !== 'jp-law-receipt/v1' || !getRule(record.decision.rule)) return 'invalid'
    if ((await digest(record)) !== sha256) return 'modified'
    if (record.engine !== engine || record.ledger !== lock.provisionsSha256) return 'version'
    const expected = await issue(record.decision.rule, record.facts, engine, record.example?.id)
    return canonical(raw) === canonical(expected) ? 'match' : 'mismatch'
  } catch {
    return 'invalid'
  }
}
export const replayLabels = {
  match: '入力から再計算し、根拠・判定・ハッシュが一致しました。',
  version: '判定コードまたは法源の版が異なります。元の版で照合してください。',
  modified: '保存されたハッシュと内容が一致しません。',
  mismatch: '再計算した判定・根拠・設例のいずれかと記録が一致しません。',
  invalid: 'このファイルは検証可能な判定ログではありません。',
}
