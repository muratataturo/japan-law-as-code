import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  begin,
  canPreviewSalary,
  focusTopic,
  offers,
  planNotices,
  removeTopic,
  itemFor,
  reuse,
  respond,
  confirm,
} from '../src/consult/plan/index.ts'
import { topicsFor } from '../src/consult/plan/topics.ts'
import { salaryFacts, salaryScopeWarnings } from '../src/consult/plan/salary-input.ts'

function plan(question: string) {
  const r = begin(question)
  assert.equal(r.kind, 'plan', question)
  return r.plan
}

test('給与年収と課税所得を区別し、万・億だけの表現でも給与と贈与に正しい候補額を渡す', () => {
  for (const q of [
    '給与年収1200万、課税所得800万で所得税と住民税を比較して',
    '課税所得８００万,年収１，２００万。所得税と住民税は？',
  ]) {
    const p = plan(q)
    assert.ok(planNotices(p).some((n) => n.includes('二重')))
    assert.ok(!planNotices(removeTopic(p, 'income')).some((n) => n.includes('二重')))
    assert.deepEqual(itemFor(p, 'salary').session.facts, { gross: 12000000 })
    assert.deepEqual(itemFor(p, 'income').session.facts, { taxable: 8000000 })
  }
  const gifts = plan('年収5000万、一般贈与500万と特例贈与1億の税金について教えて')
  assert.deepEqual(itemFor(gifts, 'salary').session.facts, { gross: 50000000 })
  assert.deepEqual(itemFor(gifts, 'gift').session.facts, { general: 5000000, preferred: 100000000 })
  for (const rejected of [
    '500万〜600万',
    '500万以上',
    '500万5千',
    '500万から700万',
    '500万5千円',
    '500万,200万',
    '500万の予定',
    '500万ではなく400万',
  ]) {
    const p = plan('年収5000万、一般贈与' + rejected + '。それぞれの税金は？')
    assert.equal(itemFor(p, 'gift').session.facts.general, undefined, rejected)
  }
})

test('別の年、家賃収入、株式報酬、資産運用を給与だけの例で確定しない', () => {
  for (const q of [
    '年収500万、来年700万になったら税金はいくら増える？',
    '年収800万と家賃収入がある。税額は？',
    '年収500万でボーナス100万なら税額は？',
  ]) {
    const p = plan(q)
    assert.equal(itemFor(p).session.facts.gross, undefined, q)
    assert.ok(p.notices.length)
    assert.equal(canPreviewSalary(p), false)
  }
  for (const x of ['NISAの運用益', '株式報酬', 'RSU', '暗号資産', '株の利益', 'ストック・オプション']) {
    const p = plan('年収は850万で' + x + 'がある。所得税と手取りは？')
    assert.equal(itemFor(p).session.facts.gross, 8500000)
    assert.match(p.notices.join(' '), /対象外/)
    assert.equal(canPreviewSalary(p), false)
  }
  assert.equal(salaryScopeWarnings('年収500万円、配偶者無し・扶養なし、賞与を含めた金額').length, 0)
  assert.deepEqual(salaryFacts('家賃収入の額面が年1000万'), {})
  assert.deepEqual(salaryFacts('税引後の額面が年1000万'), {})
})

test('期間が別のときは年休の付与日数を今年の取得義務に引き継がない', () => {
  const q = '有給が10日付いて、すでに3日取った。会社からあと何日と言われる？来年は何日？'
  let p = focusTopic(plan(q), 'leave')
  assert.match(p.notices.join(' '), /別の期間/)
  for (const [key, value] of Object.entries({
    months: 18,
    total: 100,
    attended: 100,
    minutes: 2400,
    period: 'weekly',
    days: 5,
    applicability: 'standard',
  }))
    p = respond(p, key, value)
  p = focusTopic(confirm(p), 'designation')
  assert.deepEqual(offers(p), [])
  assert.throws(() => reuse(p, 'leave'))
  const same = plan('年休と年5日の取得義務を今年の分で確認したい')
  assert.ok(!same.notices.some((n) => n.includes('別の期間')))
})

test('似た言い回しから別の制度を推測せず、扱えない範囲は明示する', () => {
  for (const [q, absent] of [
    ['出産して父親の育休はいつまで休めるかと出生届の期限', 'postpartum'],
    ['相続時精算課税と贈与税はどちらがいい？', 'estate'],
    ['家賃の支払いとネットショッピングの返品', 'interest'],
    ['裁判ではなく役所だけの提出期限が祝日なら？', 'court-day'],
    ['親から借りた50万を返した。年収と税金は？', 'gift'],
  ])
    assert.ok(!topicsFor(q).topics.some((t) => t.id === absent), q)
  for (const [q, notice] of [
    ['赤ちゃんが生まれた。いつから仕事？出生届の提出先は？', '提出先'],
    ['父の土地を相続するのと生前贈与でもらうのはどっちが得？', '不動産の評価額'],
    ['生前贈与と相続でどちらが有利？', '有利'],
    ['祝日と裁判や役所の提出期限について', '役所への'],
  ])
    assert.ok(
      plan(q).notices.some((n) => n.includes(notice)),
      q,
    )
})
