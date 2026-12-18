import test from 'node:test'
import assert from 'node:assert/strict'
import {
  begin,
  canPreviewSalary,
  confirm,
  focusTopic,
  itemFor,
  previewSalary,
  respond,
} from '../src/consult/plan/index.ts'
import { extendConsult, proposeFollowUp } from '../src/consult/plan/followup.ts'
import { confirmedInputs } from '../src/consult/plan/record.ts'
import { issueLinked, verifyLinked } from '../src/consult/plan/family-record.ts'
import { engineId, consultId } from '../scripts/engine-id.ts'
import { salaryScopeWarnings } from '../src/consult/plan/salary-input.ts'

const intake = (q: string) => {
  const found = begin(q)
  assert.equal(found.kind, 'plan', q)
  return found.plan
}
const first = intake('年収5000万のそれぞれの税金について教えて')
const pay = previewSalary(first)
const update = '社保は年150万円でした'
test('給与以外の金額を維持し、控除額を確定して初めて再計算する。元の入力と確定済みの別テーマは独立', async () => {
  const prior = structuredClone(confirmedInputs(pay))
  const pair = extendConsult(pay, 'では6000万なら？', [])
  const withBreak = extendConsult(pair, '休憩は足りる？', ['break'])
  const other = confirm(
    respond(respond(respond(withBreak, 'work', 481), 'rest', 50), 'applicability', 'standard'),
  )
  for (const q of [
    update,
    '社会保険料控除が年150万円なら？',
    '年間の社保は1,500,000円です',
    '社保を年150万円にして',
    '年額150万円の社会保険料控除なら？',
    '社会保険料控除は年百五十万円でした。手取りはどうなる？',
    '2026年分の社会保険料は150万円',
    '社保は年150万円だったら税金はいくらになる？',
    '社保は１５０万なら？',
    '社会保険料控除は150万円で再計算して',
  ]) {
    const p = proposeFollowUp(other, q)
    assert.equal(p.kind, 'insurance', q)
    assert.equal(p.before, 0)
    assert.equal(p.amount, 1_500_000)
    assert.equal(p.rows.length, 2)
    assert.deepEqual(p.rows[0], {
      gross: 50_000_000,
      tax: { before: 21_989_856, after: 21_150_681, delta: -839_175 },
      balance: { before: 28_010_144, after: 27_349_319, delta: -660_825 },
    })
    assert.equal(p.rows[1].tax.after, 26_745_181)
    assert.equal(p.rows[1].balance?.after, 31_754_819)
    assert.throws(() => extendConsult(other, q, ['gift']))
  }
  const revised = extendConsult(other, update, [])
  assert.equal(revised.active, 'salary')
  assert.equal(itemFor(revised, 'break'), itemFor(other, 'break'))
  assert.equal(itemFor(revised).confirmed, true)
  assert.equal(itemFor(revised).session.facts.insurance, 1_500_000)
  assert.equal(itemFor(other, 'salary').session.facts.insurance, 0)
  assert.equal(revised.compareGross, 60_000_000)
  assert.deepEqual(confirmedInputs(pay), prior)
  const log = await issueLinked(
    confirmedInputs(revised),
    engineId,
    consultId,
    undefined,
    revised.compareGross,
  )
  assert.equal(await verifyLinked(log, engineId, consultId), 'match')
  assert.equal(log.comparison?.calculation.tax.delta, 5_594_500)
  assert.ok(!JSON.stringify(log).includes(update))
  assert.deepEqual(
    confirmedInputs(extendConsult(revised, '社保を年0円に変更して', [])),
    confirmedInputs(other),
  )
})

test('地域未指定なら国税2税のみ。二つの年収のどちらかを超える控除や疑問の残る金額は確定しない', () => {
  const partial = confirm(respond(pay, 'locality', 'defer'))
  const p = proposeFollowUp(partial, update)
  assert.equal(p.kind, 'insurance')
  assert.equal(p.rows[0].balance, undefined)
  assert.deepEqual(p.rows[0].tax, { before: 17_179_856, after: 16_490_681, delta: -689_175 })
  assert.equal(itemFor(extendConsult(partial, update, [])).session.facts.locality, 'defer')
  const small = extendConsult(pay, '年収120万なら？', [])
  const tooMuch = proposeFollowUp(small, update)
  assert.equal(tooMuch.kind, 'unavailable')
  assert.match(tooMuch.reason, /比較先/)
  assert.throws(() => extendConsult(small, update, []))
  assert.throws(() => extendConsult(first, update, []))
  for (const bad of [
    '健康保険料150万円',
    '年金保険料150万',
    '保険料150万円',
    '社保は月10万円',
    '社保は毎月15万円です',
    '妻の社会保険料150万',
    '社保150万円と年収6000万円',
    '親から社保150万',
    '去年の社保150万円なら？',
    '2025年分の社保150万',
    '社会保険料150万円ですか？',
    '社保は年150万円か100万',
    '社保は150万じゃなく200万',
    '社保は年150万円と医療費控除も',
    '社保は約150万',
    '社保は-100万',
    '社保は１ ５０万円',
    '社保は15,0万',
    '社保は150',
    '社保は1.5万円',
    '社保は年1億円',
    '社保は年0円',
  ]) {
    assert.notEqual(proposeFollowUp(pay, bad).kind, 'insurance', bad)
    assert.throws(() => extendConsult(pay, bad, []), bad)
  }
})

test('株・家族・自治体・保険の質問に含められない項目を明示し、給与だけの例で結論を出さない', () => {
  for (const q of [
    '年収が5000万円、株でプラス1000万円。トータルの税負担と手残りは？',
    '年収5000万と株の売却でいくら引かれる？',
    '年収は5000万円。都内在住で子は2人。所得税と住民税はいくら引かれる？',
    '年収5000万円で子どもが二人なら所得税は？',
    '年収5000万で住民税は港区なら？',
  ]) {
    const part = focusTopic(intake(q), 'salary')
    assert.ok(
      part.notices.some((n) => /株式報酬|家族構成|ほかの自治体/.test(n)),
      q,
    )
    assert.equal(canPreviewSalary(part), false, q)
  }
  assert.deepEqual(salaryScopeWarnings('株式会社の株主総会、役員の年収5000万と税金は？'), [])
  for (const item of ['健康保険', '厚生年金', '雇用保険', '介護保険']) {
    const q = '年収5000万。' + item + 'と住民税・所得税はいくら？'
    assert.match(intake(q).notices.join(' '), /保険料そのもの/)
    const p = proposeFollowUp(pay, item + 'もいくら？')
    assert.equal(p.kind, 'unavailable')
    assert.match(p.reason, /保険料そのもの/)
  }
  for (const [q, keyword] of [
    ['社保は月10万円', '年額'],
    ['子どもが2人いたら？', '家族構成'],
    ['株で1000万の利益も', '株式報酬'],
  ]) {
    const p = proposeFollowUp(pay, q)
    assert.equal(p.kind, 'unavailable', q)
    assert.ok(p.reason.includes(keyword), q)
    assert.deepEqual(p.possible, ['salary'])
  }
})
