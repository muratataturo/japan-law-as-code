import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { validDate } from '../src/engine.ts'
import { published } from '../checks/wage-2026.ts'
import { asOf } from '../src/source.ts'

const files = {
  history: 'https://saiteichingin.mhlw.go.jp/table/page_list_past.html',
  current: 'https://saiteichingin.mhlw.go.jp/table/page_list_nationallist.html',
}
const path = 'data/wages.json'
const firstDay = '2022-01-01'
type Rate = { from: string; rate: number }
type Data = { files: typeof files; firstDay: string; lastDay: string; regions: Record<string, Rate[]> }
const abbrev = (name: string) => (name === '北海道' ? name : name.replace(/[都府県]$/, ''))
const iso = (era: string, month: string, day: string) =>
  2018 + Number(era) + '-' + month.padStart(2, '0') + '-' + day.padStart(2, '0')
const next = (day: string) => new Date(Date.parse(day) + 86400000).toISOString().slice(0, 10)
async function fetchRows(url: string) {
  const r = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(30000) })
  assert.equal(r.status, 200)
  const html = (await r.text()).replace(/<!--[\s\S]*?-->/g, '')
  return [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)]
    .map((x) =>
      [...x[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((x) => x[1].replace(/<[^>]+>|\s|&emsp;|,/g, '')),
    )
    .filter((x) => x.length > 2)
}
async function download(): Promise<Data> {
  const [past, current] = await Promise.all([fetchRows(files.history), fetchRows(files.current)])
  assert.equal(past.length, 48)
  assert.equal(current.length, 47)
  const regions: Data['regions'] = {}
  for (const [name, amount, effective] of current) {
    assert.match(name, /^[一-龥々]{2,3}[都道府県]$/)
    const historical = past.find((row) => row[0] === abbrev(name))
    assert.ok(historical, name)
    const entries = historical.slice(1).map((text) => {
      const m = text.match(/^(\d+)令和(\d+)年(\d+)月(\d+)日$/)
      assert.ok(m, name + text)
      return { from: iso(m[2], m[3], m[4]), rate: Number(m[1]) }
    })
    const rate = amount.match(/^(\d+)円\(令和(\d+)\.(\d+)\.(\d+)までは(\d+)円\)$/)
    const day = effective.match(/^令和(\d+)\.(\d+)\.(\d+)$/)
    assert.ok(rate, name + amount)
    assert.ok(day, name + effective)
    assert.equal(entries.at(-1)?.rate, Number(rate[5]), name)
    const from = iso(day[1], day[2], day[3])
    assert.equal(next(iso(rate[2], rate[3], rate[4])), from, name)
    regions[name] = [...entries, { from, rate: Number(rate[1]) }]
  }
  return { files, firstDay, lastDay: asOf, regions }
}
function verify(data: Data) {
  assert.deepEqual(data.files, files)
  assert.equal(data.firstDay, firstDay)
  assert.equal(data.lastDay, asOf)
  assert.equal(Object.keys(data.regions).length, 47)
  assert.equal(new Set(published.map((r) => r[0])).size, 47)
  for (const [name, entries] of Object.entries(data.regions)) {
    assert.equal(entries.length, 6, name)
    assert.ok(entries[0].from <= data.firstDay && entries[5].from <= data.lastDay, name)
    for (const [i, e] of entries.entries()) {
      assert.ok(validDate(e.from) && Number.isSafeInteger(e.rate) && e.rate > 0, name)
      if (i > 0) assert.ok(e.from > entries[i - 1].from, name)
    }
    const control = published.find((r) => r[0] === abbrev(name))
    assert.deepEqual([abbrev(name), entries[4].rate, entries[5].rate, entries[5].from], control, name)
  }
}
const refresh = process.argv.includes('--refresh')
const data: Data = refresh ? await download() : JSON.parse(readFileSync(path, 'utf8'))
verify(data)
if (refresh) writeFileSync(path, JSON.stringify(data, null, 2) + '\n')
if (process.argv.includes('--online')) assert.deepEqual(await download(), data)
console.log('地域別最低賃金 47都道府県 × 6年度。令和8年度の新旧金額・発効日を別資料と照合しました。')
