import matrix from '../checks/matrix.json' with { type: 'json' }
import { verifyLinked } from './consult/plan/family-record.ts'
import { trafficFormat, verifyTraffic } from './traffic-record.ts'
import { digest, issue, replay } from './receipt.ts'
import type { Generated } from '../checks/generate.ts'
import { shapeFor } from './shape.ts'

export { maxLogBytes } from './log-file.ts'
export type ReplayResult = Awaited<ReturnType<typeof replay>>
export type CheckLog = Awaited<ReturnType<typeof createCheck>>
export type LoadRow = (rule: string, index: number) => Promise<Generated>
export function checkMeta(rule: string) {
  return matrix.results.find((item) => item.rule === rule)
}
function checkedMeta(rule: string, index: number) {
  const meta = checkMeta(rule)
  if (!meta || !Number.isSafeInteger(index) || index < 1 || index > meta.rows)
    throw Error('検査行の範囲外です。')
  return meta
}
export async function createCheck(rule: string, index: number, input: Generated, engine: string) {
  const { method, sequenceHash } = checkedMeta(rule, index)
  const body = {
    format: 'jp-law-check/v1' as const,
    probe: {
      rule,
      index,
      method,
      sequenceHash,
      scenariosHash: matrix.scenariosHash,
      expected: { status: input.status, values: input.expected },
    },
    receipt: await issue(rule, input.facts, engine),
  }
  return { ...body, sha256: await digest(body) }
}
async function regenerate(rule: string, index: number) {
  const { generatedRow } = await import('../checks/generate.ts')
  return generatedRow(rule, index, shapeFor(rule))
}
// The external hash covers the target as well as the underlying decision. A user
// can recompute hashes, so independently regenerate the row with the published code.
export async function verifyCheck(
  raw: unknown,
  engine: string,
  load: LoadRow = regenerate,
): Promise<ReplayResult> {
  try {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return 'invalid'
    const { sha256, ...body } = raw as CheckLog
    if (body.format !== 'jp-law-check/v1' || !body.probe || !body.receipt || typeof sha256 !== 'string')
      return 'invalid'
    if ((await digest(body)) !== sha256) return 'modified'
    const { rule, index, sequenceHash, scenariosHash } = body.probe
    const meta = checkMeta(rule)
    if (!meta || !Number.isSafeInteger(index) || index < 1) return 'invalid'
    if (scenariosHash !== matrix.scenariosHash || sequenceHash !== meta.sequenceHash) return 'version'
    if (index > meta.rows) return 'invalid'
    const decisionReplay = await replay(body.receipt, engine)
    if (decisionReplay !== 'match') return decisionReplay
    const input = await load(rule, index)
    const current = await createCheck(rule, index, input, engine)
    const d = current.receipt.record.decision
    if (
      current.sha256 !== sha256 ||
      d.status !== input.status ||
      Object.entries(input.expected).some(([k, v]) => d.values[k] !== v)
    )
      return 'mismatch'
    return 'match'
  } catch {
    return 'invalid'
  }
}

export async function verifyFile(
  raw: unknown,
  engine: string,
  load?: LoadRow,
  consult?: string,
): Promise<{ kind: 'receipt' | 'check' | 'review' | 'consult' | 'traffic'; result: ReplayResult }> {
  if (raw !== null && typeof raw === 'object' && !Array.isArray(raw)) {
    if ('format' in raw && raw.format === trafficFormat)
      return { kind: 'traffic', result: await verifyTraffic(raw) }
    if ('format' in raw && raw.format === 'jp-law-consult/v1')
      return { kind: 'consult', result: consult ? await verifyLinked(raw, engine, consult) : 'invalid' }
    if ('format' in raw || 'probe' in raw)
      return { kind: 'check' as const, result: await verifyCheck(raw, engine, load) }
    if ('receipt' in raw) {
      if (Object.keys(raw).some((k) => !['at', 'commit', 'review', 'receipt'].includes(k)))
        return { kind: 'review' as const, result: 'invalid' as const }
      return { kind: 'review' as const, result: await replay(raw.receipt, engine) }
    }
  }
  return { kind: 'receipt' as const, result: await replay(raw, engine) }
}
export const checkMessages: Record<ReplayResult, string> = {
  match: '検査行を再生成し、入力・期待値・判定・根拠・ハッシュが一致しました。',
  modified: '検査ログの内容と保存されたハッシュが一致しません。',
  version: '検査の生成順、コードまたは法源の版が異なります。元の版で照合してください。',
  mismatch: '検査行・期待値・判定・根拠のいずれかが再生成した内容と異なります。',
  invalid: 'このファイルは検証可能な検査ログではありません。',
}
