import test from 'node:test'
import assert from 'node:assert/strict'
import {
  begin,
  canPreviewSalary,
  confirm,
  focusTopic,
  itemFor,
  offers,
  previewSalary,
  proposedComparison,
  respond,
} from '../src/consult/plan/index.ts'
import { canCombineFamily, combineFamily } from '../src/consult/plan/family.ts'
import { applyGift, suggestedGift } from '../src/consult/plan/gift.ts'
import { carryDialog, extendConsult, proposeFollowUp, questionsOf } from '../src/consult/plan/followup.ts'
import { confirmedInputs } from '../src/consult/plan/record.ts'
import { issueLinked, verifyLinked } from '../src/consult/plan/family-record.ts'
import { engineId, consultId } from '../scripts/engine-id.ts'

function intake(q: string) {
  const x = begin(q)
  assert.equal(x.kind, 'plan', q)
  return x.plan
}
const first = '年収5000万のそれぞれの税金について教えて'
const base = previewSalary(intake(first))

test('確認済みの給与を残し、年収の比較を追加してから贈与を別に質問する。ログに質問の文面を残さない', async () => {
  const previous = structuredClone(confirmedInputs(base))
  for (const q of [
    'では6000万なら？',
    'じゃあ、6,000万の場合は？',
    '年収６０００万円だと手取りは？',
    '給与年収6千万なら税金はいくら？',
    '年俸六千万円になったら？',
  ]) {
    const proposed = proposeFollowUp(base, q)
    assert.equal(proposed.kind, 'compare', q)
    assert.equal(proposed.gross, 60000000)
    assert.equal(proposed.insurance, 0)
  }
  const other = extendConsult(base, '年収6000万なら？', [])
  assert.equal(other.compareGross, 60000000)
  assert.deepEqual(confirmedInputs(other), previous)
  assert.equal(base.compareGross, undefined)
  const gift = '親から５００万円もらった分も'
  const next = extendConsult(other, gift, ['gift'])
  assert.equal(next.active, 'gift')
  assert.deepEqual(questionsOf(next), [first, gift])
  assert.equal(suggestedGift(itemFor(next).session.question), 5000000)
  assert.deepEqual(itemFor(next).session.facts, {})
  assert.deepEqual(confirmedInputs(next), [...previous, { id: 'gift' }])
  const done = confirm(applyGift(next, { amount: 5000000, donor: 'ascendant', age: 'adult' }))
  const log = await issueLinked(
    confirmedInputs(done),
    engineId,
    consultId,
    done.family,
    done.compareGross,
    done.gift,
  )
  assert.equal(log.comparison?.calculation.tax.delta, 5594500)
  assert.equal(await verifyLinked(log, engineId, consultId), 'match')
  assert.ok(!JSON.stringify(log).includes(first))
  assert.ok(!JSON.stringify(log).includes(gift))
  assert.deepEqual(confirmedInputs(base), previous)
})

test('金額だけで年収を決めない。税以外の相談で金銭の授受を贈与と決めつけない', () => {
  const multi = extendConsult(base, '有給と時給と休憩も確認したい', ['wage', 'break'])
  for (const text of [
    '6000万',
    '年収6000万と7000万',
    '月給6000万円なら？',
    '去年の年収6000万円なら？',
    '年収6000万円で扶養は2人？',
    '手取り6000万円なら？',
    '6000万円ならボーナスは？',
    '6000万〜6500万なら？',
    '6 000万円なら？',
    '6,00万円なら？',
    '6000万円以外で',
    '親の年収6000万なら？',
    '年収は1億で社保150万',
  ]) {
    assert.notEqual(proposeFollowUp(base, text).kind, 'compare', text)
    assert.throws(() => extendConsult(base, text, []), text)
  }
  assert.notEqual(proposeFollowUp(multi, '6000万なら？').kind, 'compare')
  assert.notEqual(proposeFollowUp(intake(first), '6000万なら？').kind, 'compare')
  assert.equal(proposeFollowUp(multi, '年収1億だと所得税は？').kind, 'compare')
  for (const q of [
    '親から300万円借りた',
    '親から300万円返してもらった分は？',
    '父からもらった生活費は？',
    '父から給与として300万円もらった分は？',
    '親から500万もらったけど借金の返済だった',
    'あ'.repeat(301),
    '',
  ]) {
    assert.throws(() => extendConsult(base, q, ['gift']), q)
  }
  const labour = intake('有給と休憩は？')
  // "もらった分" alone needs the tax context. An explicitly stated transfer is
  // a standalone candidate, but neither its nature nor a tax category is known yet.
  assert.throws(() => extendConsult(labour, '父からもらった分は？', ['gift']))
  const relative = extendConsult(labour, '父から300万円もらった分は？', ['gift'])
  assert.deepEqual(itemFor(relative).session.facts, {})
  assert.ok(relative.notices.some((n) => n.includes('贈与の候補')))
  const implicit = proposeFollowUp(base, '父からもらった分は？')
  assert.equal(implicit.kind, 'topics')
  assert.ok(implicit.contextual)
  assert.equal(suggestedGift(itemFor(implicit.next).session.question), undefined)
  assert.deepEqual(itemFor(multi, 'wage').session.facts, {})
  assert.deepEqual(itemFor(multi, 'break').session.facts, {})
  assert.equal(multi.active, undefined)
})

test('同じテーマを再追加せず、選んだ新しい項目だけを追加する。単独の相談と回答済みの内容も保持', () => {
  const q = '年収500万円なら税金は？追加で相続税と贈与税も知りたい'
  const p = proposeFollowUp(base, q)
  assert.equal(p.kind, 'topics')
  assert.deepEqual(p.existing, ['salary'])
  assert.deepEqual(p.added, ['estate', 'gift'])
  const next = extendConsult(base, q, ['estate'])
  assert.equal(itemFor(next, 'salary'), itemFor(base))
  assert.equal(next.active, 'estate')
  assert.deepEqual(itemFor(next).session.facts, {})
  for (const ids of [['salary'], ['wage'], ['gift', 'gift'], ['gift', 'salary'], ['bad'], []])
    assert.throws(() => extendConsult(base, q, ids))
  const one = begin('実働8時間1分。休憩は足りる？')
  assert.equal(one.kind, 'dialog')
  const session = carryDialog(one.session, false)
  const withPay = extendConsult(session, '年収500万円と700万円で税金はいくら変わる？', ['salary'])
  assert.deepEqual(proposedComparison(withPay), [5000000, 7000000])
  assert.deepEqual(itemFor(withPay, 'break').session.facts, { work: 481 })
  assert.deepEqual(itemFor(withPay).session.facts, {})
  const withRent = extendConsult(session, '年収800万で、NISAの譲渡益もある。所得税は？', ['salary'])
  assert.equal(canPreviewSalary(withRent), false)
})

test('後から加えた相続の質問に固有の要件を確認し、別の質問の条件で上書きしない', () => {
  const inheritance = '配偶者と子2人、遺産1億円。分け方と相続税は？'
  const withFamily = extendConsult(base, inheritance, ['inheritance', 'estate'])
  assert.equal(canCombineFamily(withFamily), true)
  const total = combineFamily(withFamily, { net: 100000000, spouse: 'yes', children: 2 })
  assert.equal(itemFor(total, 'estate').session.question, inheritance)
  assert.equal(itemFor(total, 'salary'), itemFor(base))
  const exception = extendConsult(base, '養子がいます。遺産の分け方と相続税は？', ['inheritance', 'estate'])
  assert.equal(canCombineFamily(exception), false)
  const distinct = extendConsult(extendConsult(base, '相続税は？', ['estate']), '遺産の分け方は？', [
    'inheritance',
  ])
  assert.equal(canCombineFamily(distinct), false)
  assert.equal(itemFor(total, 'allowance').confirmed, true)
})

test('後から聞いた別の年の年休に以前の計算結果を流用しない', () => {
  const d = begin('有給の付与日数は？')
  assert.equal(d.kind, 'dialog')
  let p = carryDialog(d.session, false)
  for (const [key, v] of Object.entries({
    months: 6,
    total: 100,
    attended: 100,
    minutes: 2400,
    period: 'weekly',
    days: 5,
    applicability: 'standard',
  }))
    p = respond(p, key, v)
  const checked = confirm(p)
  const same = extendConsult(checked, '年5日の取得義務は？', ['designation'])
  assert.equal(offers(same)[0]?.facts.grant, 10)
  const newYear = extendConsult(checked, '来年分の年休について年5日の取得義務は？', ['designation'])
  assert.deepEqual(offers(focusTopic(newYear, 'designation')), [])
})
