import type { Facts, Status } from '../engine.ts'
export type ExampleKind = 'official' | 'table' | 'case' | 'ordinary' | 'edge' | 'exception' | 'invalid'
export const kindNames: Record<ExampleKind, string> = {
  official: '公的設例',
  table: '公的資料から作成',
  case: '事例を基に再構成',
  ordinary: '通常',
  edge: '境界',
  exception: '例外',
  invalid: '異常入力',
}
export type Source = { title: string; url: string; note: string }
export type Example = {
  id: string
  rule: string
  title: string
  kind: ExampleKind
  facts: Facts
  status: Status
  expected: Facts
  /** Results which must be absent, even if all positive assertions match. */
  absent?: string[]
  source?: Source
}
export function example(
  rule: string,
  id: string,
  title: string,
  kind: ExampleKind,
  facts: Facts,
  status: Status,
  expected: Facts = {},
  source?: Source,
): Example {
  return { id: rule + '-' + id, rule, title, kind, facts, status, expected, ...(source ? { source } : {}) }
}
