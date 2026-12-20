import assert from 'node:assert/strict'
import test from 'node:test'
import { observe } from '../checks/external/score.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { begin } from '../src/consult/plan/index.ts'

function check(q: string, ids: string[], ...guidance: string[]) {
  assert.deepEqual([...observe(q).selected].sort(), [...ids].sort(), q)
  assert.deepEqual(
    guidesFor(q)
      .map((g) => g.id)
      .sort(),
    guidance.map((k) => 'pension-' + k).sort(),
    q,
  )
}

test('退職・転職と第3号、国内の強制加入と海外の任意加入、加入者と受給者を切り分ける', () => {
  for (const actor of ['夫', '妻', '配偶者', '主人'])
    for (const change of ['転職', '退職', '離職', '退社'])
      for (const ending of [
        '国民年金の届出は必要？',
        '年金の届け出をしないといけませんか',
        '国民年金の手続きが必要ですか',
      ]) {
        const q = actor + 'が55歳で' + change + 'しました。私も' + ending
        check(q, ['national'], 'household')
        const r = begin(q)
        assert.equal(r.kind, 'dialog', q)
        assert.deepEqual(r.session.facts, {}, q)
      }
  for (const where of [
    '外国に住んでいても',
    '海外在住ですが',
    '海外赴任中でも',
    '国外に転出しました。',
    '海外に移住したら',
  ])
    for (const ask of [
      '国民年金に加入できる？',
      '国民年金の任意加入は可能？',
      '国民年金に入れますか？',
      '国民年金を払い続けられますか？',
    ])
      check(where + ask, [], 'expat')
  for (const q of [
    '国民年金は誰が入る？',
    'どういう方が国民年金に加入するの？',
    'どんな人が国民年金の対象？',
    '国民年金は全員加入ですか？',
  ])
    check(q, ['national'], 'coverage')
  check('国民年金と厚生年金はそれぞれ誰が加入するの？', ['national', 'kosei'], 'coverage', 'workplace')
  check('夫が退職したので国民年金の控除証明書を再発行したい', [])
  check('国民年金に加入していなくても年金をもらえますか', [])
  check('妻が退職したら国民年金基金の解約の手続きはどうする？', [])
})

test('勤務時間が短い人に常用従業員の年齢だけを当てはめず、併せて聞かれた雇用保険を残す', () => {
  for (const label of ['短時間職員', '短時間で勤務', '週22時間', 'アルバイト', 'パートタイム', '時短勤務']) {
    check(label + 'でも厚生年金に加入できる？', [], 'workplace')
    for (const order of ['雇用保険と厚生年金', '厚生年金と雇用保険'])
      check(label + 'です。' + order + 'に入れますか', ['jobcover'], 'workplace')
  }
  check('会社に勤めたら厚生年金は必ず加入？', ['kosei'], 'workplace')
  check('自宅はアパートです。厚生年金に加入できますか？', ['kosei'])
  check('正社員で働いています。厚生年金に加入できる？', ['kosei'])
})

test('納め方、改定率、金額、期限を区別。別の税額を聞かれても保険料を計算しない', () => {
  for (const req of [
    '国民年金の保険料の支払い方法',
    '国民年金保険料はどこで納める',
    '国民年金の納付方法',
    '国民年金保険料はカード払い？',
    '国民年金は口座振替できる？',
    '国民年金をスマホで払える？',
  ]) {
    check(req, [], 'payment')
    const tax = '年収5000万円の税金はいくら？'
    for (const joint of ['。', '？別件で、', 'と'])
      for (const q of [req + joint + tax, tax + joint + req]) {
        check(q, ['salary'], 'payment')
        const out = begin(q)
        assert.equal(out.kind, 'plan')
        assert.equal(out.plan.items[0].session.facts.gross, 50000000)
      }
  }
  for (const how of ['どう決まる？', 'どうやって計算される？', '年収で変わる？', 'どのように算出されますか'])
    check('国民年金の保険料は' + how, [], 'revision')
  check('国民年金の保険料の決まり方と月額、納付期限を教えて', ['pensionfee', 'pensiondue'], 'revision')
  check('国民年金の保険料の支払い方法と納付期限は？', ['pensiondue'], 'payment')
  check('国民年金の納付方法と月額は？', ['pensionfee'], 'payment')
  check('国民年金保険料のクレジットカード払いと保険料の改定率を教えて', [], 'payment', 'revision')
  check('国民年金の保険料を口座振替にしたときの割引額はいくらですか', [])
  check('2025年度の国民年金保険料の納付方法と月額は？', [], 'payment')
})

test('分割の効果と本人の老齢厚生年金の受給条件、分割払い、請求手続を区別', () => {
  for (const q of [
    '離婚の年金分割で老齢厚生年金の受給資格ももらえる？',
    '合意分割で受給資格期間が延びますか？',
  ]) {
    check(q, [], 'division')
    check(q + '別件で、退職後に国民年金に加入する必要は？', ['national'], 'division', 'transition')
    check(q + '老齢厚生年金は何歳から受給できる？', ['pensionwork'], 'division')
  }
  check('受給資格がない場合も合意分割は請求できますか', [])
  check('国民年金の保険料を分割払いできますか', [])
})
