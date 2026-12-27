import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { setTimeout as pause } from 'node:timers/promises'
import { find, render } from './law-text.ts'
import { parseDocument, type ElementNode } from './source-format.ts'
import ledger from '../data/provisions.json' with { type: 'json' }

const local = 'data/traffic-tables.json'
const descriptor = 'checks/traffic-tables.json'
const { id, revision } = ledger.laws.trafficOrder
const api =
  'https://laws.e-gov.go.jp/api/2/law_data/' +
  revision +
  '?response_format=json&omit_amendment_suppl_provision=true'
const act = ledger.laws.traffic
const actApi = api.replace(revision, act.revision)
const urls = {
  fines: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.files/hansoku_1.csv',
  parking: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.files/hansoku_2.csv',
  points: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/gyosei/seido/tensu.files/tensu.csv',
}
const hash = (data: Uint8Array | string) => createHash('sha256').update(data).digest('hex')
const numerals = '〇一二三四五六七八九'
const kana = (i: number): string =>
  i < 10
    ? numerals[i]
    : (i >= 20 ? numerals[Math.floor(i / 10)] : '') + '十' + (i % 10 ? numerals[i % 10] : '')
const money = (i: number) =>
  (i >= 10 ? kana(Math.floor(i / 10)) + '万' : '') +
  (i % 10 === 0 ? '' : (i % 10 === 1 ? '' : kana(i % 10)) + '千') +
  '円'
const at = (text: string, label: (n: number) => string, limit: number) => {
  const num = Array.from({ length: limit }, (_, i) => i + 1).find((i) => label(i) === text)
  assert.ok(num !== undefined, '表の数値を解釈できません ' + text)
  return num
}
const many = (x: ElementNode, t: string) => [...find(x, t)]
const one = (x: ElementNode, t: string) => {
  const nodes = many(x, t)
  assert.equal(nodes.length, 1, t)
  return nodes[0]
}
const cells = (x: ElementNode) => many(x, 'TableColumn')
const rows = (x: ElementNode) => many(x, 'TableRow')
function parts(s: string) {
  const result: string[] = []
  let from = 0,
    depth = 0
  for (const hit of s.matchAll(/（|）|、|又は/g)) {
    const token = hit[0]
    if (token === '（') depth++
    else if (token === '）') {
      depth--
      assert.ok(depth >= 0, s)
    } else if (depth === 0) {
      result.push(s.slice(from, hit.index))
      from = hit.index + token.length
    }
  }
  assert.equal(depth, 0, s)
  result.push(s.slice(from))
  assert.ok(result.every(Boolean))
  return result
}
function lawTables(raw: unknown) {
  const v = parseDocument(raw)
  assert.equal(v.law_info.law_id, id)
  assert.equal(v.revision_info.law_revision_id, revision)
  const roots = one(v.law_full_text, 'LawBody').children.filter(
    (x): x is ElementNode => typeof x !== 'string' && x.tag === 'AppdxTable',
  )
  function pick(title: string) {
    const hits = roots.filter((t) => render(one(t, 'AppdxTableTitle')) === title)
    assert.equal(hits.length, 1)
    return hits[0]
  }
  const points = pick('別表第二'),
    fines = pick('別表第六')
  const profile = (t: ElementNode) => ({
    title: render(one(t, 'AppdxTableTitle')),
    related: render(one(t, 'RelatedArticleNum')),
    sha256: hash(render(t)),
    notes: render(one(t, 'Remarks')),
  })
  const [general, serious, accidents, ...unused] = many(points, 'TableStruct')
  assert.ok(accidents && !unused.length)
  const groups = [general, serious].flatMap((t, part) => {
    const [h, ...lines] = rows(t)
    assert.deepEqual(cells(h).map(render), [part ? '特定違反行為の種別' : '一般違反行為の種別', '点数'])
    assert.equal(lines.length, part ? 6 : 11)
    return lines.map((row, i) => {
      const c = cells(row)
      assert.equal(c.length, 2)
      const [list, number] = c.map(render)
      return {
        part: part + 1,
        row: i + 1,
        labels: parts(list),
        points: at(number, (i) => kana(i) + '点', 62),
      }
    })
  })
  const [h1, h2, ...lines] = rows(fines)
  assert.deepEqual(cells(h1).map(render), ['反則行為の種別', '反則金の額'])
  assert.deepEqual(cells(h2).map(render), ['反則行為の種類', '車両等の種類'])
  assert.equal(lines.length, 66)
  const rates = []
  // Respect the left cell's row span. A row with a new tariff must never
  // be consumed as the next vehicle in the preceding tariff.
  for (let cursor = 0; cursor < lines.length; ) {
    const first = cells(lines[cursor])
    assert.equal(first.length, 3)
    const count = Number(first[0].attr.rowspan ?? 1)
    assert.ok(Number.isSafeInteger(count) && count >= 1 && count <= 4)
    const [ordinal, list, ...rest] = render(first[0]).split('　')
    assert.equal(ordinal, kana(rates.length + 1))
    assert.equal(rest.length, 0)
    const amounts = Array.from({ length: count }, (_, i) => {
      const c = cells(lines[cursor + i])
      assert.equal(c.length, i === 0 ? 3 : 2)
      const [vehicle, amount] = c.slice(-2).map(render)
      return { vehicle, amount, yen: at(amount, money, 40) * 1000 }
    })
    const classes = amounts.flatMap((a) => parts(a.vehicle))
    assert.equal(new Set(classes).size, classes.length)
    rates.push({ no: rates.length + 1, ordinal, labels: parts(list), amounts })
    cursor += count
  }
  assert.equal(rates.length, 20)
  assert.equal(rates.flatMap((r) => r.labels).length, 109)
  return {
    lawId: id,
    revision,
    api,
    points: { ...profile(points), groups },
    fines: { ...profile(fines), rates },
  }
}
function ceiling(raw: unknown) {
  const v = parseDocument(raw)
  assert.equal(v.law_info.law_id, act.id)
  assert.equal(v.revision_info.law_revision_id, act.revision)
  const roots = one(v.law_full_text, 'LawBody').children.filter(
    (x): x is ElementNode => typeof x !== 'string' && x.tag === 'AppdxTable',
  )
  const tables = roots.filter((t) => render(one(t, 'AppdxTableTitle')) === '別表第二')
  assert.equal(tables.length, 1)
  const text = render(tables[0])
  assert.match(text, /反則金の限度額/)
  assert.match(text, /三十キロメートル毎時（高速自動車国道等においては四十キロメートル毎時）以上/)
  assert.match(
    text,
    /大型自動車、中型自動車、準中型自動車、大型特殊自動車、トロリーバス及び路面電車（以下「大型自動車等」という。）/,
  )
  return { lawId: act.id, revision: act.revision, api: actApi, sha256: hash(text), text }
}
type Tables = ReturnType<typeof lawTables>

// These particular CSVs use CRLF records in CP932. Only the first
// record of hansoku_1 has embedded line feeds. Reject a format change.
const vehicles = ['大型車', '普通車', '二輪車', '小型特殊車', '原付車', '軽車両']
const bureau = ['大型車', '普通車', '二輪車', '原付等', '原付等', '原付等']
function csv(k: keyof typeof urls, bytes: Uint8Array) {
  const rows = new TextDecoder('shift_jis', { fatal: true }).decode(bytes).trimEnd().split('\r\n')
  const [header, ...data] = rows
  const clean = header.replace(/"([^",]+)"/g, (_, s: string) => s.replaceAll('\n', '')).split(',')
  const expected = k === 'points' ? 4 : k === 'parking' ? 10 : 7
  if (k === 'fines')
    assert.deepEqual(
      clean.slice(1),
      vehicles.map((v) => '車両等の種類及び反則金額（単位：千円）' + v),
    )
  if (k === 'points')
    assert.deepEqual(clean, [
      '違反行為の種別',
      '点数',
      '酒気帯び点数０．２５未満',
      '酒気帯び点数０．２５以上',
    ])
  if (k === 'parking') {
    assert.deepEqual(clean.slice(0, 4), ['場所', '行為', '場所・方法', '違反類型'])
    assert.deepEqual(
      clean.slice(4).map((c) => c.split('／').at(-1)),
      Array(2).fill(['大型車', '普通車', '二輪車又は原付車']).flat(),
    )
    assert.ok(
      clean[4].includes('標章自動車が専用駐車区間等') && clean[7].includes('一般車両が専用駐車区間等'),
    )
  }
  assert.equal(clean.length, expected)
  assert.equal(data.length, { fines: 98, points: 112, parking: 20 }[k])
  return {
    url: urls[k],
    sha256: hash(bytes),
    rows: data.map((r, i) => {
      assert.doesNotMatch(r, /["\r\n]/)
      const fields = r.split(',')
      assert.equal(fields.length, expected, k + ' ' + (i + 1))
      return fields
    }),
  }
}
type Csv = ReturnType<typeof csv>
type Bundle = { act: ReturnType<typeof ceiling>; law: Tables; police: Record<keyof typeof urls, Csv> }
function canonical(s: string) {
  return s
    .normalize('NFKC')
    .replace(/\s|[()]/g, '')
    .replace('高速道路', '高速')
    .replace('追いつ', '追い付')
    .replace('しゃ断', '遮断')
    .replace(/違反$/, '')
    .replace(/0\.25/g, '〇・二五')
    .replace(/[0-9]+/g, (n) => kana(Number(n)))
}
const firstColumn = (s: string) =>
  s
    .replace('交差点右左折方法違反', '自動車等交差点右左折方法違反')
    .replace(/信号無視(?:赤色等|点滅)$/, '信号無視')
function value(group: Tables['fines']['rates'][number], vehicle: string) {
  const v = group.amounts.filter((a) => parts(a.vehicle).includes(vehicle))
  assert.ok(v.length < 2)
  return v[0]?.yen
}
function inspect({ act: limits, law, police }: Bundle) {
  assert.equal(limits.revision, act.revision)
  assert.equal(limits.sha256, hash(limits.text))
  assert.equal(limits.api, actApi)
  assert.equal(law.lawId, id)
  assert.equal(law.revision, revision)
  assert.equal(law.api, api)
  assert.equal(law.fines.related, '（第四十五条関係）')
  assert.match(ledger.laws.trafficOrder.articles[45].paragraphs[1].text, /別表第六/)
  assert.match(ledger.laws.trafficOrder.articles['33_2'].paragraphs[3].text, /別表第二/)
  assert.ok(law.points.notes.includes('同時に二以上の種別の違反行為に当たるとき'))
  const charges = law.fines.rates.flatMap((r, i) => {
    assert.equal(r.no, i + 1)
    assert.equal(r.ordinal, kana(i + 1))
    for (const a of r.amounts) assert.equal(money(a.yen / 1000), a.amount)
    return r.labels.map((name) => ({ name, r }))
  })
  assert.equal(new Set(charges.map((g) => g.name)).size, 109)
  const points = law.points.groups.flatMap((g) => g.labels.map((name) => ({ name, points: g.points })))
  assert.equal(points.length, 132)
  assert.equal(new Set(points.map((g) => g.name)).size, points.length)
  assert.deepEqual(
    law.points.groups.filter((r) => r.part === 2).map((r) => r.labels.length),
    [2, 2, 2, 2, 2, 4],
  )
  assert.deepEqual(law.points.groups.filter((r) => r.points === 55)[0].labels, [
    '運転傷害等（治療期間三月以上又は後遺障害）',
    '危険運転致傷等（治療期間三月以上又は後遺障害）',
  ])
  let cells = 0,
    blank = 0,
    park = 0
  const checked = new Set<string>()
  for (const [name, ...values] of police.fines.rows) {
    const found = charges.filter((row) => canonical(row.name) === canonical(name))
    assert.equal(found.length, 1, name)
    const { r } = found[0]
    assert.ok(!checked.has(found[0].name), name)
    checked.add(found[0].name)
    for (const [i, amount] of values.entries()) {
      if (amount === '＊') {
        blank++
        continue
      }
      assert.match(amount, /^[1-9]\d*$/)
      assert.equal(Number(amount) * 1000, value(r, bureau[i]), name + ' ' + vehicles[i])
      cells++
    }
  }
  const pointsSeen = new Set<string>()
  for (const [name, score] of police.points.rows) {
    const found = points.filter((row) => canonical(row.name) === canonical(firstColumn(name)))
    assert.equal(found.length, 1, name)
    assert.match(score, /^[1-9]\d*$/)
    assert.equal(Number(score), found[0].points, name)
    assert.ok(!pointsSeen.has(name), name)
    pointsSeen.add(name)
  }
  // Parking CSV rows 5/6 (police permission) and 17–20 (outside the
  // designated space) use the ordinary rate even in the right block.
  for (const [i, row] of police.parking.rows.entries()) {
    for (const [j, amount] of row.slice(4).entries()) {
      if (!/^\d+$/.test(amount)) {
        assert.ok(amount === '-' || amount === '高齢運転者等時間制限駐車区間', amount)
        continue
      }
      const special = j >= 3 && (i < 4 || (i >= 12 && i < 16))
      const name = row[3].slice(0, -1) + '（高齢運転者等専用場所等' + (special ? '' : '以外') + '））'
      const item = charges.find((x) => x.name === name)
      assert.ok(item, name)
      assert.equal(Number(amount) * 1000, value(item.r, bureau[j % 3]), '駐停車 ' + (i + 1) + ' ' + (j + 1))
      checked.add(item.name)
      park++
    }
  }
  assert.deepEqual(
    charges.filter((x) => !checked.has(x.name)).map((x) => x.name),
    ['環状交差点安全進行義務違反', '環状交差点通行車妨害等', '環状交差点左折等方法違反'],
  )
  for (const k of ['points', 'parking', 'fines'] as const) assert.equal(police[k].url, urls[k])
  return {
    names: charges.length,
    pointNames: points.length,
    fineRows: police.fines.rows.length,
    rateCells: cells,
    asterisks: blank,
    parkingCells: park,
    pointRows: pointsSeen.size,
    matched: checked.size,
  }
}

const pinned = (process.argv.find((a) => a.startsWith('--fixtures=')) ?? '').slice(11)
const online = process.argv.includes('--online')
const refresh = process.argv.includes('--refresh')
async function load(url: string, file: string): Promise<Uint8Array> {
  if (pinned) return readFileSync(pinned + '/' + file)
  for (let n = 0; n < 3; n++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(50000) })
      assert.ok(r.ok, url + ' HTTP ' + r.status)
      return new Uint8Array(await r.arrayBuffer())
    } catch (e) {
      if (n === 2) throw e
      await pause(800 * (n + 1))
    }
  }
  throw new Error('出典を取得できません')
}
async function acquire(): Promise<Bundle> {
  const read = async (k: keyof typeof urls) => csv(k, await load(urls[k], k + '.csv'))
  const law = lawTables(JSON.parse(new TextDecoder().decode(await load(api, 'trafficOrder.json'))))
  const limits = ceiling(JSON.parse(new TextDecoder().decode(await load(actApi, 'traffic.json'))))
  return {
    act: limits,
    law,
    police: { fines: await read('fines'), points: await read('points'), parking: await read('parking') },
  }
}
const encode = (v: Bundle) => JSON.stringify(v, null, 2) + '\n'
const fresh = online || refresh || pinned ? await acquire() : undefined
if (fresh) {
  inspect(fresh)
  if (refresh) writeFileSync(local, encode(fresh))
}
const saved: Bundle = JSON.parse(readFileSync(local, 'utf8'))
if (fresh) assert.equal(hash(encode(saved)), hash(encode(fresh)), '施行令又は警視庁の3表に変更があります')
const report = inspect(saved)
assert.equal(report.pointRows, 112)
assert.equal(report.rateCells, 484)
assert.equal(report.asterisks, 104)
assert.equal(report.parkingCells, 78)
const signature = JSON.stringify({ revision, sha256: hash(encode(saved)), ...report }, null, 2) + '\n'
if (refresh) writeFileSync(descriptor, signature)
assert.equal(readFileSync(descriptor, 'utf8'), signature, '照合用のデータに変更があります')
assert.equal(hash(readFileSync(local)), hash(encode(saved)))
console.log('施行令別表第二・第六と警視庁の公表値', report, hash(encode(saved)))
