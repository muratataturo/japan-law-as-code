import { rules } from '../../src/registry.ts'
import { begin } from '../../src/consult/plan/index.ts'
import { readRequests, type Initial } from '../../src/consult/plan/requests.ts'

// A candidate offered to the user is not an automatically selected topic.
export type Mode = 'dialog' | 'plan' | 'choice' | 'outside' | 'batch'
export type Observation = { mode: Mode; selected: string[]; suggestions: string[]; parts?: Observation[] }
export type Gold = { id: string; question: string; expected: string[] }
export type Mark = Observation & {
  id: string
  expected: string[]
  exact: boolean
  missed: string[]
  extra: string[]
}
export const supported = new Set([...rules.map((r) => r.id), 'salary'])
export type Reader = typeof begin

// An explicitly supplied reader runs the entire pinned implementation unchanged.
// The current UI opens each independent request and keeps its own session.
export function observe(question: string, start: Reader = begin): Observation {
  if (start !== begin) return observation(start(question))
  const parts = readRequests(question).map((r) => observation(r.initial))
  if (parts.length === 1) return parts[0]
  const selected = [...new Set(parts.flatMap((p) => p.selected))]
  const suggestions = [...new Set(parts.flatMap((p) => p.suggestions))].filter((x) => !selected.includes(x))
  return {
    mode: selected.length ? 'batch' : suggestions.length ? 'choice' : 'outside',
    selected,
    suggestions,
    parts,
  }
}
function observation(result: Initial): Observation {
  if (result.kind === 'choose') {
    const suggestions = result.matches.map((m) => m.id)
    return { mode: suggestions.length ? 'choice' : 'outside', selected: [], suggestions }
  }
  const selected =
    result.kind === 'plan' ? result.plan.items.map((item) => item.session.rule.id) : [result.session.rule.id]
  return { mode: result.kind, selected, suggestions: [] }
}
export function mark(input: Pick<Gold, 'id' | 'expected'>, observed: Observation): Mark {
  const { id, expected } = input
  for (const ids of [expected, observed.selected, observed.suggestions]) {
    if (new Set(ids).size !== ids.length) throw Error('テーマが重複しています。')
  }
  const missed = expected.filter((id) => !observed.selected.includes(id))
  const extra = observed.selected.filter((id) => !expected.includes(id))
  return { id, expected, ...observed, missed, extra, exact: !missed.length && !extra.length }
}
export function parseGoldLines(text: string, allowed = supported): Gold[] {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/)
  const out: Gold[] = []
  const ids = new Set<string>()
  const questions = new Set<string>()
  for (const [pos, s] of lines.entries()) {
    if (!s.trim()) continue
    const fail = (reason: string): never => {
      throw Error(pos + 1 + '行目　' + reason)
    }
    let value: unknown
    try {
      value = JSON.parse(s)
    } catch {
      fail('JSONを確認してください。')
    }
    if (!value || typeof value !== 'object' || Array.isArray(value))
      fail('1行に1件のオブジェクトを指定してください。')
    const row = value as Record<string, unknown>
    if (Object.keys(row).some((k) => !['id', 'question', 'expected'].includes(k)))
      fail('未知の項目があります。')
    if (typeof row.id !== 'string' || !/^[A-Za-z0-9_-]{1,80}$/.test(row.id) || ids.has(row.id))
      fail('重複しない半角のIDを指定してください。')
    if (typeof row.question !== 'string' || !row.question.trim() || row.question.length > 300)
      fail('質問は1〜300文字にしてください。')
    if (
      !Array.isArray(row.expected) ||
      !row.expected.every((id) => typeof id === 'string' && allowed.has(id))
    )
      fail('期待するテーマIDの配列を指定してください。対象外は [] です。')
    const { id, question, expected } = value as Gold
    if (expected.length !== new Set(expected).size) fail('期待するテーマが重複しています。')
    const key = question
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[\p{P}\s]/gu, '')
    if (!key || questions.has(key)) fail('同じ質問が複数回含まれているか、記号だけの質問です。')
    questions.add(key)
    ids.add(id)
    out.push({ id, question, expected })
    if (out.length > 10000) fail('一度に検査できるのは10,000問までです。')
  }
  if (!out.length) throw Error('質問がありません。')
  return out
}

// Raw counts and denominators are the durable record. For display we compute a
// binomial Wilson interval, not a confidence score for a particular question.
export function fraction(n: number, total: number) {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(total) || n < 0 || total < n)
    throw Error('件数を確認してください。')
  return { n, total }
}
export type Fraction = ReturnType<typeof fraction>
export function interval({ n, total }: Fraction) {
  fraction(n, total)
  if (!total) return null
  const z = 1.959963984540054
  const p = n / total
  const center = (p + (z * z) / (2 * total)) / (1 + (z * z) / total)
  const width = (z * Math.sqrt((p * (1 - p) + (z * z) / (4 * total)) / total)) / (1 + (z * z) / total)
  return {
    p,
    low: n === 0 ? 0 : Math.max(0, center - width),
    high: n === total ? 1 : Math.min(1, center + width),
  }
}
export function summarize(rows: Mark[]) {
  const yes = rows.filter((r) => r.expected.length)
  const no = rows.filter((r) => !r.expected.length)
  const multi = yes.filter((r) => r.expected.length > 1)
  const chosen = rows.filter((r) => r.selected.length)
  const found = yes.reduce((n, r) => n + r.expected.length - r.missed.length, 0)
  const wanted = yes.reduce((n, r) => n + r.expected.length, 0)
  const issued = chosen.reduce((n, r) => n + r.selected.length, 0)
  const exact = (r: Mark) => r.exact
  return {
    size: rows.length,
    inScopeExact: fraction(yes.filter(exact).length, yes.length),
    multiExact: fraction(multi.filter(exact).length, multi.length),
    outOfScopeOpened: fraction(no.filter((r) => r.selected.length).length, no.length),
    outOfScopeChoice: fraction(no.filter((r) => r.suggestions.length).length, no.length),
    noCandidate: fraction(no.filter((r) => r.mode === 'outside').length, no.length),
    abstainInScope: fraction(yes.filter((r) => !r.selected.length).length, yes.length),
    recoverable: fraction(
      yes.filter((r) => r.expected.every((id) => r.suggestions.includes(id) || r.selected.includes(id)))
        .length,
      yes.length,
    ),
    coverage: fraction(chosen.length, rows.length),
    exactWhenOpened: fraction(chosen.filter(exact).length, chosen.length),
    topicPrecision: fraction(found, issued),
    topicRecall: fraction(found, wanted),
    topicF1: fraction(found * 2, issued + wanted),
  }
}
export function evaluate(rows: Gold[], start: Reader = begin) {
  const marks = rows.map((row) => mark(row, observe(row.question, start)))
  return { metrics: summarize(marks), rows: marks }
}
