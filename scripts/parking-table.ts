// Official schedule to Article 17-3. Keep the appendix outside the
// paragraph ledger. Preserve rowspans, Japanese numerals and all notes.
import { strict as assert } from 'node:assert'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
import ledger from '../data/provisions.json' with { type: 'json' }
import { find, render } from './law-text.ts'
import { parseDocument, type ElementNode } from './source-format.ts'

const path = 'data/parking-table.json'
const { id, revision, articles } = ledger.laws.trafficOrder
const expected = articles['17_3'].paragraphs['1'].text
const digit = (s: string) => (s ? '一二三四五六七八九'.indexOf(s) + 1 : 0)
function amount(s: string) {
  const parts = /^(?:([一二三四五六七八九])万)?(?:([一二三四五六七八九]?)千)?円$/.exec(s)
  assert.ok(parts, s)
  const yen = digit(parts[1]) * 10000 + (s.includes('千') ? (digit(parts[2]) || 1) * 1000 : 0)
  assert.ok(yen > 0 && yen <= 30000)
  return yen
}
const api =
  'https://laws.e-gov.go.jp/api/2/law_data/' +
  revision +
  '?response_format=json&omit_amendment_suppl_provision=true'
const sha = (data: string) => createHash('sha256').update(data).digest('hex')
function extract(raw: unknown) {
  const { law_info: law, revision_info: rev, law_full_text: tree } = parseDocument(raw)
  assert.equal(law.law_id, id)
  assert.equal(rev.law_revision_id, revision)
  const body = [...find(tree, 'LawBody')]
  assert.equal(body.length, 1)
  const candidates = body[0].children.filter(
    (c): c is ElementNode => typeof c !== 'string' && c.tag === 'AppdxTable',
  )
  const [table, ...extra] = candidates.filter(
    (c) => [...find(c, 'AppdxTableTitle')].map(render).join('') === '別表第一',
  )
  assert.ok(table && !extra.length)
  const label = [...find(table, 'AppdxTableTitle')][0]
  const related = [...find(table, 'RelatedArticleNum')].map(render)
  assert.deepEqual(related, ['（第十七条の三関係）'])
  assert.ok(expected.includes('別表第一'))
  const parts = [...find(table, 'TableStruct')]
  assert.equal(parts.length, 1)
  const rows = [...find(parts[0], 'TableRow')].map((row) => [...find(row, 'TableColumn')])
  assert.equal(rows.length, 16)
  const headings = rows.shift()!.map(render)
  const groups = Array.from({ length: 5 }, (_, i) => {
    const [first, ...rest] = rows.slice(3 * i, 3 * i + 3)
    assert.equal(first.length, 3)
    assert.equal(first[0].attr.rowspan, '3')
    assert.ok(rest.every((r) => r.length === 2))
    const description = render(first[0])
    const vehicles = [first.slice(1), ...rest].map(([type, money]) => {
      const original = render(money)
      return { type: render(type), original, yen: amount(original) }
    })
    return { description, vehicles }
  })
  const notes = [...find(table, 'Remarks')]
  assert.equal(notes.length, 1)
  const text = render(table)
  return {
    title: render(label),
    article: related[0],
    lawId: id,
    revision,
    api,
    sha256: sha(text),
    headings,
    groups,
    notes: render(notes[0]),
  }
}
type Extract = ReturnType<typeof extract>
function inspect(t: Extract) {
  assert.equal(t.lawId, id)
  assert.equal(t.revision, revision)
  assert.equal(t.api, api)
  assert.equal(t.title, '別表第一')
  assert.equal(t.article, '（第十七条の三関係）')
  assert.deepEqual(t.headings, ['放置車両の態様の区分', '放置車両の種類', '放置違反金の額'])
  assert.equal(t.groups.length, 5)
  assert.ok(t.notes.startsWith('備考一'))
  const lines = [t.headings.join(' ｜ ')]
  for (const [i, g] of t.groups.entries()) {
    assert.ok(g.description.startsWith('一二三四五'[i] + '　法第'))
    assert.deepEqual(
      g.vehicles.map((v) => v.type),
      ['大型車', '普通車', '二輪車又は原付車'],
    )
    for (const [j, v] of g.vehicles.entries()) {
      assert.equal(v.yen, amount(v.original))
      lines.push((j === 0 ? g.description + ' ｜ ' : '') + v.type + ' ｜ ' + v.original)
    }
  }
  const text = t.title + t.article + [...lines, t.notes].join('\n')
  assert.equal(t.sha256, sha(text))
}
async function retrieve() {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(api, { signal: AbortSignal.timeout(90000), redirect: 'error' })
      assert.equal(res.status, 200)
      return (await res.json()) as unknown
    } catch (err) {
      if (attempt >= 2) throw err
      await wait(1200 * (1 + attempt))
    }
  }
}
const write = process.argv.includes('--refresh')
const download = write || process.argv.includes('--online')
const fresh = download ? extract(await retrieve()) : undefined
if (fresh) inspect(fresh)
if (fresh && write) writeFileSync(path, JSON.stringify(fresh, null, 2) + '\n')
const saved = JSON.parse(readFileSync(path, 'utf8')) as Extract
inspect(saved)
if (fresh) assert.deepEqual(saved, fresh)
console.log(
  '道路交通法施行令別表第一の5区分と3車種、金額15件、備考を' +
    (fresh ? 'e-Gov原文と' : '収録時の指紋と') +
    '照合しました。',
)
