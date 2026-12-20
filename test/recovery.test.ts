import test from 'node:test'
import assert from 'node:assert/strict'
import { begin } from '../src/consult/plan/index.ts'
import { showPrinciple, overview } from '../src/consult/plan/overview.ts'
import { observe } from '../checks/external/score.ts'
import { decide } from '../src/registry.ts'
import { estimate } from '../src/consult/salary/tax.ts'
import { issue, replay, digest } from '../src/receipt.ts'
import { engineId } from '../scripts/engine-id.ts'

const input = (taxable: number) => ({ taxable, applicability: 'standard' })
test('課税所得からの本税と復興分。境界、千円未満、円未満と計算範囲', () => {
  for (const [taxable, tax, surtax] of [
    [0, 0, 0],
    [999, 0, 0],
    [1000, 50, 1],
    [19000, 950, 19],
    [20000, 1000, 21],
    [1950999, 97500, 2047],
    [1951000, 97600, 2049],
    [7000000, 974000, 20454],
    [8500000, 1319000, 27699],
    [330000000, 143704000, 3017784],
  ]) {
    const r = decide('income', input(taxable))
    assert.deepEqual(
      r.values,
      { tax, surtax, national: tax + surtax, base: Math.floor(taxable / 1000) * 1000 },
      String(taxable),
    )
    assert.ok(r.refs.includes('recovery.13.1'))
    assert.ok(r.detail.includes('精算前'))
  }
  for (const [facts, status] of [
    [input(330000001), 'review'],
    [{ ...input(7000000), applicability: 'review' }, 'review'],
    [input(-1), 'invalid'],
    [input(1.5), 'invalid'],
    [{ taxable: 7000000 }, 'missing'],
  ] as const) {
    const d = decide('income', facts)
    assert.equal(d.status, status)
    assert.equal(d.values.surtax, undefined)
  }
})
test('課税所得と給与年収を区別し、対象外の年を2026年分に読み替えない', () => {
  for (const q of [
    '所得税と復興特別所得税の計算方法を教えて',
    '復興特別所得税の計算式は？',
    '令和8年分の所得税と復興特別所得税は？',
  ]) {
    assert.deepEqual(observe(q).selected, ['income'], q)
    assert.equal(showPrinciple(q, 'income'), true)
  }
  assert.match(JSON.stringify(overview('income')), /2\.1%/)
  for (const q of [
    '課税所得700万円で所得税と復興特別所得税を計算して',
    '課税所得が700万円。復興特別所得税は？',
  ]) {
    const r = begin(q)
    assert.equal(r.kind, 'dialog')
    assert.deepEqual(r.session.facts, { taxable: 7000000 })
  }
  for (const q of [
    '会社員で年収5000万の税金の内訳は',
    '年収5,000万円の復興特別所得税は？',
    '年収500万円。2026年分の所得税と2027年度の住民税は？',
  ])
    assert.deepEqual(observe(q).selected, ['salary'], q)
  for (const q of [
    '2027年分の所得税と復興特別所得税は？',
    '去年の所得税はいくら？',
    '令和9年分の復興特別所得税は？',
    '復興特別所得税の源泉徴収票の書き方を教えて',
    '来年の防衛特別所得税を計算して',
  ])
    assert.deepEqual(observe(q).selected, [], q)
})
test('給与、課税所得、控除後の値を同じ入力で照合。復興分だけの変更も拒否', async () => {
  for (const gross of [1780999, 1781000, 6600000, 10000000, 50000000, 60000000]) {
    const s = estimate(gross, 0, 'defer')
    const r = decide('income', input(s.taxable))
    assert.deepEqual([s.income, s.surtax, s.national], [r.values.tax, r.values.surtax, r.values.national])
  }
  const log = await issue('income', input(7000000), engineId)
  assert.ok(log.record.citations.some((c) => c.key === 'recovery.13.1'))
  assert.ok(log.record.reading.some((r) => r.url.includes('2026/pdf/060.pdf#page=47')))
  assert.equal(await replay(log, engineId), 'match')
  const altered = structuredClone(log)
  altered.record.decision.values.surtax = 0
  assert.equal(await replay(altered, engineId), 'modified')
  altered.sha256 = await digest(altered.record)
  assert.equal(await replay(altered, engineId), 'mismatch')
})
