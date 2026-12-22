import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { readSeventhLabels } from '../checks/external/seventh-labels.ts'
import { digest } from '../checks/external/sampling.ts'
import { gradeSeventh, grade7, seventhReport, type Attempt7 } from '../checks/external/seventh-report.ts'
import report from '../checks/external/seventh-report.json' with { type: 'json' }
import catalog from '../checks/external/seventh-catalog.json' with { type: 'json' }

const frozen = {
  'scripts/seventh-version.ts': 'eed4aab76b90e2e1b98b1653b0d307b1250f6b29a219fae8d481a2db222b4db6',
  'scripts/seventh-catalog.ts': '8e90d749ea342d66fc861cfc088e6c2e0dc1f526fb32deb6f178787d89d7fd5c',
  'scripts/replay-seventh.ts': '248ef1eff812048f22b366a55c27fbae03cb138928f97429ea1434f06e8c798f',
  'checks/external/seventh-report.ts': 'c8b3d9d51d7d98c9f39291d49d930c967e1e8788d8d7a87f0ad03923db517990',
  'checks/external/seventh-report.json': 'c262d0206445b1e176ae989d26bac4c6233948a4bf5582302288f210e633c62b',
  'checks/external/seventh-catalog.json': '1cf9c2d4c13d8581b0d10ab5d858ea9f255cad598793f26fd975b2d0ceaaa2d1',
  'checks/external/seventh-labels.ts': '028bc6f15bca7532b3ff8187292039be19888423416b6af3e269e21f76089c0a',
  'scripts/seventh-inputs.ts': '518c0fc83cf690995281ccd8e1271a5ec345f9be1cb85210aefcc829d6bebd49',
  'checks/external/seventh.ts': '11f96142c381eefbb652818ba07c570290a06a58691104c587d3813f1dccc07b',
  'checks/external/text-bank.ts': '74fca2f7aa8ba28ed56d28aad25b19b6842929d5adc340e863505f6c2ea4dcd1',
  'scripts/seventh-pages.ts': 'dac22f505955d0d1b1ffc0abb83f00c004bd47b3517441ae399efe2f63fe980a',
  'scripts/comparison-inputs.ts': 'bb3954c253f47b661bb9d83a721a3be2cdf0d6002b0455fe1717084565651eac',
  'scripts/read-seventh.ts': '346051c4ffe2286dc29f15e89e7b06207fa8a2c17fbb21c6021f500fa46c0428',
}
const raw = readFileSync('checks/external/seventh-observed.jsonl', 'utf8')
const rows: Attempt7[] = raw
  .trimEnd()
  .split('\n')
  .map((s) => JSON.parse(s))
const get = (id: string) => rows.find((r) => r.id === id)!
test('第7回の全454件を原本なしで再集計し、表示用の法令・項目と収集・採点コードの指紋を照合する', () => {
  for (const [file, hash] of Object.entries(frozen)) assert.equal(digest(readFileSync(file)), hash, file)
  assert.equal(digest(raw), report.sha256)
  assert.equal(rows.length, 454)
  assert.deepEqual(seventhReport(rows, digest(raw), report.advice), report)
  const originals = readSeventhLabels()
  assert.deepEqual(
    rows.slice(0, 375).map(({ reference, candidate, ...x }) => x),
    originals,
  )
  const byId = new Map(originals.map((r) => [r.id, r]))
  for (const x of rows) {
    assert(!('question' in x))
    if (x.tag === 'paired') {
      assert.equal(x.id, [x.group, ...x.parts.map((x) => x.id)].join('-'))
      for (const p of x.parts) {
        const { section, source, group, ...t } = byId.get(p.id)!
        assert.deepEqual(t, p)
      }
      assert.deepEqual(
        x.expected,
        x.parts.flatMap((t) => t.expected),
      )
      assert.deepEqual(x.guides, [...new Set(x.parts.flatMap((t) => t.guides))])
    }
    for (const side of ['reference', 'candidate'] as const) {
      assert.equal(catalog[side].version, report[side])
      for (const t of [
        ...x[side].observed.selected,
        ...x[side].observed.suggestions,
        ...(side === 'candidate' ? x.expected : []),
      ])
        assert(Object.hasOwn(catalog[side].rules, t), t)
      for (const p of x[side].parts) {
        for (const g of p.guides) assert(Object.hasOwn(report.advice[side], g), g)
        assert(!('question' in p))
      }
    }
  }
  for (const side of ['reference', 'candidate'] as const) {
    const { rules, laws } = catalog[side]
    for (const r of Object.values(rules)) {
      assert.match(r.source.sha256, /^[a-f0-9]{64}$/)
      assert.match(r.source.url, /^https:\/\/laws\.e-gov\.go\.jp\//)
      assert(Object.hasOwn(laws, r.primary))
    }
    for (const g of Object.values(report.advice[side]))
      for (const ref of g.refs) assert(Object.hasOwn(laws, ref), ref)
  }
  assert.throws(() => seventhReport([...rows, rows[0]], digest(raw), report.advice))
  assert.throws(() => seventhReport(rows, digest(raw), { ...report.advice, candidate: {} }))
})
test('判定や案内のない231件は不一致と混ぜず、両方の別件で正しい割当てを求める', () => {
  const { before, after } = report.originals
  assert.deepEqual(before.direct, { n: 41, total: 144 })
  assert.deepEqual(after.direct, { n: 52, total: 144 })
  assert.deepEqual(after.withInputs, { n: 51, total: 144 })
  assert.deepEqual(after.noRelevant, { n: 76, total: 144 })
  assert.deepEqual(after.irrelevant, { n: 13, total: 231 })
  assert.deepEqual(after.outOfScopeOpened, { n: 13, total: 320 })
  assert.equal(after.unaddressed + after.requested, 375)
  for (const [key, n, total] of [
    ['work', 24, 65],
    ['life', 10, 33],
    ['road', 18, 46],
    ['two', 3, 26],
    ['mixed', 13, 53],
  ] as const) {
    const m = report.groups[key].after
    assert.deepEqual(m.direct, { n, total })
    assert.equal(m.assigned.n, m.size)
    assert.equal(m.partly.n + m.direct.n + m.noRelevant.n, total)
    assert.equal(m.direct.total + m.unaddressed, m.size)
  }
  const paired = rows.find((x) => x.group === 'two' && gradeSeventh(x).after.direct)!
  const switched = structuredClone(paired.candidate)
  switched.parts.reverse()
  switched.observed.parts!.reverse()
  const g = grade7(paired, switched)
  assert(g.row.exact && !g.assigned && !g.direct)
  switched.parts.pop()
  assert.throws(() => grade7(paired, switched))
})
test('必要な判定が開かない場合は空欄を正解にしない。関連のない条文や候補を区別する', () => {
  const cases = rows.slice(0, 375).map(gradeSeventh)
  const fields = cases.flatMap((x) => x.after.fields),
    empty = fields.filter((f) => f.wanted === null)
  assert.equal(fields.length, 142)
  assert.equal(empty.filter((f) => f.state === 'correct').length, 68)
  assert.equal(empty.filter((f) => f.state === 'unavailable').length, 63)
  assert.equal(fields.filter((f) => f.wanted !== null && f.state === 'correct').length, 3)
  assert.equal(fields.filter((f) => f.state === 'wrong').length, 0)
  const out = gradeSeventh(get('hiro-61')).after
  assert(out.article && out.noDirect && !out.requested && !out.direct)
  const prompt = gradeSeventh(get('driveY-1')).after
  assert(prompt.prompted && !prompt.requested && prompt.noDirect)
  const falseStart = gradeSeventh(get('driveY-8')).after
  assert.deepEqual(falseStart.row.extra, ['childseat'])
  assert(!falseStart.requested && !falseStart.noDirect)
  const r = get('hiro-39')
  const wrong = structuredClone(r.candidate)
  wrong.parts[0].next.invalid = 'unknown'
  assert.throws(() => grade7(r, wrong))
})
