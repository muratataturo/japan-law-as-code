import test from 'node:test'
import assert from 'node:assert/strict'
import { observe } from '../checks/external/score.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { begin } from '../src/consult/plan/index.ts'
import { topicsFor } from '../src/consult/plan/topics.ts'

const ask = (q: string, ...ids: string[]) =>
  assert.deepEqual([...observe(q).selected].sort(), [...ids].sort(), q)
test('並べた複数制度に共通する問いを割当てる。語順、接続、助詞を独立に変更', () => {
  for (const [a, b, id] of [
    ['国民年金', '厚生年金', 'national'],
    ['雇用保険', '厚生年金保険', 'jobcover'],
  ]) {
    for (const [x, y] of [
      [a, b],
      [b, a],
    ]) {
      for (const link of ['と', 'や', '・', '、', '及び']) {
        for (const verb of [
          'の両方に入れる？',
          'ってどっちも加入するの？',
          'に加入する必要はありますか',
          'は適用されますか',
          'はそれぞれ加入対象？',
        ])
          ask(x + link + y + verb, id, 'kosei')
      }
    }
  }
  const q = '雇用保険、健康保険・厚生年金は全部適用されますか'
  ask(q, 'jobcover', 'kosei')
  assert.ok(topicsFor(q).notices.some((n) => n.includes('健康保険')))
})
test('同じ制度名でも加入済みは相談の前提。遺族の続柄や税額の質問と区別', () => {
  for (const type of ['厚生年金', '厚生年金保険', '国民年金'])
    for (const state of ['に加入中ですが', 'に加入しましたが', 'に入っていますが', 'に加入しているけど']) {
      const context = type + state + '、'
      ask(context + '住民税はいくら？', 'salary')
      ask(context + '児童手当は月いくら？', 'childamount')
      ask(context + '加入記録を確かめるには？')
    }
  ask('厚生年金加入中で年収5000万円。所得税と住民税と手取りを教えて', 'salary')
  ask('国民年金に加入している学生は年金をいつから受け取れる？', 'pensionbase')
  ask('国民年金加入中で、4年前に納付した月を確認したい')
  ask('フルタイムで70歳でも厚生年金保険に入れますか', 'kosei')
  ask('正社員で70歳以降も増額のため厚生年金保険に加入できますか')
  ask('家族の国民年金保険料をまとめて申告できますか')
  for (const person of ['夫', '妻', '父', '母'])
    for (const scheme of ['国民年金', '厚生年金保険']) {
      const q = scheme + 'に加入していた' + person + 'が亡くなりました。年金はもらえますか'
      ask(q)
      assert.deepEqual(
        guidesFor(q).map((g) => g.id),
        ['pension-survivors'],
      )
    }
})
test('高齢、遺族、障害の給付はそれぞれ別の説明へ。本人以外や年齢範囲の年数は転記しない', () => {
  for (const [benefit, guide] of [
    ['老齢年金', 'old'],
    ['障害年金', 'disabled'],
    ['遺族年金', 'widowed'],
  ]) {
    const q = benefit + 'を受けています。国民年金にも加入する必要がありますか'
    ask(q, ...(guide === 'old' ? [] : ['national']))
    assert.deepEqual(
      guidesFor(q).map((x) => x.id),
      ['pension-' + guide],
    )
  }
  for (const q of [
    '妻は59歳です。私も国民年金に加入する義務はありますか',
    '65歳以上の社員は厚生年金保険にも加入する義務がありますか',
    '60歳未満で遺族年金を受給中ですが国民年金に加入するのですか',
  ]) {
    const x = begin(q)
    assert.equal(x.kind, 'dialog', q)
    assert.equal(x.session.facts.age, undefined, q)
  }
  assert.deepEqual(guidesFor('在職老齢年金の支給停止の申出を教えて'), [])
  assert.deepEqual(guidesFor('厚生年金に加入中の夫の年末調整で国民年金保険料を控除できますか'), [])
  ask('厚生年金保険に加入した後、国民年金に同時に入る必要はありますか')
  ask('来月から厚生年金保険に加入しますが、その前に国民年金への加入が必要ですか', 'national')
  ask('老齢基礎年金と老齢厚生年金は何が違いますか', 'pensionbase', 'pensionwork')
})
test('医療費控除の案内と給付の日額計算は一緒に聞ける', () => {
  const q = '出産手当金は日額いくらで、医療費控除から引きますか？'
  ask(q, 'maternity')
  assert.deepEqual(
    guidesFor(q).map((g) => g.id),
    ['maternity-credit'],
  )
  ask('出産手当金は医療費控除から引きますか')
  ask('傷病手当金の受給中に再雇用で給与が下がったら影響は？')
})
