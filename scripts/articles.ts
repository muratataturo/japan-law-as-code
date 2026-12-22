import assert from 'node:assert/strict'
import { supplement } from '../src/source.ts'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { setTimeout as delay } from 'node:timers/promises'
import { parseDocument, parseSnapshot, type ElementNode, type Law } from './source-format.ts'
import { verifySchedule } from './service-schedule.ts'
import { articleVolumes } from './additional-volumes.ts'
import { parseCatalog } from '../src/catalog.ts'
import { find, render } from './law-text.ts'
import {
  type ArticleText,
  type VolumeManifest,
  parseVolume,
  volumeCounts,
  volumePath,
} from '../src/law-volume.ts'

const catalog = new Map(parseCatalog(readFileSync('data/catalog.jsonl', 'utf8')).map((c) => [c[0], c]))
const ledger = parseSnapshot(JSON.parse(readFileSync('data/provisions.json', 'utf8')))
const digest = (text: string) => createHash('sha256').update(text).digest('hex')
const update = process.argv.includes('--update')
const online = process.argv.includes('--online')
const local = process.argv.includes('--from-files')
const list = 'data/articles.lock.json'
const index: VolumeManifest = {
  format: 'jp-law-articles/v1',
  asOf: ledger.asOf,
  totals: { laws: 0, articles: 0, paragraphs: 0, ranges: 0, withLayout: 0 },
  entries: [],
}
const direct = (n: ElementNode, tag: string) =>
  n.children.filter((c): c is ElementNode => typeof c !== 'string' && c.tag === tag)
function extract(data: unknown, law: Law) {
  const { law_info, revision_info: rev, law_full_text } = parseDocument(data)
  assert.equal(law_info.law_id, law.id)
  assert.equal(law_info.law_num, law.number)
  assert.equal(rev.law_title, law.title)
  assert.equal(rev.law_revision_id, law.revision)
  assert.equal(rev.amendment_enforcement_date, law.effectiveFrom)
  assert.equal(rev.repeal_status, 'None')
  if (law.id === ledger.laws.saleOrder.id) verifySchedule(law.revision, law_full_text)
  const roots = [...find(law_full_text, 'MainProvision')]
  assert.equal(roots.length, 1)
  const main = roots[0]
  const nodes = [...find(main, 'Article')]
  if (!nodes.length) nodes.push(main)
  const articles: ArticleText[] = []
  for (const node of nodes) {
    assert(
      ![node, ...direct(node, 'Paragraph')].some((n) => n.attr.Hide === 'true' || n.attr.Delete === 'true'),
    )
    const body = node === main
    const num = body ? 'body' : node.attr.Num
    const title = body ? '本則' : direct(node, 'ArticleTitle').map(render).join('')
    const caption = direct(node, 'ArticleCaption').map(render).join('')
    const notes = direct(node, 'SupplNote').map(render)
    const paragraphs = direct(node, 'Paragraph').map((p, i) => {
      assert.equal(p.attr.Num, String(i + 1), law.title + ' ' + num)
      const text = render(p)
      const layout = ['Table', 'ArithFormula', 'Fig'].some((tag) => !find(p, tag).next().done)
      return { text, ...(layout ? { layout: true as const } : {}) }
    })
    articles.push({ num, title, caption, paragraphs, ...(notes.length ? { notes } : {}) })
  }
  assert.equal([...find(main, 'Paragraph')].length, volumeCounts(articles).paragraphs)
  return articles.map((a) => JSON.stringify(a) + '\n').join('')
}
async function download(law: Law) {
  const url =
    'https://laws.e-gov.go.jp/api/2/law_data/' +
    law.revision +
    '?response_format=json&omit_amendment_suppl_provision=true'
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(90_000), redirect: 'error' })
      if (!res.ok) throw Error(law.title + ' ' + res.status)
      return await res.json()
    } catch (e) {
      if (attempt >= 3) throw e
      await delay(attempt * 1000)
    }
  }
}
if (update) {
  assert(online || local, '更新には --online または --from-files を指定します。')
  mkdirSync('data/articles', { recursive: true })
}
verifySchedule(ledger.laws.saleOrder.revision)
let linked = 0
for (const [key, law] of Object.entries(articleVolumes(ledger, catalog))) {
  const { id, title, revision, effectiveFrom } = law
  const row = catalog.get(id)!
  assert.equal(row[1], title)
  assert.equal(row[4], 'CurrentEnforced')
  const aliases = row[6]?.split(',') ?? []
  const path = volumePath({ key })
  const raw =
    online || local
      ? extract(
          online
            ? await download(law)
            : JSON.parse(readFileSync('.local/acts-full/' + key + '.json', 'utf8')),
          law,
        )
      : readFileSync(path, 'utf8')
  const articles = parseVolume(raw)
  // Catalog links for additional acts open the first article directly.
  if (!Object.hasOwn(ledger.laws, key)) assert.equal(articles[0]?.num, '1', key)
  for (const [num, ref] of Object.entries(law.articles)) {
    if (supplement(num)) continue
    const match = articles.find((a) => a.num === num)
    assert(match, law.title + ' ' + num)
    assert.equal(match.caption, ref.caption)
    for (const [p, paragraph] of Object.entries(ref.paragraphs)) {
      const actual: string = match.paragraphs[Number(p) - 1].text
      assert.equal(actual, paragraph.text)
      assert.equal(digest(actual), paragraph.sha256)
      linked++
    }
  }
  const counts = volumeCounts(articles)
  index.totals.laws++
  for (const k of ['articles', 'paragraphs', 'ranges', 'withLayout'] as const) index.totals[k] += counts[k]
  index.entries.push({
    key,
    id,
    title,
    revision,
    effectiveFrom,
    aliases,
    ...counts,
    sha256: digest(raw),
    bytes: Buffer.byteLength(raw),
  })
  if (update) writeFileSync(path, raw)
  else if (online || local)
    assert.equal(digest(raw), digest(readFileSync(path, 'utf8')), title + ' 本文に差があります。')
}
const text = JSON.stringify(index, null, 2) + '\n'
if (update) writeFileSync(list, text)
else assert.equal(text, readFileSync(list, 'utf8'))
console.log(index.totals, { linked })
