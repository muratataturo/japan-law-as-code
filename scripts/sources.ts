import { strict as assert } from 'node:assert'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'
import { checkSelectedRevisions } from './selected-revisions.ts'
import followup from '../data/catalog-followup-2026-12-18.json' with { type: 'json' }
import { asOf, selection } from './selection.ts'
import { supplement } from '../src/source.ts'
import { parseCatalog } from '../src/catalog.ts'
import {
  catalogDifferences,
  explainCatalogChanges,
  parseDocument,
  parseListing,
  parseSnapshot,
} from './source-format.ts'
import type { Law, Article, Snapshot, ElementNode, LawNode } from './source-format.ts'

const base = 'https://laws.e-gov.go.jp/api/2/'
const ledger = 'data/provisions.json'
const index = 'data/catalog.jsonl'
const lock = 'data/sources.lock.json'
const hash = (text: string) => createHash('sha256').update(text).digest('hex')
const encode = (value: unknown) => JSON.stringify(value, null, 2) + '\n'
const read = (file: string) => readFileSync(file, 'utf8')
const online = process.argv.includes('--online')
const refresh = process.argv.includes('--refresh')
const recatalog = process.argv.includes('--catalog')
async function get(path: string): Promise<unknown> {
  for (let retry = 0; ; retry++) {
    try {
      const response = await fetch(base + path, { signal: AbortSignal.timeout(90000) })
      if (!response.ok) throw new Error(path + ' HTTP ' + response.status)
      return await response.json()
    } catch (err) {
      if (retry === 2) throw err
      await delay(1500 * (retry + 1))
    }
  }
}

async function catalog() {
  const result = await get(
    'laws?asof=' + asOf + '&limit=15000&omit_current_revision_info=true&response_format=json',
  )
  return parseListing(result)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map((row) => JSON.stringify(row) + '\n')
    .join('')
}

function* find(node: LawNode, tag: string): Generator<ElementNode> {
  if (typeof node === 'string') return
  if (node.tag === tag) yield node
  else for (const child of node.children) yield* find(child, tag)
}
function render(node: LawNode): string {
  if (typeof node === 'string') return node
  if (['Rt', 'ParagraphNum'].includes(node.tag)) return ''
  const delimiter =
    node.tag === 'TableRow'
      ? ' ｜ '
      : ['Table', 'Paragraph', 'List', 'Item', 'TableStruct', 'Subitem1', 'Subitem2'].includes(node.tag)
        ? '\n'
        : node.tag === 'ItemSentence'
          ? '　'
          : ''
  return node.children.map(render).filter(Boolean).join(delimiter).trim()
}
function extract(raw: unknown, id: string, numbers: string): Law {
  const { law_info: info, revision_info: rev, law_full_text: tree } = parseDocument(raw)
  assert.equal(info.law_id, id)
  assert.equal(rev.repeal_status, 'None')
  assert.ok(rev.amendment_enforcement_date <= asOf)
  const [main, ...extra] = find(tree, 'MainProvision')
  assert.ok(main && !extra.length)
  const articles: Law['articles'] = {}
  for (const num of numbers.split(' ')) {
    const appendix = supplement(num)
    const roots = appendix
      ? [...find(tree, 'SupplProvision')].filter((s) => s.attr.AmendLawNum === appendix.descriptor)
      : [main]
    assert.equal(roots.length, 1, rev.law_title + ' ' + num + ' 本則・改正附則')
    const matches =
      num === 'body'
        ? [main]
        : [...find(roots[0], 'Article')].filter((a) => a.attr.Num === (appendix?.article ?? num))
    assert.equal(matches.length, 1, rev.law_title + ' ' + num)
    const article = matches[0]
    assert.ok(!['true'].includes(article.attr.Delete) && article.attr.Hide !== 'true')
    const paragraphs: Article['paragraphs'] = {}
    for (const p of article.children.filter(
      (n): n is ElementNode => typeof n !== 'string' && n.tag === 'Paragraph',
    )) {
      const key = p.attr.Num
      const text = render(p)
      assert.ok(key && !paragraphs[key] && text.length, rev.law_title + ' ' + num + '-' + key)
      paragraphs[key] = { text, sha256: hash(text) }
    }
    assert.ok(Object.keys(paragraphs).length)
    articles[num] = {
      caption: article.children
        .filter((n) => typeof n !== 'string' && n.tag === 'ArticleCaption')
        .map(render)
        .join(''),
      paragraphs,
    }
  }
  return {
    id,
    title: rev.law_title,
    number: info.law_num,
    revision: rev.law_revision_id,
    effectiveFrom: rev.amendment_enforcement_date,
    articles,
  }
}

const catalogText = recatalog ? await catalog() : read(index)
const parsed = parseCatalog(catalogText)
if (process.argv.includes('--audit-catalog')) {
  const remote = await catalog()
  const fetched = parseCatalog(remote)
  const diff = catalogDifferences(parsed, fetched)
  const selected = new Set<string>(Object.values(selection).map(([id]) => id))
  console.log(
    JSON.stringify(
      {
        savedSha256: hash(catalogText),
        fetchedSha256: hash(remote),
        exactMatch: catalogText === remote,
        changed: diff.changed,
        details: explainCatalogChanges(parsed, fetched, diff.changed, selected),
        statusMissing: diff.statusMissing.length,
        statusAvailable: diff.statusAvailable.length,
      },
      null,
      2,
    ),
  )
  if (diff.statusMissing.length || diff.statusAvailable.length)
    console.warn('版状態の欠損状況が異なります。保存した索引は変更しません。')
  assert.deepEqual(diff.changed, [], '法令 ID・履歴・属性に変更があります。')
}
const rows = new Map(parsed.map((row) => [row[0], row]))
const data: Snapshot = refresh ? { asOf, laws: {} } : parseSnapshot(JSON.parse(read(ledger)))
assert.equal(data.asOf, asOf)
let count = 0
for (const [name, [id, numbers]] of Object.entries(selection)) {
  const row = rows.get(id)
  assert.ok(row, '法令索引に ' + id + ' がありません。')
  if (online || refresh) {
    // 健康保険法は基準日を指定しても 404004 の場合がある。索引に固定した同じ日の改正IDで取得する。
    const ref = name === 'health' ? row[5] + '?' : id + '?asof=' + asOf + '&'
    const url =
      'law_data/' +
      ref +
      'response_format=json&omit_amendment_suppl_provision=' +
      !numbers.split(' ').some(supplement)
    const fetched = extract(await get(url), id, numbers)
    if (refresh) data.laws[name] = fetched
    else assert.deepEqual(fetched, data.laws[name], name + ' changed, review before refreshing')
    console.log('e-Gov', fetched.revision, fetched.title)
  }
  const law = data.laws[name]
  assert.equal(law.id, id)
  assert.equal(law.title, row[1])
  assert.equal(law.revision, row[5])
  assert.deepEqual(Object.keys(law.articles).sort(), numbers.split(' ').sort())
  for (const article of Object.values(law.articles)) {
    for (const { text, sha256 } of Object.values(article.paragraphs)) {
      assert.equal(hash(text), sha256)
      count++
    }
  }
}
assert.deepEqual(Object.keys(selection), Object.keys(data.laws))
for (const row of checkSelectedRevisions(followup.entries, data)) {
  if (!online && !refresh) continue
  const pinned = data.laws[row.name]
  for (const revision of [row.previous, row.revision]) {
    const raw = await get(
      'law_data/' +
        revision +
        '?response_format=json&omit_amendment_suppl_provision=' +
        !row.articles.some(supplement),
    )
    const version = extract(raw, pinned.id, row.articles.join(' '))
    assert.equal(version.revision, revision)
    assert.deepEqual(
      version.articles,
      pinned.articles,
      '再取得した改正前後で本文・項番号・見出しに差があります。' + revision,
    )
    console.log('判定用の項を改正IDで照合', revision, row.paragraphs + '項')
  }
}
const summary = {
  asOf,
  catalogRows: rows.size,
  catalogSha256: hash(catalogText),
  laws: Object.keys(selection).length,
  paragraphs: count,
  provisionsSha256: hash(encode(data)),
}
if (refresh) {
  writeFileSync(ledger, encode(data))
  if (recatalog) writeFileSync(index, catalogText)
  writeFileSync(lock, encode(summary))
} else {
  assert.equal(read(ledger), encode(data))
  assert.equal(read(lock), encode(summary))
}
console.log(summary)
