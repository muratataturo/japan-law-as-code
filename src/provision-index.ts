import ledger from '../data/provisions.json' with { type: 'json' }
import matrix from '../checks/matrix.json' with { type: 'json' }
import { cite } from './source.ts'
import type { Citation } from './source.ts'
import { examples } from './examples/index.ts'
import type { Example } from './examples/types.ts'
import { decide } from './registry.ts'
import type { CatalogRow } from './catalog.ts'

export type IndexedParagraph = {
  citation: Citation
  examples: Example[]
  matrixRules: string[]
  rules: string[]
}
export type ActIndex = {
  key: string
  lawId: string
  name: string
  paragraphs: IndexedParagraph[]
  rules: string[]
}
const articleOrder = new Intl.Collator('ja-JP', { numeric: true })
function buildIndex() {
  const paragraphs = new Map<string, IndexedParagraph>()
  const laws = new Map<string, ActIndex>()
  for (const [key, law] of Object.entries(ledger.laws)) {
    const act: ActIndex = { key, lawId: law.id, name: law.title, paragraphs: [], rules: [] }
    laws.set(law.id, act)
    for (const article of Object.keys(law.articles).sort(articleOrder.compare)) {
      const item = (law.articles as Record<string, { paragraphs: Record<string, unknown> }>)[article]
      for (const num of Object.keys(item.paragraphs).sort(articleOrder.compare)) {
        const citation = cite([key, article, num].join('.'))
        const entry: IndexedParagraph = { citation, examples: [], matrixRules: [], rules: [] }
        paragraphs.set(citation.key, entry)
        act.paragraphs.push(entry)
      }
    }
  }
  function include(key: string, id: string) {
    const p = paragraphs.get(key)
    if (!p) throw Error('法源台帳に見つからない項です。' + key)
    const act = laws.get(p.citation.lawId)!
    if (!act.rules.includes(id)) act.rules.push(id)
    if (!p.rules.includes(id)) p.rules.push(id)
    return p
  }
  // Record references actually emitted by each decision, including cases
  // that defer to a human. General provisions are not counted automatically.
  for (const e of examples) {
    for (const key of new Set(decide(e.rule, e.facts).refs)) include(key, e.rule).examples.push(e)
  }
  for (const row of matrix.results) {
    for (const key of new Set(row.refs)) include(key, row.rule).matrixRules.push(row.rule)
  }
  return { laws, paragraphs }
}
let cache: ReturnType<typeof buildIndex> | undefined
export function provisionIndex() {
  return (cache ??= buildIndex())
}
export const articleLink = (key: string) => '#laws/article/' + key
export const actLink = (act: ActIndex) => '#laws/act/' + act.key

// Treat Arabic, full-width, and ordinary kanji article numbers alike.
// Only normalize article/paragraph markers. Terms in the body stay unchanged.
function kanjiNumber(s: string) {
  if (
    !/^(?=.+)(?:[一二三四五六七八九]?千)?(?:[一二三四五六七八九]?百)?(?:[一二三四五六七八九]?十)?[一二三四五六七八九]?$/.test(
      s,
    )
  )
    return s
  let value = 0,
    digit = 0
  for (const n of s) {
    const multiplier = ({ 千: 1000, 百: 100, 十: 10 } as Record<string, number>)[n]
    if (multiplier) {
      value += (digit || 1) * multiplier
      digit = 0
    } else digit = '〇一二三四五六七八九'.indexOf(n)
  }
  return String(value + digit)
}
const normal = (value: string) => value.normalize('NFKC').toLowerCase()
function articleNumbers(value: string) {
  return value
    .replace(/[一二三四五六七八九十百千]+(?=条|項)|(?<=の)[一二三四五六七八九十百千]+(?=第|$)/g, kanjiNumber)
    .replace(/第(?=\d+条)/g, '')
}
export function paragraphMatcher(query: string, catalog: CatalogRow[] = []) {
  const raw = normal(query).trim()
  const keywords = raw
    .replace(/(\d+条)\s*(?=の\d+)/g, '$1')
    .split(/\s+/)
    .map(articleNumbers)
  const { laws } = provisionIndex()
  const aliases = new Map(
    catalog.filter((r) => laws.has(r[0])).map((r) => [r[0], (r[6] ?? '').split(',').filter(Boolean)]),
  )
  return ({ citation: c }: IndexedParagraph) => {
    if (!raw) return true
    // 本則第5条と改正附則第5条を区別する。附則の指定があるときだけ
    // 法令名に附則の改正番号を含めた表記と省略表記を受け付ける。
    const appendix = normal(c.location).match(/^附則\([^)]+\)/)?.[0]
    const names = [c.law, ...(aliases.get(c.lawId) ?? [])].flatMap((name) =>
      appendix ? [name, name + '附則', name + appendix] : [name],
    )
    const location = articleNumbers(normal(c.location).slice(appendix?.length ?? 0))
    const searchable = articleNumbers(
      normal([c.key, c.label, c.caption, c.text, ...names.map((n) => n + location)].join(' ')),
    )
    return keywords.every((term) => {
      if (!term.includes('条') && !term.includes('項'))
        return searchable.includes(term) || normal(c.text).includes(term)
      const match = term.match(/^(.*?)(\d+条(?:の\d+)*|本則)?(?:第?(\d+項))?$/)
      if (!match || (!match[2] && !match[3])) return searchable.includes(term)
      const [, name, article, paragraph] = match
      if (appendix && article && !raw.includes('附則')) return false
      const [, actual, number] = location.match(/^(.*?)第(\d+項)$/)!
      return (
        (!name || names.some((n) => articleNumbers(normal(n)).includes(name))) &&
        (!article || article === actual) &&
        (!paragraph || paragraph === number)
      )
    })
  }
}
