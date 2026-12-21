import test from 'node:test'
import assert from 'node:assert/strict'
import { readRequests, splitRequests, separateFollowUp } from '../src/consult/plan/requests.ts'
import { single } from '../checks/questions.ts'
import { compoundExamples } from '../checks/compound.ts'
import { begin } from '../src/consult/plan/index.ts'
import { proposeFollowUp, extendConsult } from '../src/consult/plan/followup.ts'
import { observe } from '../checks/external/score.ts'

test('一つの入力で三つの相談が独立している場合、養育や所得等の事実を持ち越さない', () => {
  const questions = ['18歳で喫煙できますか？', '共同親権で単独行使できる？', '財産分与の期限も知りたい。']
  const actual = readRequests(questions[0] + ' 話は変わりますが、' + questions[1] + ' 別件で' + questions[2])
  assert.deepEqual(
    actual.map((x) => x.initial),
    questions.map((q) => begin(q)),
  )
})
test('各分野の質問を独立に組み合わせ、最初の条件・候補・保留を1件ずつの結果と照合する', () => {
  const rows = [...single.map((x) => x.question), ...compoundExamples.map((x) => x.question)]
  const other = [
    '18歳で喫煙できますか？',
    '年収5000万円の住民税は？',
    '暦年課税で子に900万円贈与したら？',
    '駅前の天気は？',
    '労働基準法34条を読みたい',
  ]
  const previous = other.map((q) => begin(q))
  const markers = [' 別件で、', ' それとは別に、', '\n話は変わりますが、', ' 別の質問です。']
  rows.forEach((q, i) => {
    const k = i % other.length
    const pair = i % 2 ? [q, other[k]] : [other[k], q]
    const both = pair.join(markers[i % markers.length])
    assert.ok(both.length <= 300)
    const actual = readRequests(both)
    assert.deepEqual(
      actual.map((x) => x.question),
      pair,
      both,
    )
    const primary = begin(q)
    assert.deepEqual(
      actual.map((x) => x.initial),
      i % 2 ? [primary, previous[k]] : [previous[k], primary],
      both,
    )
  })
})
test('番号付きの依頼で同じテーマの複数人と条文を分け、事実の列挙と引用を保つ', () => {
  const a = '自分の年収5000万円の税金は？',
    b = '夫の年収600万円の税金は？'
  for (const q of [
    '①' + a + '②' + b,
    '1. ' + a + '\n2. ' + b,
    'Ｑ１：' + a + 'Ｑ２：' + b,
    '(1)' + a + ' (2)' + b,
    '問1：' + a + ' 問2：' + b,
  ]) {
    const rows = readRequests(q)
    assert.deepEqual(
      rows.map((r) => r.question),
      [a, b],
      q,
    )
    assert.deepEqual(
      rows.map(({ initial: r }) =>
        r.kind === 'plan'
          ? r.plan.items.find((p) => p.session.rule.id === 'salary')?.session.facts.gross
          : null,
      ),
      [50000000, 6000000],
    )
    const obs = observe(q)
    assert.deepEqual(obs.selected, ['salary'])
    assert.equal(obs.parts?.length, 2)
  }
  for (const q of [
    '給与年収5000万、贈与500万円。それぞれの税金は？',
    '①給与収入500万円 ②控除80万円。所得税はいくら？',
    '年収500万の税金を。別件ではなく、同じ人です。',
    '「これは。別件で、家賃の相談」と言われた。',
    '①給与は？②その場合の税金は？',
    '民法第1条第1項・第2項と第2条',
    '1.5時間働き、2.5時間休みました。',
    '年収500万の税金は？別件で、',
    '年金は？別件で、' + 'あ'.repeat(300),
  ])
    assert.deepEqual(splitRequests(q), [q], q)
  assert.deepEqual(
    observe('民法709条の条文は？別件で、18歳でお酒を飲める？').parts?.map((p) => p.selected),
    [[], ['alcohol']],
  )
})
test('別件の追質問は同じ人の試算変更や合算に使わない', () => {
  const x = begin('年収5000万の税金は？')
  assert.equal(x.kind, 'plan')
  const q = '別件で、親から500万円もらったら？'
  assert.equal(separateFollowUp(q), '親から500万円もらったら？')
  assert.equal(proposeFollowUp(x.plan, q).kind, 'unavailable')
  assert.throws(() => extendConsult(x.plan, q, ['gift']))
  assert.equal(separateFollowUp('では6000万円なら？'), undefined)
})
