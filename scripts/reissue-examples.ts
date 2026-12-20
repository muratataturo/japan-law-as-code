import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { digest } from '../src/receipt.ts'
import { answerMemo } from '../src/consult/plan/memo.ts'
import { issueLinked, verifyLinked, type WithFamily } from '../src/consult/plan/family-record.ts'
import { engineId, consultId } from './engine-id.ts'
import gallery from '../docs/screenshots/ask-gallery.json' with { type: 'json' }

// Ignore the envelope identities, never a provision, a reference hash, an input
// or a calculation. This script deliberately cannot migrate changed answers.
function content(log: WithFamily) {
  return JSON.parse(
    JSON.stringify(log, function (key, value) {
      if (this === log && ['engine', 'ledger', 'sha256'].includes(key)) return
      if ((key === 'engine' || key === 'ledger') && this.decision && this.facts) return
      if (key === 'sha256' && this.record?.decision && this.record?.facts) return
      return value
    }),
  )
}
const folder = 'docs/screenshots/'
const stored: WithFamily = JSON.parse(readFileSync(folder + 'ask-captured-sum.json', 'utf8'))
const { sha256, sum, ...withoutSum } = stored
assert.ok(sum)
assert.equal(await digest({ ...withoutSum, sum }), sha256)
assert.equal(sha256, '4483fbe546b36216a12a2bf250614d5eed24739fac6ead46fcf9ce22de175b79')
const original = await digest(withoutSum)
assert.equal(original, gallery.example)

const files: Record<string, string> = {}
for (const [name, source] of [
  ['example', { ...withoutSum, sha256: original }],
  ['sum', stored],
] as const) {
  const log = await issueLinked(
    source.inputs,
    engineId,
    consultId,
    source.family?.input,
    source.comparison?.calculation.annual.after,
    source.gift?.input,
    'sum' in source ? source.sum?.input : undefined,
  )
  assert.deepEqual(content(log), content(source), name + ' の判定や根拠が変化しました。')
  assert.equal(await verifyLinked(log, engineId, consultId), 'match')
  files[folder + 'ask-' + name + '.json'] = JSON.stringify(log, null, 2) + '\n'
  files[folder + 'ask-' + name + '.txt'] = answerMemo(log)
  console.log(name, log.sha256)
}
for (const [file, data] of Object.entries(files)) {
  if (process.argv.includes('--update')) writeFileSync(file, data)
  else assert.equal(readFileSync(file, 'utf8'), data, file)
}
