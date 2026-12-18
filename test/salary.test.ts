import assert from 'node:assert/strict'
import test from 'node:test'
import { assess } from '../src/engine.ts'
import { basicDeduction, earnings, estimate, ceiling } from '../src/consult/salary/tax.ts'
import { salary, salaryBreakdown } from '../src/consult/salary/model.ts'
import { sources } from '../src/consult/salary/sources.ts'
import lock from '../data/salary-sources.lock.json' with { type: 'json' }

test('給与の試算は年収から始め、2026年分の国税と翌年度の台東区モデルを別々に計算する', () => {
  // NTA quick table, with 1,500,000 yen of assumed social insurance.
  const example = estimate(50_000_000, 1_500_000, 'taito')
  assert.equal(example.earned, 48_050_000)
  assert.equal(example.basic, 0)
  assert.equal(example.base, 46_550_000)
  assert.equal(example.income, (46_550_000 * 45) / 100 - 4_796_000)
  assert.equal(example.surtax, 339_181)
  assert.equal(example.local?.ward, 2_796_000)
  assert.equal(example.local?.metro, 1_863_000)
  assert.equal(example.local?.forest, 1000)
  assert.equal(example.total, 21_150_681)
  assert.equal(example.remainder, 27_349_319)
  assert.equal(estimate(50_000_000, 0, 'taito').total, 21_989_856)
  assert.equal(estimate(50_000_000, 2_000_000, 'taito').total, 20_870_956)
  assert.equal(estimate(20_000_000, 0, 'defer').filingThreshold, false)
  assert.equal(estimate(20_000_001, 0, 'defer').filingThreshold, true)
  const s = estimate(5_000_000, 750_000, 'taito')
  assert.equal(s.earned, 3_560_000)
  assert.equal(s.basic, 1_040_000)
  assert.equal(s.income, 88_500)
  assert.equal(s.surtax, 1858)
  assert.equal(s.local?.basic, 430_000)
  assert.equal(s.local?.wardCredit, 1500)
  assert.equal(s.local?.metroCredit, 1000)
  assert.equal(s.local?.residence, 239_500)
  assert.equal(s.total, 330858)
  assert.equal(estimate(7_000_000, 1_000_000, 'taito').total, 663_848)
  for (const item of Object.values(sources)) {
    const source = lock.documents.find((x) => x.url === item.url.split('#')[0])
    assert.match(source!.sha256, /^[a-f0-9]{64}$/)
  }
})

test('給与所得金額表の段差と端数。税目ごとの控除の上限を独立に確認する', () => {
  const levels = [
    [740999, 0],
    [741000, 1000],
    [2190999, 1450999],
    [2191000, 1451000],
    [2192999, 1451000],
    [2193000, 1453000],
    [2195999, 1453000],
    [2196000, 1456000],
    [2199999, 1456000],
    [2200000, 1460000],
    [2203999, 1460000],
    [2204000, 1462800],
    [3599999, 2437200],
    [3600000, 2440000],
    [6599999, 4836800],
    [6600000, 4840000],
    [6600001, 4840000],
    [8499999, 6549999],
    [8500000, 6550000],
  ]
  for (const [g, amount] of levels) assert.equal(earnings(g), amount, String(g))
  for (const [at, prev, next] of [
    [4890000, 1040000, 670000],
    [6550000, 670000, 620000],
    [23500000, 620000, 480000],
    [24000000, 480000, 320000],
    [24500000, 320000, 160000],
    [25000000, 160000, 0],
  ]) {
    assert.equal(basicDeduction(at), prev)
    assert.equal(basicDeduction(at + 1), next)
  }
  for (const [at, prev, next] of [
    [24_000_000, 430000, 290000],
    [24_500_000, 290000, 150000],
    [25_000_000, 150000, 0],
  ]) {
    assert.equal(estimate(at + 1_950_000, 0, 'taito').local?.basic, prev)
    assert.equal(estimate(at + 1_950_001, 0, 'taito').local?.basic, next)
  }
  assert.equal(estimate(1_190_000, 0, 'taito').total, 0)
  assert.equal(estimate(1_190_001, 0, 'taito').total, undefined)
  assert.equal(estimate(1_200_000, 0, 'taito').total, 6500)
  assert.equal(estimate(1_780_999, 0, 'taito').income, 0)
  assert.equal(estimate(1_781_000, 0, 'taito').income, 50)
  assert.equal(estimate(26_950_000, 0, 'taito').local?.wardCredit, 1500)
  assert.equal(estimate(26_950_001, 0, 'taito').local?.wardCredit, 0)
})

test('保留・適用外・誤入力に税金の合計を出さない。保留した税と0円は別', () => {
  const f = { profile: 'standard', gross: 50000000, insurance: 0, locality: 'taito' }
  const standard = assess(salary, f)
  assert.equal(standard.status, 'calculated')
  assert.equal(standard.values.total, 21989856)
  const partial = assess(salary, { ...f, locality: 'defer' })
  assert.equal(partial.status, 'calculated')
  assert.equal(partial.values.national, 17_179_856)
  for (const k of ['residence', 'total', 'forest', 'remainder']) assert.ok(!(k in partial.values))
  for (const [raw, wanted] of [
    [{}, 'missing'],
    [{ profile: 'review' }, 'review'],
    [{ ...f, profile: 'review' }, 'review'],
    [{ ...f, gross: 5000000.1 }, 'invalid'],
    [{ ...f, insurance: null }, 'missing'],
    [{ ...f, insurance: -1 }, 'invalid'],
    [{ ...f, insurance: f.gross + 1 }, 'invalid'],
    [{ ...f, locality: 'unknown' }, 'invalid'],
    [{ ...f, gross: ceiling + 1 }, 'review'],
    [{ gross: ceiling + 1 }, 'review'],
  ] as const) {
    const decision = assess(salary, raw)
    assert.equal(decision.status, wanted)
    assert.deepEqual(decision.values, {})
    assert.equal(salaryBreakdown(raw), undefined)
  }
  assert.equal(assess(salary, { ...f, extra: 'unexpected' }).status, 'invalid')
  for (const n of [-1, Infinity, NaN, 1.2, ceiling + 1]) {
    assert.throws(() => estimate(n, 0, 'taito'))
    assert.throws(() => estimate(ceiling, n, 'defer'))
  }
})
