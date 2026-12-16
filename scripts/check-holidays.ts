// Independent oracle: Cabinet Office holiday CSV, including substitute and bridge days.
import { readFileSync, writeFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'
const url = 'https://www8.cao.go.jp/chosei/shukujitsu/syukujitsu.csv'
const response = await fetch(url, { signal: AbortSignal.timeout(60000) })
assert.ok(response.ok)
const csv = new TextDecoder('shift_jis').decode(await response.arrayBuffer())
const rows = csv
  .split(/\r?\n/)
  .filter((x) => /^202[2-7]\//.test(x))
  .map((line): [day: string, name: string] => {
    const [day, name] = line.split(',')
    assert.ok(day && name, '欠損した日付か祝日名です。')
    return [
      day
        .split('/')
        .map((x) => x.padStart(2, '0'))
        .join('-'),
      name,
    ]
  })
assert.ok(rows.length >= 96)
assert.equal(new Set(rows.map(([day]) => day)).size, rows.length, '重複した祝休日です。')
const filename = 'data/cabinet-holidays.json'
const contents = JSON.stringify({ url, days: Object.fromEntries(rows) }, null, 2) + '\n'
if (process.argv.includes('--refresh')) writeFileSync(filename, contents)
else assert.equal(contents, readFileSync(filename, 'utf8'))
console.log('内閣府・祝日と休日', rows.length, '件')
