// Limit each browser context's lifetime as the catalog expands. Each entry
// belongs to one contiguous interval. Put the interval in Playwright's test
// title so a failure can be rerun directly with --grep.
export function* batches<T>(rows: readonly T[], size: number) {
  if (!Number.isSafeInteger(size) || size <= 0 || !rows.length)
    throw Error('分割対象か件数を確認してください。')
  for (let i = 0; i < rows.length; i += size) {
    const slice = rows.slice(i, i + size)
    yield { rows: slice, range: `（${i + 1}〜${i + slice.length} / ${rows.length}）` }
  }
}

// Batch the comparisons, not the input rows. A single rule may have
// thousands of pairs, including pairs across boundaries in the catalogue.
export function sameRulePairs<T extends { rule: string }>(examples: readonly T[]) {
  const byRule = new Map<string, T[]>()
  for (const e of examples) {
    if (!byRule.has(e.rule)) byRule.set(e.rule, [])
    byRule.get(e.rule)!.push(e)
  }
  const pairs: [T, T][] = []
  for (const rows of byRule.values()) {
    for (const [i, fixed] of rows.entries())
      for (const current of rows.slice(i + 1)) pairs.push([fixed, current])
  }
  return pairs
}
