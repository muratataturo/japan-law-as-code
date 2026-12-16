// Selected fields from the e-Gov law listing. A status or abbreviation can be absent.
export type CatalogRow = [
  id: string,
  title: string,
  number: string,
  category: string,
  status: string | null,
  revision: string,
  alias: string | null,
  lawType: string,
]

export function parseCatalogRow(raw: unknown): CatalogRow {
  if (!Array.isArray(raw) || raw.length !== 8) throw Error('法令索引は8列必要です。')
  const [id, title, number, category, status, revision, alias, lawType]: unknown[] = raw
  if (
    typeof id !== 'string' ||
    !id ||
    typeof title !== 'string' ||
    typeof number !== 'string' ||
    typeof category !== 'string' ||
    (status !== null && typeof status !== 'string') ||
    typeof revision !== 'string' ||
    !revision.startsWith(id + '_') ||
    (alias !== null && typeof alias !== 'string') ||
    typeof lawType !== 'string'
  )
    throw Error('法令索引の項目または履歴 ID が不正です。')
  return [id, title, number, category, status, revision, alias, lawType]
}
export function parseCatalog(text: string): CatalogRow[] {
  const seen = new Set<string>()
  return text
    .trimEnd()
    .split('\n')
    .map((line) => {
      const row = parseCatalogRow(JSON.parse(line))
      if (seen.has(row[0])) throw Error('法令 ID が重複しています。')
      seen.add(row[0])
      return row
    })
}
