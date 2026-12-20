import { parseCatalog, type CatalogRow } from '../src/catalog.ts'
import lock from '../data/sources.lock.json' with { type: 'json' }
export let cache: CatalogRow[] | undefined
export async function getCatalog() {
  if (cache) return cache
  const response = await fetch('./data/catalog.jsonl')
  if (!response.ok) throw Error()
  const raw = await response.arrayBuffer()
  if (crypto.subtle) {
    const sha = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', raw)), (x) =>
      x.toString(16).padStart(2, '0'),
    ).join('')
    if (sha !== lock.catalogSha256) throw Error()
  }
  const rows = parseCatalog(new TextDecoder().decode(raw))
  if (rows.length !== lock.catalogRows) throw Error()
  cache = rows
  return rows
}
