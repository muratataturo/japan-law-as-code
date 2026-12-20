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
      if (this === log && ['engine', 'ledger', 'consult', 'sha256'].includes(key)) return
      if ((key === 'engine' || key === 'ledger') && this.decision && this.facts) return
      if (key === 'sha256' && this.record?.decision && this.record?.facts) return
      return value
    }),
  )
}
const folder = 'docs/screenshots/'
// Keep the first capture. A separate browser run includes the 2026 NTA
// booklet and the two income-tax subtotals in the nested rule receipts.
const previous: WithFamily = JSON.parse(readFileSync(folder + 'ask-captured-sum.json', 'utf8'))
const { sha256: previousHash, sum: previousSum, ...previousRest } = previous
assert.equal(previousHash, '4483fbe546b36216a12a2bf250614d5eed24739fac6ead46fcf9ce22de175b79')
assert.equal(await digest({ ...previousRest, sum: previousSum }), previousHash)
assert.equal(await digest(previousRest), gallery.example)
const stored: WithFamily = JSON.parse(readFileSync(folder + 'ask-captured-income.json', 'utf8'))
assert.deepEqual(stored.inputs, previous.inputs)
assert.deepEqual(stored.comparison?.calculation, previous.comparison?.calculation)
assert.ok('estimate' in stored.topics[0] && 'estimate' in previous.topics[0])
assert.deepEqual(stored.topics[0].estimate, previous.topics[0].estimate)
assert.deepEqual(stored.gift, previous.gift)
assert.deepEqual(stored.sum, previous.sum)
const { sha256, sum, ...withoutSum } = stored
assert.ok(sum)
assert.equal(await digest({ ...withoutSum, sum }), sha256)
assert.equal(sha256, '4369dfa16e04b8181a64a3604370fec647109856c6cd7136f40aafc3b78f1189')
const original = await digest(withoutSum)
assert.equal(original, '3ab6ce51bb849ef8d0d7174358b72cf78e3d19599c8b3db4f42adb849fecfa50')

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
  // The permitted sharing list is versioned with the compound calculator.
  // Check both version identities before comparing the unchanged inputs and results.
  assert.equal(source.consult, '8d070ae8234d3843b2f597cc2e2410ab309dcc971f0008076270b8533398d6a0')
  assert.equal(log.consult, consultId)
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
