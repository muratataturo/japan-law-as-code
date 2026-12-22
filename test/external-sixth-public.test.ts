import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { readSixthLabels } from '../checks/external/sixth-labels.ts'
import { gradeSixth, sixthReport, type Attempt6 } from '../checks/external/sixth-report.ts'
import { digest } from '../checks/external/sampling.ts'
import report from '../checks/external/sixth-report.json' with { type: 'json' }

const locked = {
  'scripts/sixth-version.ts': '855c6ad68b27db18a891c2bc07f2cd51f83beadcd389a8045ae7463d15016ca7',
  'scripts/replay-sixth.ts': '4502c49f5cd47a7f0d7fbea3bb999c3ce29f1b3040a908215c628cc42f0f8e09',
  'scripts/read-sixth.ts': '957f1c6a8e561f1f979bceba9c4b9b67d72917261a5a2d991e0e5fe3dacb66f2',
  'scripts/sixth-pages.ts': '373e301bd62470729307d53a359e6403b2ade8dfe3b4184d79809845c7618963',
  'scripts/sixth-examples.ts': '23203c728486f308284ccd58396483f1887680958eec6280700c1c77ecbf08eb',
  'scripts/sixth-inputs.ts': '55ec3a593a8d98ffd5dc33f2753cac64f1c2d03b310f5b2cf1bfbce3ce52df98',
  'checks/external/sixth.ts': 'b618695338d8ee8bb32dd7eb934dd6de3368c245c50a097708fac43cd8929f85',
  'checks/external/sixth-labels.ts': '4651fcbb6baec2c5e5e29e4e84ed326443bd887b56adf5b748f0919b27e29391',
  'checks/external/sixth-report.ts': '200ffa6a0865d80bc6c86f914ad354186cf31a2d1a1722220beb1b6d4f37e24c',
  'checks/external/sixth-report.json': '7ae62ee327af708eb426ce8b86acce2bbbd40c511bf992f7afe666a7e565e5ae',
  'checks/external/sixth-observed.jsonl': '45a445b9663fad8bae7c52532f2d441bdda4ca025dae011a2fcbb6d548af48ab',
}
const raw = readFileSync('checks/external/sixth-observed.jsonl', 'utf8')
const rows: Attempt6[] = raw
  .trimEnd()
  .split('\n')
  .map((line) => JSON.parse(line))

test('第6回の収集・初回の観測と採点・結果を固定。公開ログだけで全グループを再集計できる', () => {
  for (const [path, sha] of Object.entries(locked)) assert.equal(digest(readFileSync(path)), sha, path)
  assert.equal(rows.length, 347)
  assert.deepEqual(sixthReport(rows, digest(raw), report.advice), report)
  const originals = readSixthLabels()
  assert.deepEqual(
    rows.slice(0, 281).map(({ reference, candidate, ...x }) => {
      for (const result of [reference, candidate]) {
        for (const p of result.parts) {
          assert(!('question' in p))
          assert.deepEqual(Object.keys(p.fields), Object.keys(p.next))
        }
      }
      return x
    }),
    originals,
  )
  const ids = new Map(originals.map((x) => [x.id, x]))
  for (const row of rows.slice(281)) {
    assert(row.tag === 'paired')
    for (const part of row.parts) {
      const orig = ids.get(part.id)!
      for (const k of ['expected', 'guides', 'facts', 'note', 'tag', 'gap'] as const)
        assert.deepEqual(part[k], orig[k])
    }
    assert.deepEqual(
      row.expected,
      row.parts.flatMap((p) => p.expected),
    )
    assert.deepEqual(row.guides, [...new Set(row.parts.flatMap((p) => p.guides))])
  }
})
test('第6回は初見と合成の分母を分け、未対応を加点しない。記録の不整合で停止する', () => {
  for (const [key, a, b, c, d, e] of [
    ['consult', 8, 18, 10, 9, 79],
    ['road', 16, 31, 2, 33, 61],
    ['two', 6, 22, 0, 5, 22],
    ['mixed', 23, 44, 0, 13, 44],
  ] as const) {
    const m = report.groups[key].after
    assert.deepEqual(m.inScopeExact, { n: a, total: b })
    assert.equal(m.outOfScopeOpened.n, c)
    assert.deepEqual(m.direct, { n: d, total: e })
    assert.equal(m.unaddressed + m.requested, m.size)
    assert.equal(m.direct.total, m.requested)
    assert.equal(m.assigned.n, m.size)
  }
  assert.throws(() => sixthReport([...rows, rows[0]], digest(raw), report.advice))
  assert.throws(() => sixthReport(rows, digest(raw), { ...report.advice, candidate: {} }))
  const originals = rows.slice(0, 281).map(gradeSixth)
  assert.deepEqual(
    originals.filter((r) => !r.before.direct && r.after.direct).map((r) => r.sample.id),
    ['ish2-3', 'hyogo-19', 'hyogo-22', 'tottori-9', 'tottori-25'],
  )
  assert.equal(originals.filter((r) => r.before.direct && !r.after.direct).length, 0)
  const fields = originals.flatMap((r) => r.after.fields)
  assert.equal(fields.filter((f) => f.wanted !== null && f.state === 'missing').length, 6)
  assert.equal(fields.filter((f) => f.wanted !== null && f.state === 'unavailable').length, 5)
  assert.equal(fields.filter((f) => f.wanted === null && f.state === 'correct').length, 36)
  assert.equal(fields.filter((f) => f.state === 'wrong').length, 0)
})
