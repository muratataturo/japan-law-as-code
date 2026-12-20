import assert from 'node:assert/strict'
import { articleId, windows, type ArticleRef } from './gold.ts'
import { sha } from './material.ts'
import { type LookupRow } from './report.ts'

type Position = { ref: string; paragraph: number; offset: number }
export type Witness = Position & { contextOffset: number; sha256: string }
export type WitnessRow = { id: string; matches: Witness[] }

// Reconstruct one location per frozen reference independently of the ranks.
// The first matching window in the source passage and the earliest occurrence
// within its unique article are stable even if other articles are reordered.
export function witnesses(rows: LookupRow[], contexts: string[], corpus: Iterable<ArticleRef>): WitnessRow[] {
  assert.equal(rows.length, contexts.length)
  const unique = new Map<string, Position | false | undefined>()
  for (const context of contexts) for (const w of windows(context)) unique.set(w, undefined)
  for (const article of corpus) {
    const ref = articleId(article)
    for (const [i, p] of article.paragraphs.entries()) {
      let offset = 0
      for (const w of windows(p.text)) {
        if (unique.has(w)) {
          const item = unique.get(w)
          if (item === undefined) unique.set(w, { ref, paragraph: i + 1, offset })
          else if (item && item.ref !== ref) unique.set(w, false)
        }
        offset++
      }
    }
  }
  return rows.map((row, i) => {
    const found = new Map<string, Witness>()
    let contextOffset = 0
    for (const w of windows(contexts[i])) {
      const p = unique.get(w)
      if (p && !found.has(p.ref)) found.set(p.ref, { ...p, contextOffset, sha256: sha(w) })
      contextOffset++
    }
    assert.deepEqual([...found.keys()].sort(), row.references, row.id)
    return { id: row.id, matches: row.references.map((ref) => found.get(ref)!) }
  })
}
