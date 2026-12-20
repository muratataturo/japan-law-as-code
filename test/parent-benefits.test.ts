import test from 'node:test'
import assert from 'node:assert/strict'
import { begin, createPlan, editFact, focusTopic, itemFor, respond } from '../src/consult/plan/index.ts'
import {
  leaveDatesDraft,
  confirmLeaveDates,
  leaveDatesResult,
  topUpDraft,
  confirmTopUp,
  topUpResult,
} from '../src/consult/plan/parent-benefits.ts'
import { confirmedInputs, issueConsult, verifyConsult } from '../src/consult/plan/record.ts'
import { engineId, consultId } from '../scripts/engine-id.ts'
import { decide } from '../src/registry.ts'
import { observe } from '../checks/external/score.ts'
import { parentBenefitIds } from '../src/router/parent-benefits.ts'
import { parentBenefitsRules } from '../src/rules/parentBenefits.ts'
import { parentBenefitsExamples } from '../src/examples/parentBenefits.ts'
import { proposals } from '../src/consult/dialog.ts'
import { getRule } from '../src/registry.ts'

const yes = { applicability: 'standard' }
function plan(q: string) {
  const result = begin(q)
  assert.equal(result.kind, 'plan')
  return result.plan
}
test('育休と給付は子の生年月日を確認してから比較し、訂正したら両方に反映する', async () => {
  const a = plan('2026年4月1日生まれです。育休の最終日と育児休業給付の対象最終日を教えて')
  assert.equal(leaveDatesDraft(a)?.born, '2026-04-01')
  assert.equal(leaveDatesResult(a), undefined)
  assert.throws(() => confirmLeaveDates(a, '2026-04-01', 'ordinary', false))
  assert.throws(() => confirmLeaveDates(a, '2026-04-31', 'ordinary', true))
  assert.throws(() => confirmLeaveDates(a, '2026-04-01', 'unknown', true))
  const b = confirmLeaveDates(a, '2026-04-01', 'ordinary', true)
  assert.deepEqual(leaveDatesResult(b), {
    born: '2026-04-01',
    stage: 'ordinary',
    last: '2027-03-31',
    end: '2027-03-30',
  })
  assert.equal(itemFor(b, 'benefitend').origins.born.from, 'parentend')
  const receipt = await issueConsult(confirmedInputs(b), engineId, consultId)
  assert.equal(await verifyConsult(receipt, engineId, consultId), 'match')
  const c = respond(editFact(focusTopic(b, 'parentend'), 'born'), 'born', '2026-03-31')
  assert.equal(itemFor(c, 'benefitend').confirmed, false)
  assert.equal(itemFor(c, 'benefitend').session.facts.born, undefined)
  assert.equal(leaveDatesResult(focusTopic(c)), undefined)
  assert.equal(
    leaveDatesDraft(createPlan('上の子と下の子で比べたい', ['parentend', 'benefitend'])),
    undefined,
  )
  const leap = confirmLeaveDates(a, '2024-02-29', 'second', true)
  assert.equal(leaveDatesResult(leap)?.end, '2026-02-27')
})
test('支援給付と基礎の給付が同じ対象のときに合算し、給与調整で不支給なら合算を止める', async () => {
  const a = plan('産後パパ育休の給付と上乗せはいくら？賃金日額1万円です')
  assert.equal(topUpDraft(a)?.daily, 10000)
  const input = { daily: 10000, days: 14, partner: 'exception', wage: 0, checked: true }
  const b = confirmTopUp(a, input)
  assert.deepEqual(topUpResult(b), { base: 93800, extra: 18200, total: 112000, days: 14 })
  assert.equal(itemFor(b, 'supportpay').origins.wageDay.from, 'birthpay')
  assert.equal(itemFor(b, 'supportpay').origins.supportDays, undefined)
  const receipt = await issueConsult(confirmedInputs(b), engineId, consultId)
  assert.equal(await verifyConsult(receipt, engineId, consultId), 'match')
  const c = respond(editFact(focusTopic(b, 'birthpay'), 'wageDay'), 'wageDay', 9000)
  assert.equal(itemFor(c, 'supportpay').session.facts.wageDay, undefined)
  assert.equal(topUpResult(focusTopic(c)), undefined)
  assert.equal(topUpResult(confirmTopUp(a, { ...input, wage: 30000 }))?.total, 100200)
  assert.equal(topUpResult(confirmTopUp(a, { ...input, partner: 'short' }))?.total, 93800)
  for (const change of [
    { wage: 112000 },
    { days: 29 },
    { checked: false },
    { wage: -1 },
    { daily: 1.1 },
    { partner: 'unknown' },
  ])
    assert.throws(() => confirmTopUp(a, { ...input, ...change }))
  assert.equal(topUpDraft(createPlan('分割取得した給付', ['supportpay', 'birthpay'])), undefined)
})
test('大阪と新潟の時短給付設例で公表額が一致しない。算式、出典と差額を固定する', () => {
  const example = parentBenefitsExamples.find((e) => e.id === 'shortpay-limit')!
  assert.equal(example.kind, 'case')
  const d = decide('shortpay', example.facts)
  assert.deepEqual(d.values, { pct: 9069, rate: 924, before: 41580, limited: 34121, benefit: 34121 })
  const osaka = 31121,
    niigata = 34121
  assert.equal(484121 - 450000, niigata)
  assert.equal(Number(d.values.benefit) - osaka, 3000)
  assert.match(JSON.stringify(d), /31,121円/)
  assert.match(JSON.stringify(d), /新潟労働局/)
  assert.match(JSON.stringify(getRule('shortpay')?.reading), /niigata-roudoukyoku/)
  assert.equal(decide('shortpay', { ...yes, baseMonth: 300000, shortWage: 280000 }).values.benefit, 18004)
})
test('通常の育休の80時間と出生時の按分後の時間で端数処理を区別する', () => {
  const work = { ...yes, workDays: 11, workMinutes: 4801 }
  assert.equal(decide('childwork', work).status, 'unmet')
  assert.equal(decide('birthwork', { ...work, birthDays: 28 }).status, 'met')
  assert.equal(decide('birthwork', { ...work, birthDays: 28, workMinutes: 4860 }).status, 'unmet')
  assert.equal(decide('birthwork', { ...work, birthDays: 10, workDays: 5, workMinutes: 1739 }).status, 'met')
  assert.equal(
    decide('birthwork', { ...work, birthDays: 10, workDays: 5, workMinutes: 1740 }).status,
    'unmet',
  )
})
test('給付関連の資料、振込、別制度、照会を適用条件の確認と誤認しない', () => {
  assert.deepEqual(parentBenefitIds, new Set(parentBenefitsRules.map((x) => x.id)))
  for (const s of [
    '雇用保険の育児休業給付金がまだ振り込まれません',
    '育休の手当の振込先を変えたい',
    '産後パパ育休の申請書はどこでもらえますか',
    'パパ・ママ育休プラスの給付金はいつまで？',
    '育休の給付延長に必要な書類を知りたい',
    '育児休業給付金の延長申請期限は？',
    '2回目の育児休業給付の申請期限は？',
    '介護休暇の給付はいくら？',
    '会社独自の育休手当はいくら？',
    '公務員の育児休業手当金はいくらですか',
    '育休給付の不正受給の罰則はいくらですか',
    '子育て中の雇用調整助成金はいくら？',
    '国民年金の産前産後免除期間は？',
    '自営業の産休中は国保の保険料は免除？',
    '育児休業中の健康保険料率は何％？',
    '育休の保険料免除の申請書はどこ？',
    '育児時短給付金の申請書の様式をダウンロード',
    '育休手当は住民税の納付が必要ですか',
    '産後パパ育休の就労に必要な合意書は？',
    '介護休業給付はいつ振り込まれますか',
    '雇用保険に入っているけど介護休業の取得率は何パーセント？',
    '育休給付の支給決定通知書の再発行について',
    '育休中の通勤手当の税金はいくら？',
    '育休中の雇用保険料はいつまで払う？',
    '育休中の保育料はいくら？',
    '育休給付の保育所入所申込の締め切りが知りたい',
    '時短勤務をしたときの傷病手当金の申請書の入手先',
    '育児休業給付金以外の給付でいくらもらえる？',
    '育児休業給付の受給資格確認票を取り寄せたい',
  ])
    assert.deepEqual(observe(s).selected, [], s)
})
test('日額、月額、休業中の賃金を区別し、曖昧な金額を採用しない', () => {
  const amount = (id: string, q: string) => proposals(getRule(id)!, q)
  assert.deepEqual(amount('leavepay', '賃金日額1万2千円、休業中の賃金3万円'), {
    wageDay: 12000,
    unitPay: 30000,
  })
  assert.deepEqual(amount('shortpay', '育児時短給付。時短前は30万、時短後は28万'), {
    baseMonth: 300000,
    shortWage: 280000,
  })
  for (const q of [
    '時短前は30万台',
    '時短前30万ドル',
    '時短後の賃金は28万以上',
    '時短前30万か40万',
    '時短前は30万2億円',
    '時短中の賃金は約8万円',
    '時短後は30万から31万',
    '時短前30万円、時短前40万円',
  ])
    assert.deepEqual(amount('shortpay', q), {}, q)
})
test('加入期間の聞き取り中も指定した給付に対応する根拠だけを使う', () => {
  for (const [scheme, key] of Object.entries({
    child: 'employment.61_7.1',
    birth: 'employment.61_8.1',
    care: 'employment.61_4.1',
  }))
    assert.deepEqual(decide('benefitqual', { scheme }).refs, [key])
  for (const facts of [{}, { scheme: 'x' }])
    assert.deepEqual(decide('benefitqual', facts).refs, [
      'employment.61_7.1',
      'employment.61_8.1',
      'employment.61_4.1',
    ])
})
