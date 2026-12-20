import assert from 'node:assert/strict'
import type { CatalogRow } from '../src/catalog.ts'
import type { Snapshot, Law } from './source-format.ts'

// Statutory text available for lookup only. These entries create no decision
// procedure, evidence for a numeric calculation or implicit applicability.
export const readingOnly = {
  market: '323AC0000000025',
  medicines: '335AC0000000145',
  medicinesOrder: '336M50000100001',
  marketOrder: '340CO0000000321',
  disclosure: '348M50000040005',
  tenderOffer: '402M50000040038',
  marketTerms: '405M50000040014',
  marketPenalties: '417M60000002017',
  marketOperators: '419M60000002052',
  tradeLimits: '419M60000002059',
  securitiesInfo: '420M60000002078',
  importantInfo: '429M60000002054',
} as const

export function articleVolumes(snapshot: Snapshot, catalog: ReadonlyMap<string, CatalogRow>) {
  const laws: Record<string, Law> = { ...snapshot.laws }
  const seen = new Set(Object.values(laws).map((law) => law.id))
  for (const [key, id] of Object.entries(readingOnly)) {
    assert.ok(!Object.hasOwn(laws, key) && !seen.has(id), '重複している法令 ' + id)
    const row = catalog.get(id)
    assert.ok(row && row[4] === 'CurrentEnforced', id)
    const [, title, number, , , revision] = row
    assert.ok(revision.startsWith(id + '_'))
    const stamp = revision.split('_')[1]
    assert.match(stamp, /^\d{8}$/)
    const effectiveFrom = stamp.slice(0, 4) + '-' + stamp.slice(4, 6) + '-' + stamp.slice(6)
    assert.ok(effectiveFrom <= snapshot.asOf)
    laws[key] = { id, title, number, revision, effectiveFrom, articles: {} }
    seen.add(id)
  }
  return laws
}
