import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { digest } from '../checks/external/sampling.ts'

// The replay commands compare the scripts with their registered commits.
// Run the same guard on shallow checkouts, even without local FAQ archives.
const frozen = {
  'checks/external/fifth-report.ts': 'e9f2c91460e556e413f3f020ab272313d18e3afc667005c4c8c03de81394b039',
  'checks/external/fifth-labels.ts': 'e2ebbfe48d360c3c57a425180b1e029d39858e5b8497490882027899546d1d2a',
  'checks/external/fifth.ts': '871a6971d677aa0fd79a91c8273c6bc8a6e4a70c8c6fe9367236206a538aaaf1',
  'checks/external/fourth-report.ts': '319e8ba8c1a0be5b1af26397a4f838202cfb040cc33025288a8601c4830fff47',
  'checks/external/fourth.ts': 'c8dfabeb94df0cd2433671a004581a621312a15b87fea83fd005e609920c7380',
  'scripts/fifth-inputs.ts': 'fe7660ac1d0fd7cf7e50c721862166335e092d79ff0d69aff96f8f53c44bb6af',
  'scripts/fifth-pages.ts': '69871ce5a2ae5af29a1b89034eab9ef7747b969f669c5ae143d48a80f88b53c8',
  'scripts/read-fifth.ts': '9a074e88c6dd6d5dfdbd197a519869b8fc4f58e320c7016cc6445914d819190f',
  'scripts/read-fourth.ts': 'a3159b34f08565accf7e8670150f9974cbce5cd3631b391ccec3c0791ea91f97',
  'scripts/third-version.ts': '1902dc6c1dfe7934f63b55467bcf8785a5b180794bac9dba6e82a6a17e7870f7',
  'scripts/external-history.ts': '99860f6ab650923d38f58291900bc8adcc373715c395780bf620916ba9ef9c83',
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
