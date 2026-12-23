// Keep the 2000-06-01 jurisdiction of the ordinance. Reconstruct rows under
// rowspans, but retain the exact spelling (including the county and old names).
import { strict as assert } from 'node:assert'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
import ledger from '../data/provisions.json' with { type: 'json' }
import { find, render } from './law-text.ts'
import { parseDocument, type ElementNode } from './source-format.ts'

const path = 'data/garage-tables.json'
const { id, revision, articles } = ledger.laws.storageOrder
const text = articles.root_body.paragraphs['2'].text
const api =
  'https://laws.e-gov.go.jp/api/2/law_data/' +
  revision +
  '?response_format=json&omit_amendment_suppl_provision=true'
const sha = (body: string) => createHash('sha256').update(body).digest('hex')
const date = '2000-06-01'
function extract(raw: unknown) {
  const { law_info: law, revision_info: rev, law_full_text: tree } = parseDocument(raw)
  assert.equal(law.law_id, id)
  assert.equal(rev.law_revision_id, revision)
  const bodies = [...find(tree, 'LawBody')]
  assert.equal(bodies.length, 1)
  const tables = bodies[0].children.filter(
    (c): c is ElementNode => typeof c !== 'string' && c.tag === 'AppdxTable',
  )
  assert.equal(tables.length, 2)
  return {
    lawId: id,
    revision,
    api,
    date,
    basisSha256: sha(text),
    tables: tables.map((t) => {
      const label = [...find(t, 'AppdxTableTitle')].map(render)
      const related = [...find(t, 'RelatedArticleNum')].map(render)
      assert.equal(label.length, 1)
      assert.deepEqual(related, ['（附則第二項関係）'])
      const title = label[0]
      const width = title === '別表第一' ? 3 : 2
      const [header, ...rows] = [...find(t, 'TableRow')].map((r) => [...find(r, 'TableColumn')])
      let prefecture = '',
        left = 0
      const items = rows.map((row) => {
        const first = left === 0
        assert.equal(row.length, first ? width : width - 1)
        if (first) {
          prefecture = render(row[0])
          left = Number(row[0].attr.rowspan ?? 1)
          assert.ok(Number.isInteger(left) && left >= 1)
        }
        --left
        return {
          prefecture,
          county: width === 3 ? render(row.at(-2)!) : '',
          places: render(row.at(-1)!).split('　'),
        }
      })
      assert.equal(left, 0)
      return { title, article: related[0], header: header.map(render), rows: items, sha256: sha(render(t)) }
    }),
  }
}
type Schedule = ReturnType<typeof extract>
function inspect(s: Schedule) {
  assert.equal(s.lawId, id)
  assert.equal(s.revision, revision)
  assert.equal(s.api, api)
  assert.equal(s.date, date)
  assert.equal(s.basisSha256, sha(text))
  assert.ok(
    text.includes('平成十二年六月一日') &&
      text.includes('別表第一に掲げる村') &&
      text.includes('別表第二に掲げる市'),
  )
  assert.deepEqual(
    s.tables.map((t) => t.title),
    ['別表第一', '別表第二'],
  )
  for (const [i, t] of s.tables.entries()) {
    const villages = i === 0
    assert.deepEqual(t.header, villages ? ['都道府県名', '郡名', '村名'] : ['都道府県名', '市名'])
    assert.equal(t.article, '（附則第二項関係）')
    assert.equal(t.rows.length, villages ? 23 : 47)
    const keys = new Set<string>()
    const lines = [t.header.join(' ｜ ')]
    for (const [j, { prefecture, county, places }] of t.rows.entries()) {
      assert.match(prefecture, /^[一-龥々]{2,3}[都道府県]$/u)
      assert.match(county, villages ? /^.+郡$/ : /^$/)
      const inherit = villages && j > 0 && prefecture === t.rows[j - 1].prefecture
      const row = [inherit ? '' : prefecture, county, places.join('　')].filter(Boolean)
      lines.push(row.join(' ｜ '))
      for (const name of places) {
        assert.match(name, villages ? /^.+村$/ : /^.+市$/)
        const key = prefecture + county + name
        assert.ok(!keys.has(key), key)
        keys.add(key)
      }
    }
    assert.equal(keys.size, villages ? 31 : 247)
    assert.equal(t.sha256, sha(t.title + t.article + lines.join('\n')))
  }
}
async function retrieve() {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(api, { signal: AbortSignal.timeout(90000), redirect: 'error' })
      assert.equal(res.status, 200)
      return await res.json()
    } catch (e) {
      if (attempt >= 2) throw e
      await wait(1100 * (attempt + 1))
    }
  }
}
const update = process.argv.includes('--refresh')
const fresh = update || process.argv.includes('--online') ? extract(await retrieve()) : undefined
if (fresh) inspect(fresh)
if (fresh && update) writeFileSync(path, JSON.stringify(fresh, null, 2) + '\n')
const files = JSON.parse(readFileSync(path, 'utf8')) as Schedule
inspect(files)
if (fresh) assert.deepEqual(files, fresh)
console.log(
  '保管場所法施行令別表第一の31村・別表第二の247市を' +
    (fresh ? 'e-Govの原文' : '収録した指紋') +
    'と照合しました。',
)
