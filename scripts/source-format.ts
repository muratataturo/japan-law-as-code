import assert from 'node:assert/strict'
import { parseCatalogRow } from '../src/catalog.ts'

export type Article = { caption: string; paragraphs: Record<string, { text: string; sha256: string }> }
export type Law = {
  id: string
  title: string
  number: string
  revision: string
  effectiveFrom: string
  articles: Record<string, Article>
}
export type Snapshot = { asOf: string; laws: Record<string, Law> }
export type ElementNode = { tag: string; attr: Record<string, string>; children: LawNode[] }
export type LawNode = ElementNode | string

function object(value: unknown): asserts value is Record<string, unknown> {
  assert.ok(value !== null && typeof value === 'object' && !Array.isArray(value), 'JSON object required')
}
function string(value: unknown): string {
  assert.ok(typeof value === 'string', 'String required')
  return value
}
export function parseListing(value: unknown) {
  object(value)
  assert.ok(
    Number.isSafeInteger(value.count) && value.count === value.total_count,
    'incomplete e-Gov response',
  )
  assert.ok(Array.isArray(value.laws) && value.laws.length === value.count, 'unexpected law count')
  return value.laws.map((raw: unknown) => {
    object(raw)
    const { law_info: l, revision_info: r } = raw
    object(l)
    object(r)
    return parseCatalogRow([
      l.law_id,
      r.law_title,
      l.law_num,
      r.category,
      r.current_revision_status,
      r.law_revision_id,
      r.abbrev,
      r.law_type,
    ])
  })
}

function checkNode(value: unknown): asserts value is LawNode {
  if (typeof value === 'string') return
  object(value)
  string(value.tag)
  object(value.attr)
  for (const attr of Object.values(value.attr)) string(attr)
  assert.ok(Array.isArray(value.children), 'law_full_text.children required')
  for (const n of value.children) checkNode(n)
}
export function parseDocument(value: unknown) {
  object(value)
  const { law_info: law, revision_info: rev, law_full_text: tree } = value
  object(law)
  object(rev)
  checkNode(tree)
  assert.ok(typeof tree !== 'string' && tree.tag === 'Law', 'Missing law root')
  return {
    law_info: { law_id: string(law.law_id), law_num: string(law.law_num) },
    revision_info: {
      law_title: string(rev.law_title),
      repeal_status: string(rev.repeal_status),
      amendment_enforcement_date: string(rev.amendment_enforcement_date),
      law_revision_id: string(rev.law_revision_id),
    },
    law_full_text: tree,
  }
}

export function parseSnapshot(raw: unknown): Snapshot {
  object(raw)
  object(raw.laws)
  const data: Snapshot = { asOf: string(raw.asOf), laws: {} }
  for (const [key, law] of Object.entries(raw.laws)) {
    object(law)
    object(law.articles)
    const articles: Law['articles'] = {}
    for (const [n, article] of Object.entries(law.articles)) {
      object(article)
      object(article.paragraphs)
      const paragraphs: Article['paragraphs'] = {}
      for (const [num, p] of Object.entries(article.paragraphs)) {
        object(p)
        paragraphs[num] = { text: string(p.text), sha256: string(p.sha256) }
      }
      assert.ok(Object.keys(paragraphs).length, 'Empty article')
      articles[n] = { caption: string(article.caption), paragraphs }
    }
    data.laws[key] = {
      id: string(law.id),
      title: string(law.title),
      number: string(law.number),
      revision: string(law.revision),
      effectiveFrom: string(law.effectiveFrom),
      articles,
    }
  }
  assert.deepEqual(data, raw, 'Unexpected fields in provisions.json')
  return data
}

// The API's optional current status can be absent even with asof and identical revisions.
// Report missing status values separately. Never infer that a law is in force from a gap.
export function catalogDifferences(
  saved: ReturnType<typeof parseListing>,
  fetched: ReturnType<typeof parseListing>,
) {
  const previous = new Map(saved.map((row) => [row[0], row]))
  const current = new Map(fetched.map((row) => [row[0], row]))
  const changed: string[] = []
  const statusMissing: string[] = []
  const statusAvailable: string[] = []
  for (const id of new Set([...previous.keys(), ...current.keys()])) {
    const a = previous.get(id),
      b = current.get(id)
    if (!a || !b || a.some((v, i) => i !== 4 && v !== b[i])) changed.push(id)
    else if (a[4] !== b[4]) {
      if (b[4] === null) statusMissing.push(id)
      else if (a[4] === null) statusAvailable.push(id)
      else changed.push(id)
    }
  }
  return { changed, statusMissing, statusAvailable }
}

// Annotate material differences. A missing status alone stays in the separate counters.
export function explainCatalogChanges(
  saved: ReturnType<typeof parseListing>,
  fetched: ReturnType<typeof parseListing>,
  ids: readonly string[],
  selected: ReadonlySet<string>,
) {
  const previous = new Map(saved.map((row) => [row[0], row]))
  const current = new Map(fetched.map((row) => [row[0], row]))
  const labels = ['id', 'title', 'number', 'category', 'status', 'revision', 'alias', 'type']
  return ids.map((id) => {
    const a = previous.get(id)
    const b = current.get(id)
    const fields = labels.flatMap((field, i) =>
      a?.[i] === b?.[i]
        ? []
        : [
            {
              field,
              before: a?.[i] ?? null,
              after: b?.[i] ?? null,
            },
          ],
    )
    return {
      id,
      title: b?.[1] ?? a?.[1],
      selected: selected.has(id),
      change: !a ? 'added' : !b ? 'removed' : 'changed',
      fields,
      history:
        'https://laws.e-gov.go.jp/api/2/law_revisions/' + encodeURIComponent(id) + '?response_format=json',
    }
  })
}

// Compare both the newly listed revision and its predecessor when the law already existed.
export function checkRevisionHistory(
  value: unknown,
  expected: {
    id: string
    previous: string | null
    currentAtCheck: string
    from: string
    priorStatus: string | null
    previousAbsent?: boolean
  },
) {
  object(value)
  object(value.law_info)
  assert.equal(value.law_info.law_id, expected.id)
  assert.ok(Array.isArray(value.revisions))
  const revisions = value.revisions.map((r: unknown) => {
    object(r)
    return r
  })
  const current = revisions.filter((r) => r.current_revision_status === 'CurrentEnforced')
  assert.equal(current.length, 1)
  assert.equal(current[0].law_revision_id, expected.currentAtCheck)
  assert.equal(current[0].amendment_enforcement_date, expected.from)
  if (expected.previous !== null) {
    const previous = revisions.filter((r) => r.law_revision_id === expected.previous)
    if (expected.previousAbsent) {
      assert.equal(expected.priorStatus, null)
      assert.equal(previous.length, 0, '記録時には掲載のなかった履歴 ID です。')
      return
    }
    assert.equal(previous.length, 1)
    assert.equal(previous[0].current_revision_status, expected.priorStatus)
  }
}
