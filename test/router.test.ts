import assert from 'node:assert/strict'
import test from 'node:test'
import { route, suggestions } from '../src/router/index.ts'
import { rules } from '../src/registry.ts'
import { single, complex, outside, challenge } from '../checks/questions.ts'

test('分類は候補だけを返し、同じ入力で順序と理由を再現する', () => {
  assert.deepEqual(new Set(single.map((q) => q.id)), new Set(rules.map((r) => r.id)))
  for (const { question, id } of single) {
    const a = route(question)
    assert.deepEqual(route(question), a)
    assert.equal(a.matches[0]?.id, id, question)
    assert.ok(a.matches.every((x) => x.terms.length && x.score <= 100))
    assert.ok(!('decision' in a))
  }
})
test('未収録の問い合わせや複数の論点に一つの答えを押しつけない', () => {
  for (const question of outside) assert.equal(route(question).state, 'outside', question)
  for (const [question, ids] of complex) {
    const r = route(question)
    assert.equal(r.state, 'ambiguous', question)
    assert.ok(
      ids.every((id) => r.matches.some((m) => m.id === id)),
      question,
    )
  }
  for (const [question, id] of challenge)
    if (id === null) assert.equal(route(question).state, 'outside', question)
})
test('明示的な数値だけをフォームに提案し適用関係を補わない', () => {
  assert.deepEqual(suggestions('break', '実働８時間１分、休憩４５分。'), { work: 481, rest: 45 })
  assert.deepEqual(suggestions('break', '実労働時間は7時間半で休憩なし'), { work: 450, rest: 0 })
  assert.deepEqual(suggestions('break', '実働9時間ではなく8時間かもしれない'), {})
  assert.deepEqual(suggestions('break', '実働8時間、残業1時間で休憩は45分'), {})
  assert.deepEqual(suggestions('notice', '解雇を20日前に告知された'), { notice: 20 })
  assert.deepEqual(suggestions('income', '課税所得が700万円ならいくら？'), { taxable: 7000000 })
  assert.deepEqual(suggestions('income', '年収が700万円なら所得税はいくら？'), {})
  assert.deepEqual(suggestions('holiday', '２０２６年９月２２日は休日？'), { day: '2026-09-22' })
  assert.deepEqual(suggestions('holiday', '2025年2月29日は祝日？'), {})
  assert.deepEqual(suggestions('interest', '元本が100万円で年利15.01%'), { principal: 1000000, rate: 1501 })
  assert.deepEqual(suggestions('interest', '年利は15.015%'), {})
})
