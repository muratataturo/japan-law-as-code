import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { decide } from '../src/registry.ts'
import { taitoExamples } from '../src/examples/taito.ts'
import { taitoSources, feeRates } from '../src/rules/taito.ts'

// The figures are separate image files. A matching HTML page by itself
// does not attest to the numbers shown in the worked example.
export const taitoImages = [
  '3286a7701109bf105177409d9f7396e93eb35b96036a0f4c946ae995442f0561',
  '427ded1332c0d3291ee05c2a32dbb5dd3484f0003c79c7ebb8516f23e5b48038',
  '42967400c550382809c3c4f1a34019b381d49bb5a20c7c917019145121062828',
  '0b379d74ff9ca72456cdbb6dc075bde792b196491b6d6b59631e8310dd5f2577',
  '1c942a3280badcb5f5f5608f6828748604047563163cae9cfe925f9bc9879fe3',
].map((sha256, i) => ({
  url: taitoSources.feeExample.url.replace(/\.html$/, '.images/R8.' + (i + 1) + '.png'),
  sha256,
}))
export function checkTaitoFigure(index: number, bytes: Uint8Array) {
  const saved = taitoImages[index]
  assert.ok(saved)
  assert.equal(
    createHash('sha256').update(bytes).digest('hex'),
    saved.sha256,
    '公表図に差分があります。更新前に原図を再確認してください。 ' + saved.url,
  )
}
// Manual transcription of R8.4 and R8.5. Later instalments are derived
// separately from the ordinance and are not asserted as published figures.
export function checkTaitoModel() {
  const model = taitoExamples.find((e) => e.id === 'taitofee-model')!
  assert.equal(model.kind, 'official')
  assert.deepEqual(model.facts, {
    feePeriod: 'whole',
    feeUnit: 'twoKids',
    feeBasis: 'salary',
    feeHeadBand: 'care',
    feeHeadPay: 4230000,
    feeMateBand: 'younger',
    feeMatePay: 2500000,
    feeKids: 1,
    feeSmall: 0,
  })
  const d = decide('taitofee', model.facts)
  assert.equal(d.status, 'calculated')
  const income = {
    headIncome: 2942400,
    headBase: 2512400,
    mateIncome: 1670000,
    mateBase: 1240000,
    base: 3752400,
    careBase: 2512400,
  }
  for (const [key, expected] of Object.entries(income)) assert.equal(d.values[key], expected, key)
  const rows = feeRates.map(({ id, rate, flat, cap }) => [
    id,
    rate,
    flat,
    Number(d.values[id + 'Flat']) / flat,
    cap,
    d.values[id],
  ])
  assert.deepEqual(rows, [
    ['medical', 751, 47600, 3, 670000, 424605],
    ['senior', 280, 17600, 3, 260000, 157867],
    ['care', 243, 17800, 1, 170000, 78851],
    ['child', 27, 1873, 2, 30000, 13877],
  ])
  assert.equal(d.values.annual, 675200)
  return { income, rows, annual: d.values.annual }
}
