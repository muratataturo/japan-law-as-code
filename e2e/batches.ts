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
