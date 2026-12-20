import { literal, articleId, type ArticleRef } from './gold.ts'
import plan from './plan.json' with { type: 'json' }

// Question-only input in source order. No labels, options or answers.
export const queryText = (s: string) => Array.from(s).slice(0, plan.queryChars).join('')

function* pairs(raw: string) {
  const chars = Array.from(literal(raw))
  for (let i = 1; i < chars.length; i++) yield chars[i - 1] + chars[i]
}
type Document = { ref: string; size: number; frequency: Map<string, number> }
// Limit stored postings to query terms. Each document length and each term's
// document frequency are still calculated over the entire corpus.
export function bigramBaseline(questions: readonly string[], articles: Iterable<ArticleRef>) {
  const inputs = questions.map((s) => [...new Set(pairs(queryText(s)))].sort())
  const count = new Map(inputs.flat().map((term) => [term, 0]))
  const docs: Document[] = []
  let total = 0
  for (const article of articles) {
    const frequency = new Map<string, number>()
    let size = 0
    for (const p of article.paragraphs)
      for (const word of pairs(p.text)) {
        size++
        if (count.has(word)) frequency.set(word, 1 + (frequency.get(word) ?? 0))
      }
    for (const word of frequency.keys()) count.set(word, count.get(word)! + 1)
    docs.push({ ref: articleId(article), size, frequency })
    total += size
  }
  const avg = total / docs.length || 1
  const idf = new Map(
    [...count].map(([word, n]) => [word, Math.log(1 + (docs.length - n + 0.5) / (n + 0.5))]),
  )
  const k = 1.2,
    b = 0.75
  return inputs.map((terms) =>
    docs
      .map(({ ref, size, frequency }) => {
        let sum = 0
        const bias = k * (1 - b + (b * size) / avg)
        for (const term of terms) {
          const tf = frequency.get(term)
          if (tf) sum += (idf.get(term)! * (k + 1) * tf) / (bias + tf)
        }
        return { ref, score: Math.round(sum * 1_000_000) }
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || (a.ref < b.ref ? -1 : a.ref > b.ref ? 1 : 0))
      .slice(0, 5)
      .map((x) => x.ref),
  )
}
