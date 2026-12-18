import assert from 'node:assert/strict'
import test from 'node:test'
import {
  begin,
  focusTopic,
  planNotices,
  removeTopic,
  proposedComparison,
  itemFor,
} from '../src/consult/plan/index.ts'
import { topicsFor } from '../src/consult/plan/topics.ts'
import { canGuideGift, suggestedGift } from '../src/consult/plan/gift.ts'
import { salaryPair } from '../src/consult/plan/salary-input.ts'
import { proposeFollowUp } from '../src/consult/plan/followup.ts'
import { ceremonialNotice } from '../src/consult/plan/family-transfer.ts'

function plan(q: string) {
  const result = begin(q)
  assert.equal(result.kind, 'plan', q)
  return result.plan
}

test('比較の年収2つと、別の文節で受け取った金額を切り分ける。語順や漢数字も確認する', () => {
  for (const q of [
    '年収1千万と2千万の税負担と、100万円を親からもらったときの税金もお願い',
    '年収一千万円と二千万円の税金の差、父から百万円もらった分の税金は？',
    '１００万を母から貰った場合の贈与税と、年収１，０００万と２，０００万で税金の差は？',
  ]) {
    const p = plan(q)
    assert.deepEqual(proposedComparison(focusTopic(p, 'salary')), [10_000_000, 20_000_000], q)
    assert.deepEqual(itemFor(p, 'salary').session.facts, {})
    assert.deepEqual(itemFor(p, 'gift').session.facts, {})
    assert.equal(suggestedGift(q), 1_000_000, q)
  }
  const next = proposeFollowUp(plan('年収700万、税金は？'), '500万円を親からもらった分も')
  assert.equal(next.kind, 'topics')
  assert.deepEqual(next.added, ['gift'])
  assert.equal(suggestedGift('500万円を親からもらった分も'), 5_000_000)
})

test('別の金額、年収と受取額の重複、返済や複数の親族からの贈与を1件と解釈しない', () => {
  for (const q of [
    '年収500万と600万を親からもらった場合の税金の差',
    '年収100万円を親からもらった。税金はいくら？',
    '父から500万円返してもらった。年収700万の税金は？',
    '600万円を母からもらった。借金の返済だった。年収の手取りは？',
    '3,00万を親からもらった分も',
    '年収500万と600万の税金の差と、祖父から300万円、父から200万円もらったときの税金',
    '年収500万と600万の税金の差と、親から300万円もらった。さらに400万円の贈与',
  ]) {
    assert.equal(suggestedGift(q), undefined, q)
    assert.equal(salaryPair(q), undefined, q)
  }
  assert.equal(canGuideGift('母から今年300万円、父から200万円を贈与された'), false)
})

test('結婚祝いと婚姻適齢、成人祝いと成年年齢を区別する。非課税の可能性を残す', () => {
  for (const name of ['結婚祝い', '成人のお祝い', '出産祝', 'ご祝儀', 'お見舞金']) {
    const q = '年収5000万の税金と親から' + name + 'でもらったお金に贈与税がかかるか知りたい'
    const p = plan(q)
    assert.deepEqual(p.items.map((x) => x.session.rule.id).sort(), ['gift', 'salary'])
    assert.ok(planNotices(p).includes(ceremonialNotice), q)
    assert.ok(!planNotices(removeTopic(p, 'gift')).includes(ceremonialNotice))
    assert.equal(canGuideGift(q), false)
    assert.equal(suggestedGift(q), undefined)
  }
  const distinct = topicsFor('結婚祝いの贈与税と、何歳から結婚できるか教えて')
  assert.deepEqual(distinct.topics.map((x) => x.id).sort(), ['gift', 'marriage'])
})

test('売買と申立ての文脈を確認する。対象外の返品や給料以外の税を混ぜない', () => {
  const store = plan('未成年がネットで調べて店舗で購入した。商品を返品できる？')
  assert.deepEqual(
    store.items.map((x) => x.session.rule.id),
    ['minor'],
  )
  assert.ok(store.notices.some((n) => n.includes('店舗')))
  assert.equal(begin('行政処分への不服をいつまでに伝える？').kind, 'dialog')
  const challenge = plan('処分を争いたい。役所への申立ては何カ月？裁判所に訴えるならいつまで？')
  assert.ok(challenge.notices.some((n) => n.includes('別の申立て')))
  for (const [q, absent] of [
    ['アパートの税金と大家の手取り、土地の契約期間は？', 'salary'],
    ['行政処分と関係ない民事訴訟を裁判所に訴える費用', 'suit'],
    ['親から100万円返してもらった。給与の税金も教えて', 'gift'],
    ['18歳の結婚に親の許可はいる？選挙に行ける？', 'minor'],
    ['親から生活費として年100万、給与以外の手当として200万もらった。給与年収の税金は？', 'gift'],
  ]) {
    assert.ok(!topicsFor(q).topics.some((t) => t.id === absent), q)
  }
})
