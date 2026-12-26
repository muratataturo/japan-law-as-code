import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import sample from './basic-simulator.json' with { type: 'json' }
import lock from '../data/references.lock.json' with { type: 'json' }
import { basicReading } from '../src/rules/basic-benefit.ts'
import { decide } from '../src/registry.ts'

export const digest = (data: string | Buffer) => createHash('sha256').update(data).digest('hex')

export function checkSimulator(live?: number[][]) {
  const { bands, rowsPerBand, monthlyFirst, monthlyIncrement, url, sourceSha256 } = sample
  assert.equal(basicReading.estimate.url, url)
  const document = lock.documents.find((item) => item.url === url)
  assert.equal(document?.sha256, sourceSha256)
  assert.deepEqual(
    bands.map((item) => item.age),
    [29, 44, 59, 64],
  )
  assert.deepEqual([monthlyFirst, monthlyIncrement, rowsPerBand], [1, 30, 18222])
  if (live) assert.equal(live.length, bands.length)
  for (const [index, { age, sha256, examples }] of bands.entries()) {
    const values: number[] = []
    if (live) assert.equal(live[index].length, rowsPerBand)
    for (let n = 0; n < rowsPerBand; n++) {
      const monthlyWage = monthlyFirst + n * monthlyIncrement
      const d = decide('jobdaily', { basicAge: age, basis: 'month', monthlyWage })
      const actual = d.values.jobDaily
      assert.equal(d.status, 'calculated')
      assert(typeof actual === 'number' && Number.isSafeInteger(actual))
      if (live) assert.equal(actual, live[index][n], `離職時${age}歳・月額${monthlyWage}円で公的試算と不一致`)
      values.push(actual)
    }
    for (const [monthly, expected] of examples)
      assert.equal(values[(monthly - monthlyFirst) / monthlyIncrement], expected)
    assert.equal(digest(JSON.stringify(values)), sha256, `${age}歳の保存した観測結果と不一致`)
  }
  return bands.length * rowsPerBand
}
