import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { digest } from '../checks/external/sampling.ts'

// The replay commands compare the scripts with their registered commits.
// Run the same guard on shallow checkouts, even without local FAQ archives.
const frozen = {
  'checks/external/pair.ts': '1710322eab2bb07053e69f9c04cbc4c0d0c77d33b90688aff946660e46ff9639',
  'checks/external/sampling.ts': '05141c11cf5bd3a965e9092e2f03e39b465a5bddf59c8e55d2b230f1e493fe9a',
  'checks/external/third.ts': '385b82d6b763f0a636cf206c65d3ad828cf4e24d0357d2520f2d13a80dd13e6a',
  'scripts/read-third.ts': '73630991829d60f5655e5b75b140d22c67e6d5b00e690de8a5fb6671898a6197',
  'checks/external/third-labels.ts': '6940e26ad88cab83fc6a1a247073d86619813687664492a58ab0536737e27681',
  'scripts/third-inputs.ts': '939a83dddba03f3a5036f2d13769ca24af09cbfa1ed991cdf650f888e9c85a57',
  'checks/external/third-report.ts': 'd614c7586c830e503df9e00962bfd6244ba0156d9c7e44f0bb6a70944ea8d97e',
  'checks/external/score.ts': '729fd15afc214ef5b6d41fc7d6cf2e33730bd385a87ef1e4b8502acc8a4c0c99',
  'scripts/external-runtime.ts': 'e0332ccbbf5119deb9301ed902c47fe974ac09ceccbf4e0c26f9ab57fd88cc0d',
}
test('過去の外部評価が原本照合に使うコードを、新しい評価の追加で書き換えない', () => {
  for (const [path, sha] of Object.entries(frozen)) assert.equal(digest(readFileSync(path)), sha, path)
})
