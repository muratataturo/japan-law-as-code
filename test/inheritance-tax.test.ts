import { cite } from '../src/source.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { verifyFile } from '../src/check-log.ts'
import { engineId, consultId } from '../scripts/engine-id.ts'
import { examples } from '../src/examples/index.ts'
import { decide, getRule } from '../src/registry.ts'
import { progress, start } from '../src/consult/dialog.ts'
import {
  begin,
  createPlan,
  focusTopic,
  itemFor,
  respond,
  reuse,
  confirm,
  editFact,
  removeTopic,
  type Plan,
} from '../src/consult/plan/index.ts'
import { confirmedInputs } from '../src/consult/plan/record.ts'
import { issueLinked } from '../src/consult/plan/family-record.ts'
import { canConfirmBenefits, confirmBenefits } from '../src/consult/plan/death-benefits.ts'
import { combineFamily, separateFamily } from '../src/consult/plan/family.ts'
import { inheritanceTaxRules } from '../src/rules/inheritanceTax.ts'

const question =
  '父が他界。法定相続人は3人、死亡保険金は2000万円、死亡退職金は3000万円。非課税の枠をそれぞれ教えて'
const all = { heirs: true, life: true, pay: true }
const init = begin(question)
function answer(p: Plan, id: string, source?: string) {
  const sample = examples.find((e) => e.id === id)!
  let plan = focusTopic(p, sample.rule)
  if (source) plan = reuse(plan, source)
  for (const [k, v] of Object.entries(sample.facts))
    if (itemFor(plan).session.facts[k] === undefined) plan = respond(plan, k, v)
  return confirm(plan)
}
test('死亡保険金と退職金を混ぜずに確認し、1つでも前提が欠けたら一括操作を拒否する', async () => {
  assert.equal(init.kind, 'plan')
  const plan = init.plan
  assert.equal(canConfirmBenefits(plan), true)
  for (const key of Object.keys(all)) assert.throws(() => confirmBenefits(plan, { ...all, [key]: false }))
  const ready = confirmBenefits(plan, all)
  assert.ok(ready.items.every((p) => p.confirmed))
  const entries = confirmedInputs(ready)
  const record = await issueLinked(entries, engineId, consultId)
  assert.deepEqual(
    record.topics.map((p) => p.decision?.values.included),
    [5000000, 15000000],
  )
  assert.equal((await verifyFile(record, engineId, undefined, consultId)).result, 'match')
  assert.ok(!JSON.stringify(record).includes(question))
  assert.ok(!canConfirmBenefits(ready))
  assert.ok(!canConfirmBenefits(focusTopic(plan, 'deathpay')))
  const changed = respond(editFact(focusTopic(ready, 'lifeallowance'), 'recipients'), 'recipients', 'other')
  assert.equal(progress(itemFor(changed).session).decision.values.included, 20000000)
  assert.equal(itemFor(changed, 'deathpay').confirmed, true)
  for (const q of [
    question.replace('3人', '0人'),
    question.replace('死亡退職金は3000万円', '死亡退職金'),
    question.replace('死亡保険金は2000万円', '死亡保険金'),
    question + '相続放棄した分もある',
    question + '受取人は別',
  ]) {
    const result = begin(q)
    assert.ok(result.kind !== 'plan' || !canConfirmBenefits(result.plan), q)
  }
})
test('人数から課税遺産総額・税額まで、変更や削除があると後続の確認を取り消す。手入力は維持する', async () => {
  const start = createPlan('', ['estate', 'estateprice', 'allowance'])
  const a = answer(start, 'allowance-three')
  const b = answer(a, 'estateprice-twohundred', 'allowance')
  const c = answer(b, 'estate-nta', 'estateprice')
  assert.equal(progress(itemFor(c).session).decision.values.tax, 27000000)
  assert.deepEqual(itemFor(c, 'estate').origins.taxable, { from: 'estateprice', kind: 'result' })
  const entries = confirmedInputs(c)
  const record = await issueLinked(entries, engineId, consultId)
  assert.equal((await verifyFile(record, engineId, undefined, consultId)).result, 'match')
  const corrupt = structuredClone(entries)
  corrupt[0].facts!.taxable = 1
  await assert.rejects(() => issueLinked(corrupt, engineId, consultId))
  const changed = respond(editFact(focusTopic(c, 'allowance'), 'others'), 'others', 2)
  for (const p of [changed, removeTopic(c, 'allowance')]) {
    assert.equal(itemFor(p, 'estateprice').session.facts.count, undefined)
    assert.equal(itemFor(p, 'estateprice').session.facts.net, 200000000)
    assert.equal(itemFor(p, 'estate').session.facts.taxable, undefined)
    assert.equal(itemFor(p, 'estate').confirmed, false)
  }
  const independent = answer(b, 'estate-nta')
  assert.equal(itemFor(removeTopic(independent, 'allowance'), 'estate').confirmed, true)
})
test('家族の一括入力を解除した場合に、それを使った保険金の人数だけを除く', () => {
  const plan = combineFamily(createPlan('', ['inheritance', 'estate', 'lifeallowance']), {
    net: 200000000,
    children: 2,
    spouse: 'yes',
  })
  const ready = answer(plan, 'lifeallowance-over', 'allowance')
  const reset = separateFamily(ready)
  assert.equal(itemFor(reset, 'lifeallowance').session.facts.count, undefined)
  assert.equal(itemFor(reset, 'lifeallowance').session.facts.received, 20000000)
  assert.equal(itemFor(reset, 'lifeallowance').confirmed, false)
})
test('申告書・海外関係・書類だけを聞かれた時は計算を開始しない。曖昧な枠の選択肢を出す', () => {
  for (const q of [
    '配偶者の税額軽減で必要な書類は？',
    '生命保険金を請求するには？',
    '死亡保険金は所得税か相続税か？',
    '相続税の2割加算の申告書の記載例',
    '葬式費用の領収書は必要ですか',
    '障害者の所得税の控除について聞きたい',
    '相続税の障害者控除を前に使った場合の計算は？',
    '葬式代の相場はいくら？',
    '相続の未成年者控除不足額は、制限納税義務者から控除できますか？',
  ])
    assert.equal(begin(q).kind, 'choose', q)
  const alternatives = begin('相続税の非課税枠はいくら？')
  assert.equal(alternatives.kind, 'choose')
  assert.deepEqual(
    alternatives.matches.map((x) => x.id),
    ['allowance', 'lifeallowance', 'deathpay', 'spousecap'],
  )
  for (const rule of inheritanceTaxRules) {
    assert.equal(progress(start(getRule(rule.id)!)).key, 'applicability')
    assert.equal(decide(rule.id, { applicability: 'review' }).status, 'review')
  }
})
test('生前贈与は受贈日や相続を知った日から起算しない。附則と本則を別々に記録', () => {
  const v = decide('giftperiod', { opened: '2026-11-02', applicability: 'standard' })
  assert.equal(v.values.first, '2023-11-02')
  assert.ok(v.refs.some((x) => x === 'estate.19.1'))
  assert.ok(v.refs.some((x) => x === 'estate.r5n3_19.2' && cite(x).location.includes('附則')))
  const result = begin('贈与日は2025年3月15日、相続を知った日は2026年8月1日。生前贈与はいつから加算？')
  assert.equal(result.kind, 'dialog')
  assert.equal(result.session.rule.id, 'giftperiod')
  assert.equal(result.session.facts.opened, undefined)
})
