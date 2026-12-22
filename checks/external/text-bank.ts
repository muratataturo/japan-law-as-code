import { grams, nearDuplicate, skeleton } from './sampling.ts'
// Keep the search index independent of a particular version and quiz suffix.
export function textBank(texts: string[], suffix: string) {
  function forms(q: string) {
    const plain = q.endsWith(suffix) ? q.slice(0, -suffix.length) : q
    return [...new Set([skeleton(plain), skeleton(q)])]
  }

  const seen = new Set<string>()
  const index = new Map<string, Set<string>[]>()
  function add(q: string) {
    for (const s of forms(q)) {
      if (seen.has(s)) continue
      seen.add(s)
      const g = grams(s)
      for (const t of g) {
        if (!index.has(t)) index.set(t, [])
        index.get(t)!.push(g)
      }
    }
  }
  for (const q of texts) add(q)
  function contains(q: string) {
    for (const s of forms(q)) {
      if (seen.has(s)) return true
      const g = grams(s)
      // Jaccard >= 4/5 implies at most floor(|g|/5) missing trigrams.
      // At least one of these rare trigrams must match. Still run the
      // original exact comparison on every potential match.
      const probes = [...g]
        .map((t) => index.get(t) ?? [])
        .sort((a, b) => a.length - b.length)
        .slice(0, Math.floor(g.size / 5) + 1)
      const checked = new Set<Set<string>>()
      for (const list of probes)
        for (const other of list) {
          if (checked.has(other)) continue
          if (nearDuplicate(other, g)) return true
          checked.add(other)
        }
    }
    return false
  }
  return { add, contains }
}
