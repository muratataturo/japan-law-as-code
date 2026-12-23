// Compare the original public inputs, including examples whose IDs have been reused with new facts.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
import { compareVersions } from '../src/compare-versions.ts'
import { type Receipt } from '../src/receipt.ts'
import { examples } from '../src/examples/index.ts'
import type { Example } from '../src/examples/types.ts'
import { engineId } from './engine-id.ts'
import lock from '../data/sources.lock.json' with { type: 'json' }

const directory = process.argv[2]
assert.ok(directory, '旧版の配信データのフォルダ (dist/data) を指定してください。')
const read = (name: string) => JSON.parse(readFileSync(join(directory, name + '.json'), 'utf8'))
const { format, commit, asOf, engine, ledger, exampleDigest, examples: count } = read('version')
assert.equal(format, 'jp-law-site/v1')
assert.match(commit, /^[a-f0-9]{40}$/)
assert.match(engine, /^[a-f0-9]{64}$/)
assert.match(ledger, /^[a-f0-9]{64}$/)
const items: Example[] = read('examples')
assert.ok(Array.isArray(items) && items.length > 0)
assert.equal(items.length, count)
const ids = new Set(items.map((e) => e.id))
assert.equal(ids.size, count)
const hash = createHash('sha256')
const changed = { status: 0, values: 0, wording: 0, scope: 0, asOf: 0, citations: 0 }
const outcomes = []
const moved = []
const removed = []
for (const item of items) {
  const { id, rule, facts } = item
  assert.match(id, /^[a-z0-9-]+$/)
  const raw = read('receipts/' + id) as Receipt
  assert.deepEqual(raw.record.example, item, id)
  assert.deepEqual(raw.record.facts, facts, id)
  assert.equal(raw.record.decision.asOf, asOf, id)
  assert.equal(raw.record.decision.rule, rule, id)
  assert.equal(raw.record.decision.status, item.status, id)
  for (const k of item.absent ?? [])
    assert.ok(!Object.hasOwn(raw.record.decision.values, k), item.id + ' ' + k)
  for (const [key, expected] of Object.entries(item.expected))
    assert.equal(raw.record.decision.values[key], expected, id)
  assert.equal(raw.record.engine, engine, id)
  assert.equal(raw.record.ledger, ledger, id)
  const diff = await compareVersions(raw, engineId)
  hash.update(id + ' ' + diff.savedHash + '\n')
  for (const key of Object.keys(changed) as (keyof typeof changed)[]) if (diff.changes[key]) changed[key]++
  const current = examples.find((e) => e.id === id)
  if (!current) removed.push(id)
  else if (current.rule !== rule || !isDeepStrictEqual(current.facts, facts)) moved.push(id)
  if (diff.changes.status || diff.changes.values) {
    const matchingInputs = examples
      .filter((e) => e.rule === rule && isDeepStrictEqual(e.facts, facts))
      .map((e) => e.id)
    outcomes.push({
      id,
      matchingInputs,
      savedHash: diff.savedHash,
      before: diff.saved.status,
      after: diff.current.record.decision.status,
      values: diff.values,
    })
  }
}
assert.equal(hash.digest('hex'), exampleDigest, '以前の版のログ一覧とハッシュが一致しません。')
console.log(
  JSON.stringify(
    {
      previous: { commit, asOf, engine, ledger, exampleDigest },
      current: { asOf: lock.asOf, engine: engineId, ledger: lock.provisionsSha256 },
      compared: count,
      changed,
      outcomes,
      changedInputs: moved,
      removed,
      added: examples.filter((e) => !ids.has(e.id)).map((e) => e.id),
    },
    null,
    2,
  ),
)
