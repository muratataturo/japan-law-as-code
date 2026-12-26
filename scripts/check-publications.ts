// Inspect a complete set before reporting failed URLs. Callers only write a
// lock after every job succeeds. Keep at most three downloads outstanding.
export async function checkPublications<T>(
  pages: readonly T[],
  visit: (page: T) => Promise<void>,
  title: (page: T) => string,
) {
  const errors: Error[] = []
  for (let start = 0; start < pages.length; start += 3) {
    const queue = pages.slice(start, start + 3)
    const results = await Promise.allSettled(queue.map(async (page) => visit(page)))
    for (const [i, result] of results.entries()) {
      if (result.status === 'rejected') {
        const reason: unknown = result.reason
        const detail = reason instanceof Error ? reason.message : String(reason)
        errors.push(new Error(title(queue[i]) + '　' + detail, { cause: reason }))
      }
    }
  }
  if (errors.length)
    throw new AggregateError(
      errors,
      `全${pages.length}件のうち${errors.length}件で資料を確認できませんでした。\n` +
        errors.map((e) => e.message).join('\n'),
    )
}
