import assert from 'node:assert/strict'
import plan from './plan.json' with { type: 'json' }

export type ArticleRef = { key: string; num: string; paragraphs: readonly { text: string }[] }
export function articleId(article: Pick<ArticleRef, 'key' | 'num'>) {
  return article.key + '/' + article.num
}
export function literal(raw: string) {
  return raw
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '')
}

// Move each end by one Unicode code point, even in an astral-plane ideograph.
// Paragraphs are independent. Do not construct a hit by joining two clauses
// from different paragraphs or by combining an act name with the provision.
export function* windows(raw: string) {
  const text = literal(raw)
  let first = 0,
    end = 0
  const width = (i: number) => (text.codePointAt(i)! > 0xffff ? 2 : 1)
  for (let i = 0; i < plan.window - 1; i++) {
    if (end === text.length) return
    end += width(end)
  }
  while (end < text.length) {
    end += width(end)
    yield text.slice(first, end)
    first += width(first)
  }
}

// Only the scorer receives the supplied context. Build the gold once on the
// expanded corpus so that both corpus sizes are assessed against the same keys.
export function referenceSet(contexts: readonly string[], corpus: Iterable<ArticleRef>) {
  const wanted = new Map<string, string | null>()
  for (const s of contexts) for (const w of windows(s)) wanted.set(w, null)
  const seen = new Set<string>()
  for (const article of corpus) {
    const ref = articleId(article)
    assert.ok(!seen.has(ref), '条の識別子が重複しています。')
    seen.add(ref)
    for (const p of article.paragraphs) {
      for (const w of windows(p.text)) {
        const previous = wanted.get(w)
        if (previous === null) wanted.set(w, ref)
        else if (previous !== undefined && previous !== ref && previous !== '') wanted.set(w, '')
      }
    }
  }
  return contexts.map((s) => {
    const refs = new Set<string>()
    for (const w of windows(s)) {
      const hit = wanted.get(w)
      if (hit) refs.add(hit)
    }
    return [...refs].sort()
  })
}

export function scoreMatches(references: readonly string[][], rankings: readonly string[][]) {
  assert.equal(references.length, rankings.length)
  const rows = references.map((gold, i) => {
    const found = rankings[i]
    assert.equal(gold.length, new Set(gold).size)
    assert.ok(found.length <= 5)
    assert.equal(found.length, new Set(found).size)
    const first = found.findIndex((s) => gold.includes(s))
    const hits = found.filter((s) => gold.includes(s)).length
    return { rank: first === -1 ? null : first + 1, hits }
  })
  const all = rows.length,
    covered = references.filter((r) => r.length).length
  const top1 = rows.filter((r) => r.rank === 1).length
  const top5 = rows.filter((r) => r.rank !== null).length
  const returned = rankings.filter((r) => r.length).length
  const available = references.reduce((sum, r) => sum + r.length, 0)
  const retrieved = rankings.reduce((sum, r) => sum + r.length, 0)
  const matched = rows.reduce((sum, r) => sum + r.hits, 0)
  return { all, covered, returned, top1, top5, available, retrieved, matched }
}
