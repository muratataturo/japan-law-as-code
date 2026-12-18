import { begin, planNotices, proposedComparison } from '../src/consult/plan/index.ts'
import { progress } from '../src/consult/dialog.ts'
import { suggestedGift } from '../src/consult/plan/gift.ts'
import { asksForSum } from '../src/consult/plan/tax-sum.ts'

// These transformations are deterministic. Unchanged strings are omitted.
// This is a check of stability, independent of the hand-written expectations.
const changes: [string, (text: string) => string][] = [
  ['文字を正規化', (s) => s.normalize('NFKC')],
  ['全角に変換', (s) => s.replace(/[A-Za-z0-9,.%!?]/g, (c) => String.fromCharCode(0xfee0 + c.charCodeAt(0)))],
  ['句読点の後に空白', (s) => s.replace(/([。?？、!！])/g, '$1 ').trim()],
  ['句読点の後に改行', (s) => s.replace(/([。?？、!！])/g, '$1\n').trim()],
  ['冒頭に依頼を追加', (s) => '教えてください。' + s],
  ['末尾に挨拶を追加', (s) => s + '　よろしくお願いします。'],
]
export const variantsFormat = 'jp-law-question-variants/v1'
const reader = { begin, planNotices, proposedComparison, suggestedGift, progress, asksForSum }
export type VariantReader = typeof reader
const fields = {
  kind: '案内先',
  topics: 'テーマと順序',
  facts: '入力候補',
  next: '最初に聞き返す項目',
  notices: '注意書き',
  comparison: '年収の比較候補',
  gift: '贈与の金額候補',
  sum: '税額を合計する依頼',
} as const

export function variantInput(text: string, r: VariantReader = reader) {
  const result = r.begin(text)
  if (result.kind !== 'plan') return { kind: result.kind }
  const plan = result.plan
  const topics = plan.items.map((i) => i.session.rule.id)
  const gift = topics.includes('gift')
  return {
    kind: result.kind,
    topics,
    facts: Object.fromEntries(
      plan.items.map(({ session }) => [
        session.rule.id,
        Object.fromEntries(
          Object.keys(session.facts)
            .sort()
            .map((k) => [k, session.facts[k]]),
        ),
      ]),
    ),
    next: plan.items.map((i) => r.progress(i.session).key ?? null),
    notices: r.planNotices(plan),
    comparison: r.proposedComparison(plan) ?? null,
    gift: gift ? (r.suggestedGift(text) ?? null) : null,
    sum: gift && r.asksForSum(text),
  }
}

export function checkVariants(question: string, r: VariantReader = reader) {
  const original = variantInput(question, r)

  const seen = new Set([question])
  const rows = changes.flatMap(([label, transform]) => {
    const text = transform(question)
    if (seen.has(text)) return []
    seen.add(text)
    const result = variantInput(text, r)
    const differences = (Object.keys(fields) as (keyof typeof fields)[])
      .filter((k) => JSON.stringify(original[k]) !== JSON.stringify(result[k]))
      .map((k) => fields[k])
    return [
      {
        label,
        text,
        result,
        differences: original.topics ? differences : ['元の質問でテーマを未検出'],
        match: !!original.topics && !differences.length,
      },
    ]
  })
  return { question, original, rows, matched: rows.filter((t) => t.match).length }
}
