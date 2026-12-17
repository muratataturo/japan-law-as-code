// Publish only the explicit public evidence files alongside Vite's static output.
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { engineId } from './engine-id.ts'
import matrix from '../checks/matrix.json' with { type: 'json' }
import { examples } from '../src/examples/index.ts'
import { issue } from '../src/receipt.ts'
assert.equal(matrix.engineId, engineId, '検証レポートが判定コードと一致しません。')
assert.equal(matrix.examples, examples.length)
mkdirSync('dist/data/receipts', { recursive: true })
for (const path of [
  'data/catalog.jsonl',
  'data/wages.json',
  'data/sources.lock.json',
  'data/references.lock.json',
  'data/provisions.json',
  'checks/matrix.json',
  'checks/mutations.json',
  'checks/classifier.json',
  'proofs/results.json',
]) {
  copyFileSync(path, 'dist/data/' + path.split('/').at(-1))
}
function json(name: string, data: unknown) {
  writeFileSync('dist/data/' + name + '.json', JSON.stringify(data, null, 2) + '\n')
}
json('examples', examples)
const digest = createHash('sha256')
for (const e of examples) {
  assert.match(e.id, /^[a-z0-9-]+$/)
  const receipt = await issue(e.rule, e.facts, engineId, e.id)
  assert.equal(receipt.record.decision.status, e.status, e.id)
  for (const [key, value] of Object.entries(e.expected))
    assert.equal(receipt.record.decision.values[key], value, e.id)
  digest.update(e.id + ' ' + receipt.sha256 + '\n')
  json('receipts/' + e.id, receipt)
}
assert.equal(digest.digest('hex'), matrix.exampleDigest, '公開事例と検証レポートの版が違います。')
console.log(examples.length + ' 件の設例と再計算用ログを出力しました。')
