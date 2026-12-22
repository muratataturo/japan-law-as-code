import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { parseSnapshot } from './source-format.ts'
import { periods, selectedDates, collectDates, verifyDates, type Transitions } from './transition-data.ts'
const data = parseSnapshot(JSON.parse(readFileSync('data/provisions.json', 'utf8')))
const path = 'data/family-transition.json'
const args = process.argv.slice(2)
assert.ok(!args.length || (args.length === 1 && ['--online', '--record'].includes(args[0])))
const result: Transitions = {}
if (args.length) {
  for (const key of Object.keys(periods) as (keyof typeof periods)[]) {
    const files: unknown[] = []
    for (const day of selectedDates) {
      const url =
        'https://laws.e-gov.go.jp/api/2/law_data/' +
        data.laws[key].id +
        '?asof=' +
        day +
        '&response_format=json&omit_amendment_suppl_provision=true'
      const r = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(60000) })
      if (!r.ok) throw Error(key + ' ' + r.status)
      files.push(await r.json())
    }
    Object.assign(result, collectDates(key, data, files))
  }
  verifyDates(data, result)
  const serialized = JSON.stringify(result, null, 2) + '\n'
  if (args[0] === '--record') writeFileSync(path, serialized, { flag: 'wx' })
  else assert.equal(readFileSync(path, 'utf8'), serialized)
}
const checked = verifyDates(data, JSON.parse(readFileSync(path, 'utf8')))
console.log(selectedDates.join(' → '), checked + '項の期間の変更を照合しました。')
