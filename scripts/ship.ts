// Publish only the explicit public evidence files alongside Vite's static output.
import { mkdirSync, writeFileSync } from 'node:fs'
import { bundleFiles, jsonBytes } from './public-files.ts'
import { receiptPath } from '../src/audit-public.ts'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { engineId } from './engine-id.ts'
import matrix from '../checks/matrix.json' with { type: 'json' }
import { examples } from '../src/examples/index.ts'
import { issue } from '../src/receipt.ts'
assert.equal(matrix.engineId, engineId, '検証レポートが判定コードと一致しません。')
assert.equal(matrix.examples, examples.length)
mkdirSync('dist/data/articles', { recursive: true })
mkdirSync('dist/data/receipts', { recursive: true })
for (const [path, data] of bundleFiles()) writeFileSync('dist/' + path, data)
const digest = createHash('sha256')
for (const e of examples) {
  assert.match(e.id, /^[a-z0-9-]+$/)
  const receipt = await issue(e.rule, e.facts, engineId, e.id)
  assert.equal(receipt.record.decision.status, e.status, e.id)
  for (const k of e.absent ?? []) assert.ok(!Object.hasOwn(receipt.record.decision.values, k), e.id + ' ' + k)
  for (const [key, value] of Object.entries(e.expected))
    assert.equal(receipt.record.decision.values[key], value, e.id)
  digest.update(e.id + ' ' + receipt.sha256 + '\n')
  writeFileSync('dist/' + receiptPath(e.id), jsonBytes(receipt))
}
assert.equal(digest.digest('hex'), matrix.exampleDigest, '公開事例と検証レポートの版が違います。')
console.log(examples.length + ' 件の設例と再計算用ログを出力しました。')
