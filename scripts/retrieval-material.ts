import { inputs, lawKeys, urlFor, verifyInput, type Input } from '../checks/retrieval/material.ts'
import plan from '../checks/retrieval/plan.json' with { type: 'json' }
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'

const args = process.argv.slice(2)
assert.ok(args.length === 0 || (args.length === 1 && args[0] === '--download'))
const root = '.local/lawqa/'
mkdirSync(root, { recursive: true })
async function check(input: Input) {
  const file = root + input
  if (args.length) {
    const r = await fetch(urlFor(input), { signal: AbortSignal.timeout(60000), redirect: 'error' })
    if (!r.ok) throw Error(input + ' HTTP ' + r.status)
    const raw = new Uint8Array(await r.arrayBuffer())
    verifyInput(input, raw)
    writeFileSync(file, raw)
  }
  const bytes = readFileSync(file)
  verifyInput(input, bytes)
  return bytes
}
// Byte checks only. Do not parse or echo any question until the search code is frozen.
for (const input of inputs) await check(input)
const fromBase = (name: string) =>
  execFileSync('git', ['show', plan.base + ':data/' + name], { maxBuffer: 10_000_000 })
const laws = lawKeys(
  readFileSync(root + 'law_list.json'),
  fromBase('articles.lock.json'),
  fromBase('catalog.jsonl'),
)
console.log('原本2件のSHA-256が一致。設問は未展開。')
console.table(laws.map(({ revision, added }) => ({ revision, added })))
