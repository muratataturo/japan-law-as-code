import { examples } from './examples/index.ts'
import type { Example } from './examples/types.ts'
import type { Receipt } from './receipt.ts'
import { replay, replayLabels } from './receipt.ts'
import matrix from '../checks/matrix.json' with { type: 'json' }
import { asOf } from './source.ts'

export const publicMessages = {
  ...replayLabels,
  case: '公開ログの事例 ID が一致しません。',
  expectation: '再計算した判定と事例の期待値が一致しません。',
  unavailable: 'ログを取得できませんでした。',
}
export type PublicStatus = keyof typeof publicMessages
export type LogCheck = { id: string; rule: string; result: PublicStatus; sha256?: string }
export const receiptPath = (id: string) => 'data/receipts/' + id + '.json'
type Read = (sample: Example) => Promise<unknown>
export async function checkPublication(sample: Example, raw: unknown, engine: string): Promise<LogCheck> {
  const { id, rule } = sample
  const result = await replay(raw, engine)
  if (result !== 'match') return { id, rule, result }
  const r = raw as Receipt
  const { decision, example } = r.record
  if (example?.id !== id || decision.rule !== rule) return { id, rule, result: 'case' }
  if (
    decision.status !== sample.status ||
    Object.entries(sample.expected).some(([key, v]) => decision.values[key] !== v)
  )
    return { id, rule, result: 'expectation' }
  return { id, rule, result: 'match', sha256: r.sha256 }
}
export async function checkAll({
  engine,
  read,
  signal,
  onResult,
}: {
  engine: string
  read: Read
  signal?: AbortSignal
  onResult?: (row: LogCheck) => void
}) {
  let next = 0
  const checks: LogCheck[] = []
  async function worker() {
    while (next < examples.length) {
      signal?.throwIfAborted()
      const index = next++,
        sample = examples[index]
      let raw: unknown
      try {
        raw = await read(sample)
      } catch (e) {
        signal?.throwIfAborted()
        const row: LogCheck = {
          id: sample.id,
          rule: sample.rule,
          result: e instanceof SyntaxError ? 'invalid' : 'unavailable',
        }
        checks[index] = row
        onResult?.(row)
        continue
      }
      const row = await checkPublication(sample, raw, engine)
      signal?.throwIfAborted()
      checks[index] = row
      onResult?.(row)
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker))
  signal?.throwIfAborted()
  return summarize(checks, engine)
}
// The order and separators match the CLI matrix generator. An unavailable
// or mismatched file is never substituted with a locally generated record.
export async function summarize(checks: LogCheck[], engine: string) {
  const matched = checks.filter((x) => x.result === 'match').length
  const complete =
    checks.length === examples.length &&
    matched === checks.length &&
    checks.every(
      (row, i) =>
        row.id === examples[i].id &&
        row.rule === examples[i].rule &&
        row.sha256 &&
        /^[a-f0-9]{64}$/.test(row.sha256),
    )
  let digest: string | null = null
  if (complete) {
    const bytes = new TextEncoder().encode(checks.map((r) => r.id + ' ' + r.sha256 + '\n').join(''))
    const hash = await crypto.subtle.digest('SHA-256', bytes)
    digest = Array.from(new Uint8Array(hash), (n) => n.toString(16).padStart(2, '0')).join('')
  }
  const ok =
    complete &&
    matrix.examples === checks.length &&
    engine === matrix.engineId &&
    matrix.exampleDigest === digest
  return {
    format: 'jp-law-audit/v1',
    asOf,
    engine,
    ok,
    total: examples.length,
    matched,
    expectedDigest: matrix.exampleDigest,
    digest,
    checks,
  }
}
export type PublicationReport = Awaited<ReturnType<typeof checkAll>>
