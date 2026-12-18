import assert from 'node:assert/strict'
import test from 'node:test'
import { engineId, consultId } from '../scripts/engine-id.ts'
import { verifyFile } from '../src/check-log.ts'
import { digest } from '../src/receipt.ts'
import { decide } from '../src/registry.ts'
import {
  applyGift,
  clearGift,
  confirmedGift,
  categorizeGift,
  suggestedGift,
  canGuideGift,
  type GiftInput,
} from '../src/consult/plan/gift.ts'
import { issueLinked } from '../src/consult/plan/family-record.ts'
import { confirmedInputs } from '../src/consult/plan/record.ts'
import {
  createPlan,
  confirm,
  focusTopic,
  itemFor,
  removeTopic,
  editFact,
  respond,
  setComparison,
} from '../src/consult/plan/index.ts'

const q = '年収5000万の税金と、親から500万もらった分の税金について教えて'
const parent = { amount: 5000000, donor: 'ascendant', age: 'adult' } as const
const other = { amount: 5000000, donor: 'other', age: 'unused' } as const
const verify = async (v: unknown) => (await verifyFile(v, engineId, undefined, consultId)).result
test('国税庁No.4408の500万円の設例。年初の年齢と直系尊属の関係で区分を決める', () => {
  const general = categorizeGift(other)
  assert.equal(decide('gift', general.facts).values.tax, 530000)
  const special = categorizeGift(parent)
  assert.equal(decide('gift', special.facts).values.tax, 485000)
  assert.equal(special.source.url, 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/zoyo/4408.htm')
  assert.match(special.source.sha256, /^[a-f0-9]{64}$/)
  const under = categorizeGift({ ...parent, age: 'minor' })
  assert.deepEqual(under.facts, general.facts)
  assert.notEqual(under.reason, general.reason)
  for (const amount of [
    1, 1099999, 1100000, 1100001, 1101000, 3100000, 5000000, 5100000, 10000000, 1000000000000,
  ]) {
    for (const g of [parent, other]) {
      const { facts } = categorizeGift({ ...g, amount })
      assert.equal(facts.general + facts.preferred, amount)
      assert.equal(facts.preferred, g.donor === 'ascendant' ? amount : 0)
      const r = decide('gift', facts)
      assert.equal(r.status, 'calculated')
      assert.equal(r.values.base, Math.max(0, Math.floor((amount - 1100000) / 1000) * 1000))
    }
  }
  for (const bad of [
    null,
    {},
    ...[-1, 0, 1.1, NaN, Infinity, 1_000_000_000_001].map((amount) => ({ ...parent, amount })),
    { ...parent, extra: 'name' },
    { ...parent, age: 'unused' },
    { ...other, age: 'adult' },
    { ...parent, donor: 'unknown' },
  ])
    assert.throws(() => categorizeGift(bad as GiftInput))
})
test('贈与候補に年収、返済、複数の受取金、税額や古い年の金額を混ぜない', () => {
  assert.equal(suggestedGift(q), 5000000)
  assert.equal(suggestedGift('給与が年800万円、親から300万円の贈与、相続もある。'), 3000000)
  assert.equal(suggestedGift('祖父から五百万円をもらった。贈与税は？'), 5000000)
  assert.equal(suggestedGift('贈与が５，０００万円で税金は？'), 50000000)
  for (const s of [
    '年収500万円の贈与について',
    '父から5,0万円もらった',
    '親から500万と祖母から300万もらった',
    '親から300万円返してもらった',
    '父から5 00万もらった',
    '親から-500万もらった',
    '親から500もらった',
    '贈与税額は500万',
    '母から500万円もらった。生活費です',
    '年収が1000万円で、贈与税は500万円',
    '贈与300万から500万',
    '昨年の贈与が500万円',
    '複数の贈与が500万円',
  ])
    assert.equal(suggestedGift(s), undefined, s)
  for (const s of [
    '2024年の贈与',
    '令和7年の贈与',
    '相続時精算課税です',
    '祖父からの教育資金',
    '配偶者控除も使います',
    '法人からの贈与',
  ])
    assert.equal(canGuideGift(s), false, s)
})
test('給与と贈与を独立に確定し、贈与の再入力・解除後に古い区分を持ち越さない', async () => {
  let p = focusTopic(createPlan(q, ['salary', 'gift']), 'salary')
  p = respond(respond(respond(p, 'profile', 'standard'), 'insurance', 1500000), 'locality', 'taito')
  p = focusTopic(setComparison(confirm(p), 60000000), 'gift')
  const draft = applyGift(p, parent)
  assert.equal(confirmedGift(draft), undefined)
  assert.deepEqual(confirmedInputs(draft)[1], { id: 'gift' })
  assert.deepEqual(itemFor(draft).session.facts, categorizeGift(parent).facts)
  assert.throws(() => editFact(draft, 'general'))
  assert.throws(() => respond(draft, 'preferred', 0))
  const a = confirm(draft)
  assert.equal(confirmedGift(a)?.amount, 5000000)
  assert.equal(itemFor(a, 'salary').session.facts.gross, 50000000)
  assert.equal(removeTopic(a, 'gift').gift, undefined)
  const clear = clearGift(a)
  assert.deepEqual(itemFor(clear).session.facts, {})
  assert.equal(clear.gift, undefined)
  const e = applyGift(a, other)
  assert.equal(confirmedGift(e), undefined)
  assert.deepEqual(itemFor(e).session.facts, categorizeGift(other).facts)
  assert.throws(() => applyGift(respond(clear, 'general', 5000), parent))
  const log = await issueLinked(
    confirmedInputs(a),
    engineId,
    consultId,
    undefined,
    a.compareGross,
    confirmedGift(a),
  )
  assert.equal(await verify(log), 'match')
  assert.equal(log.comparison?.calculation.tax.delta, 5594500)
  assert.ok(log.gift)
  assert.equal(JSON.stringify(log).includes(q), false)
  await assert.rejects(issueLinked(confirmedInputs(a), engineId, consultId, undefined, undefined, other))
  const { sha256: _, ...body } = log
  body.gift!.calculation.reason = '書き換え'
  assert.equal(await verify(log), 'modified')
  assert.equal(await verify({ ...body, sha256: await digest(body) }), 'mismatch')
  body.gift!.version = 'newer'
  assert.equal(await verify({ ...body, sha256: await digest(body) }), 'version')
})
