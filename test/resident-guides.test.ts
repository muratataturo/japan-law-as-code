import test from 'node:test'
import assert from 'node:assert/strict'
import { observe } from '../checks/external/score.ts'
import { clarify } from '../src/consult/clarify.ts'
import { guidesFor } from '../src/consult/guides.ts'
const ids = (q: string) => guidesFor(q).map((g) => g.id)

test('住民税と特別徴収の曖昧な質問で、選択後だけ該当する案内または給与試算に進む', () => {
  const cases: [string[], string, string[]][] = [
    [
      ['源泉徴収票を紛失した', '源泉徴収票を再発行できますか'],
      'slip',
      ['salary-slip-office', 'retirement-slip-office', 'pension-slip-office'],
    ],
    [
      ['住民税について教えて', '個人住民税のことを知りたいです', '市民税について質問です'],
      'resident',
      ['salary', 'resident-liability', 'resident-filing', 'resident-direct', 'resident-enquiry'],
    ],
    [
      ['特別徴収って何ですか？', '住民税の特別徴収とは？', '個人住民税の天引きの仕組み'],
      'tax-collection',
      ['resident-salary', 'resident-pension', 'resident-direct'],
    ],
  ]
  for (const [qs, topic, expected] of cases)
    for (const q of qs) {
      assert.deepEqual(observe(q).selected, [], q)
      assert.deepEqual(ids(q), [], q)
      const c = clarify(q)!
      assert.equal(c?.subject, topic, q)
      assert.equal(c.options.length, expected.length)
      for (const [i, { question }] of c.options.entries()) {
        assert.equal(clarify(question), undefined, question)
        assert.deepEqual(
          [...ids(question), ...observe(question).selected],
          expected[i] === 'resident-filing' ? ['resident-filing', 'townfile'] : [expected[i]],
          question,
        )
      }
    }
  for (const q of [
    '年収5000万の住民税を計算して',
    '住民税の特別徴収の通知書はいつ発送？',
    '国保の特別徴収とは',
    '法人住民税について教えて',
    '所得税について教えて',
  ])
    assert.equal(clarify(q), undefined, q)
})

test('似た手続、別の給付、対象年度の違いで、案内を誤って混ぜない', () => {
  for (const [q, expected] of [
    ['住民税の申告書はどこで入手できる？', 'resident-form'],
    ['住民税の申告先はどこ？', 'resident-return'],
    ['転居後にどこから住民税の通知が届く？', 'resident-location'],
    ['特別徴収で給料から引かれる住民税について教えて', 'resident-salary'],
    ['住民税を公的年金から引く特別徴収は選択できる？', 'resident-pension'],
    ['新年度の所得証明書の発行時期はいつ？', 'resident-certificate-time'],
    ['市外に転出したら所得証明書をどこに請求する？', 'resident-certificate-place'],
    ['住民税の普通徴収の納付方法は？', 'resident-direct'],
    ['個人住民税の普通徴収はいつ払う？', 'resident-direct'],
    ['区民税の納税通知書の発送日は？', 'local-tax-post'],
    ['市民税の年金からの徴収額が変わったのはなぜ？', 'local-tax-pension'],
  ] as const) {
    assert.deepEqual(ids(q), [expected], q)
    assert.deepEqual(observe(q).selected, [], q)
  }
  for (const q of [
    '法人市民税と所得割の計算方法を知りたい',
    '住民税非課税世帯向けの学生の学費支援とは？',
    '年金生活の住民税非課税世帯は給付金の対象者か',
    '年金からの介護保険料・住民税の特別徴収が中止された理由は？',
    '住民税の特別徴収の金額は年金でどう決まる？',
    '法人の住民税の申告期限は？',
    '住民税の扶養控除の対象になる年収はいくらまで？',
    '住民税が非課税になる年収は2025年分でいくらから？',
    '年金からの特別徴収で介護保険料が変わるのはいつ？',
    '住民税の証明のために非課税証明書を代理人が取得できる？',
    '死亡退職金の住民税はどう計算する？',
    '出国後に給与を受け取る場合、住民税の課税地は？',
  ])
    assert.ok(!ids(q).some((k) => k.startsWith('resident-')), q + ' ' + ids(q))
})
test('住民税の基準額と普通徴収の期別を地域や年度なしで単独表示しない', () => {
  const threshold = guidesFor('年収いくらから住民税がかかる？').find((x) => x.id === 'resident-threshold')!
  assert.match(threshold.answer, /2026年.*2027年度.*横浜市.*119万円.*74万円.*45万円/s)
  assert.match(threshold.answer, /所得税.*2026年分.*178万円.*74万円.*104万円/)
  assert.match(threshold.limit, /超えても.*0円/)
  const direct = guidesFor('個人住民税の普通徴収の納期は？').find((x) => x.id === 'resident-direct')!
  assert.match(direct.answer, /1月.*条例.*広島市.*12月/)
  assert.ok(direct.refs.includes('localTax.320.1'))
})
