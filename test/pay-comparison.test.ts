import test from 'node:test'
import assert from 'node:assert/strict'
import { engineId, consultId } from '../scripts/engine-id.ts'
import { verifyFile } from '../src/check-log.ts'
import { digest } from '../src/receipt.ts'
import { confirmedInputs } from '../src/consult/plan/record.ts'
import { combineFamily } from '../src/consult/plan/family.ts'
import { issueLinked } from '../src/consult/plan/family-record.ts'
import { comparePay } from '../src/consult/plan/pay-comparison.ts'
import { salaryPair, salaryFacts } from '../src/consult/plan/salary-input.ts'
import {
  begin,
  proposedComparison,
  startComparison,
  itemFor,
  confirmedComparison,
  respond,
  confirm,
  removeTopic,
  includeTopic,
  setComparison,
  focusTopic,
} from '../src/consult/plan/index.ts'

const example = '年収5000万円と年収6000万円、税金と手取りはどれだけ変わる？'
const base = { gross: 50000000, insurance: 0, profile: 'example', locality: 'taito' }
function plan(q = example) {
  const result = begin(q)
  assert.equal(result.kind, 'plan', q)
  return result.plan
}
test('単位が明示され、比較したい年収が二つあるときだけ提案する。入力の確定とは分ける', () => {
  for (const [q, a, b] of [
    [example, 50000000, 60000000],
    ['年収500万円と700万円で税金はいくら変わる？', 5000000, 7000000],
    ['２０２６年、年収が５，０００万から４千万円に減ると手取りは？', 50000000, 40000000],
    ['給与収入五百万円と九百万円、税の差が知りたい', 5000000, 9000000],
    ['年俸1億2000万と年俸2億。所得税を比べたい', 120000000, 200000000],
    ['年収0円→500万円なら税金は？', 0, 5000000],
    ['年収500万 vs 600万 手取りは？', 5000000, 6000000],
  ] as const) {
    const p = plan(q)
    assert.deepEqual(salaryFacts(q), {}, q)
    assert.deepEqual(proposedComparison(p), [a, b], q)
    assert.equal(confirmedComparison(p), undefined)
    const result = startComparison(p, 'quick')
    assert.deepEqual(itemFor(result).session.facts, { ...base, gross: a })
    assert.equal(confirmedComparison(result), b)
    assert.equal(proposedComparison(result), undefined)
  }
  for (const q of [
    '年収500万か600万で税金はどう変わる？',
    '年収500万円〜800万円の税金の差は？',
    '年収500万と600万で税金は？',
    '年収500と600万で税金の差は？',
    '年収1,00万と600万で税金の差は？',
    '年収500万円と600万円と700万円を比較したい',
    '年収500万と600万、さらに年収800万円。税の差は？',
    '年収500万と500万の手取りの差は？',
    '世帯年収500万と600万を比べたときの税金は？',
    '昨年の年収500万と600万で手取りの差は？',
    '年収500万と600万、妻を扶養して手取りの差は？',
    '年収500万と600万で社保30万円、税金の差は？',
    '年収500万と4億円、税金の違いは？',
    '手取り年収500万と700万の税金の違いは？',
    '年収5 00万と700万の税金の違いは？',
    '年収500万と700万程度の税金の差は？',
    '年収500万円と700万円以上の税金の差は？',
    '年収500万と700万で副業あり。税金の差は？',
    '年収500万と700万円、川崎市に住んだ場合の税金の差は？',
  ])
    assert.equal(salaryPair(q), undefined, q)
})

test('差額を符号つきで再計算し、増収分を税額と差引額に分ける。片方が保留なら確定分だけ', () => {
  const c = comparePay(base, 60000000)
  assert.deepEqual(
    c.rows.map((r) => r.delta),
    [4500000, 94500, 1000000, 0],
  )
  assert.equal(c.tax.delta, 5594500)
  assert.equal(c.balance?.delta, 4405500)
  for (const a of [0, 1190001, 5000000, 20000000, 20000001, 330000000]) {
    for (const b of [1, 1190000, 2200000, 2193000, 5000000, 19999999, 60000000, 330000000]) {
      if (a === b) continue
      const x = comparePay({ ...base, gross: a }, b)
      const y = comparePay({ ...base, gross: b }, a)
      assert.equal(x.tax.delta + y.tax.delta, 0)
      assert.equal(
        x.tax.delta,
        x.rows.reduce((s, row) => s + row.delta, 0),
      )
      assert.equal(x.second.filingThreshold, b > 20000000)
      if (x.balance) assert.equal(x.balance.delta + x.tax.delta, b - a)
      else assert.equal(x.rows.length, 2)
    }
  }
  for (const c of [
    comparePay({ ...base, locality: 'defer' }, 5000000),
    comparePay(base, 1190001),
    comparePay({ ...base, gross: 1190001 }, 5000000),
  ]) {
    assert.equal(c.balance, undefined)
    assert.equal(c.rows.length, 2)
    assert.ok(c.pending)
  }
  for (const bad of [NaN, 1.1, -1, 330000001, 50000000, Infinity, Number.MAX_SAFE_INTEGER])
    assert.throws(() => comparePay(base, bad))
  assert.throws(() => comparePay({ ...base, insurance: 100000 }, 99999))
})

test('比較先と保険料の制約、変更と解除、保留中の比較をログに出さない', () => {
  const p = startComparison(plan(), 'custom')
  assert.equal(confirmedComparison(p), undefined)
  assert.throws(() => setComparison(p, 2000000))
  assert.deepEqual(confirmedInputs(p), [{ id: 'salary' }])
  const ready = respond(respond(p, 'insurance', 1500000), 'locality', 'taito')
  assert.equal(confirmedComparison(ready), undefined)
  const a = confirm(ready)
  assert.equal(confirmedComparison(a), 60000000)
  assert.equal(confirmedComparison(setComparison(a)), undefined)
  assert.throws(() => setComparison(a, 1499999))
  assert.equal(respond(setComparison(a, 1600000), 'insurance', 1800000).compareGross, undefined)
  assert.equal(respond(a, 'gross', 60000000).compareGross, undefined)
  assert.equal(removeTopic(includeTopic(a, 'leave'), 'salary').compareGross, undefined)
})

test('比較結果の再現と改変の検出。相続の連携と同居させても元の質問は残さない', async () => {
  const p = startComparison(plan(), 'quick')
  const verify = async (v: unknown) => (await verifyFile(v, engineId, undefined, consultId)).result
  const f = { spouse: 'yes', children: 2, net: 100000000 } as const
  const all = combineFamily(focusTopic(includeTopic(includeTopic(p, 'inheritance'), 'estate')), f)
  for (const state of [p, all]) {
    const r = await issueLinked(
      confirmedInputs(state),
      engineId,
      consultId,
      state.family,
      confirmedComparison(state),
    )
    assert.equal(await verify(r), 'match')
    assert.equal(JSON.stringify(r).includes(example), false)
    assert.ok(r.comparison?.income.record.citations.length)
    const { sha256: _, ...body } = r
    body.comparison!.calculation.tax.delta++
    assert.equal(await verify(r), 'modified')
    assert.equal(await verify({ ...body, sha256: await digest(body) }), 'mismatch')
    body.comparison!.version = 'other'
    assert.equal(await verify({ ...body, sha256: await digest(body) }), 'version')
  }
  await assert.rejects(
    issueLinked([{ id: 'adult', facts: { age: 20 } }], engineId, consultId, undefined, 60000000),
  )
})
