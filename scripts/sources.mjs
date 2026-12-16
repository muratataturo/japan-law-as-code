import { strict as assert } from 'node:assert'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'
import { asOf, selection } from './selection.mjs'

const base = 'https://laws.e-gov.go.jp/api/2/'
const ledger = 'data/provisions.json'
const index = 'data/catalog.jsonl'
const lock = 'data/sources.lock.json'
const hash = (text) => createHash('sha256').update(text).digest('hex')
const encode = (value) => JSON.stringify(value, null, 2) + '\n'
const read = (file) => readFileSync(file, 'utf8')
const online = process.argv.includes('--online')
const refresh = process.argv.includes('--refresh')
const recatalog = process.argv.includes('--catalog')
async function get(path) {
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
  assert.equal(result.count, result.total_count, 'incomplete e-Gov response')
  return result.laws
    .map(({ law_info: l, revision_info: r }) => [
      l.law_id,
      r.law_title,
      l.law_num,
      r.category,
      r.current_revision_status,
      r.law_revision_id,
      r.abbrev,
      r.law_type,
    ])
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map((row) => JSON.stringify(row) + '\n')
    .join('')
}

function* find(node, tag) {
  if (typeof node === 'string') return
  if (node.tag === tag) yield node
  else for (const child of node.children) yield* find(child, tag)
}
function render(node) {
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
function extract(law, id, numbers) {
  const { law_info: info, revision_info: rev, law_full_text: tree } = law
  assert.equal(info.law_id, id)
  assert.equal(rev.repeal_status, 'None')
  assert.ok(rev.amendment_enforcement_date <= asOf)
  const [main, ...extra] = find(tree, 'MainProvision')
  assert.ok(main && !extra.length)
  const articles = {}
  for (const num of numbers.split(' ')) {
    const matches = num === 'body' ? [main] : [...find(main, 'Article')].filter((a) => a.attr.Num === num)
    assert.equal(matches.length, 1, rev.law_title + ' ' + num)
    const article = matches[0]
    assert.ok(!['true'].includes(article.attr.Delete) && article.attr.Hide !== 'true')
    const paragraphs = {}
    for (const p of article.children.filter((n) => n.tag === 'Paragraph')) {
      const key = p.attr.Num
      const text = render(p)
      assert.ok(key && !paragraphs[key] && text.length, rev.law_title + ' ' + num + '-' + key)
      paragraphs[key] = { text, sha256: hash(text) }
    }
    assert.ok(Object.keys(paragraphs).length)
    articles[num] = {
      caption: article.children
        .filter((n) => n.tag === 'ArticleCaption')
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
const rows = new Map()
for (const line of catalogText.trimEnd().split('\n')) {
  const row = JSON.parse(line)
  assert.equal(row.length, 8)
  assert.ok(!rows.has(row[0]) && row[5].startsWith(row[0] + '_'))
  rows.set(row[0], row)
}
const data = refresh ? { asOf, laws: {} } : JSON.parse(read(ledger))
assert.equal(data.asOf, asOf)
let count = 0
for (const [name, [id, numbers]] of Object.entries(selection)) {
  if (online || refresh) {
    const url =
      'law_data/' + id + '?asof=' + asOf + '&response_format=json&omit_amendment_suppl_provision=true'
    const fetched = extract(await get(url), id, numbers)
    if (refresh) data.laws[name] = fetched
    else assert.deepEqual(fetched, data.laws[name], name + ' changed, review before refreshing')
    console.log('e-Gov', fetched.revision, fetched.title)
  }
  const law = data.laws[name]
  assert.equal(law.id, id)
  assert.equal(law.title, rows.get(id)[1])
  assert.equal(law.revision, rows.get(id)[5])
  assert.deepEqual(Object.keys(law.articles).sort(), numbers.split(' ').sort())
  for (const article of Object.values(law.articles)) {
    for (const { text, sha256 } of Object.values(article.paragraphs)) {
      assert.equal(hash(text), sha256)
      count++
    }
  }
}
assert.deepEqual(Object.keys(selection), Object.keys(data.laws))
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
