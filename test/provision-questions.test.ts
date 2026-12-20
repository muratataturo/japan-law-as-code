import test from 'node:test'
import assert from 'node:assert/strict'
import { articleIntent, lawNames, resolveLaw } from '../src/consult/articles.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { begin } from '../src/consult/plan/index.ts'
import { observe } from '../checks/external/score.ts'

test('同じ条項の閲覧と事例の質問を区別し、実際の時間や続柄を作らない', () => {
  for (const title of ['労基法', '改正労基法', '労働基準法'])
    for (const num of ['36条6項', '第３６条第６項', '第三十六条第六項', '36条6項第2号', '36条6項3号']) {
      const clause = title + num
      for (const read of ['', 'の原文を見せて', 'はどこで読めますか', 'の違反の罰則は何ですか']) {
        const q = clause + read
        assert.equal(articleIntent(q)?.lookup, true, q)
        assert.deepEqual(observe(q).selected, [], q)
      }
      for (const request of [
        'に違反する例は？',
        'の違反例を教えて',
        '違反になるのはどういう場合？',
        'が適用されます。何時間が上限ですか',
      ]) {
        const q = clause + request
        assert.equal(articleIntent(q)?.lookup, false, q)
        assert.deepEqual(observe(q).selected, ['workload'], q)
        assert.deepEqual(
          guidesFor(q).map((g) => g.id),
          ['hours-limits'],
          q,
        )
        const r = begin(q)
        assert.equal(r.kind, 'dialog', q)
        assert.deepEqual(r.session.facts, {}, q)
      }
    }
})
test('協定の原則と休日込みの実績を両方尋ねた場合だけ区別して確認する', () => {
  for (const q of [
    '労基法第36条6項の違反の例と、36協定の通常の上限を教えて',
    '労基法36条4項の時間外の原則上限、そして同法第36条6項の違反例',
    '時間外労働の上限は何時間？労働基準法36条6項に違反する例を知りたい',
  ])
    assert.deepEqual(observe(q).selected.sort(), ['overtime', 'workload'], q)
})
test('同法は直前の法律を参照し、他法や改正前の事案は現行の計算に渡さない', () => {
  for (const link of ['と', '、', '及び', '並びに']) {
    const q = '相続税法15条2項に規定する法定相続人の数' + link + '同法第16条の相続分はどうなりますか'
    const a = articleIntent(q)!
    assert.equal(a.lookup, false, q)
    assert.deepEqual(
      a.requests.map((r) => resolveLaw(r, lawNames([])).map((x) => x.volume?.key)),
      [['estate'], ['estate']],
      q,
    )
    assert.deepEqual(observe(q).selected, ['allowance', 'inheritance'], q)
    const r = begin(q)
    assert.equal(r.kind, 'plan')
    assert.match(r.plan.notices.join(''), /放棄/)
    assert.deepEqual(
      r.plan.items.map((item) => item.session.facts),
      [{}, {}],
    )
  }
  for (const q of [
    '相続税法15条2項及び同法16条の条文を見せて',
    '相続税法第15条の相続人の数及び民法と同法第16条に規定する相続分はどうなっていますか',
    '相続税法第15条の相続人の数。過去の同法第16条の相続分はどうなっていますか',
    '改正前の労基法36条6項違反になる例を知りたい',
    '改正案の労基法第36条第6項の違反例を示して',
    '架空労基法36条6項違反になるのはどんな場合？',
    '労基法36条6項第1号に違反する例は？',
  ]) {
    assert.equal(articleIntent(q)?.lookup, true, q)
    assert.deepEqual(observe(q).selected, [], q)
  }
})
test('養子となった孫は代襲の有無を改めて聞く。加算税や贈与の持ち戻しと区別する', () => {
  for (const label of ['孫を養子にしました', '孫養子です', '子の子を養子にしたとき'])
    for (const goal of ['相続税額の加算の対象ですか', '相続税の二割加算に該当する？']) {
      const q = label + '、' + goal
      assert.deepEqual(observe(q).selected, ['surcharge'])
      const r = begin(q)
      assert.equal(r.kind, 'dialog')
      assert.deepEqual(r.session.facts, {})
      assert.match(guidesFor(q)[0].answer, /代襲/)
    }
  for (const q of [
    '孫養子が払う相続税額の加算税はいくらですか',
    '相続税額の加算金の算出方法は',
    '相続税の延滞税について',
    '相続税の対象、外国人が死亡した場合の法定相続人の人数と法定相続分はどうなる？',
  ])
    assert.deepEqual(observe(q).selected, [], q)
  const gifts = '孫が生前贈与を受けたときに相続税額の加算の対象となるのは何年前の贈与ですか'
  assert.deepEqual(observe(gifts).selected, ['giftperiod'])
  assert.deepEqual(guidesFor(gifts), [])
})
