import assert from 'node:assert/strict'
import test from 'node:test'
import { observe } from '../checks/external/score.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { clarify } from '../src/consult/clarify.ts'
import { begin } from '../src/consult/plan/index.ts'

const advice = (q: string) => guidesFor(q).map((g) => g.id)
test('手続の相談と別の計算を、前後を入れ替えても両方残す', () => {
  const pairs: [string, string, string, string][] = [
    ['年収5000万円のそれぞれの税金を教えて', '森林環境税の目的も知りたい', 'salary', 'forest-purpose'],
    [
      '年収5000万円のそれぞれの税金を教えて',
      '住民税の納税通知書はいつ発送ですか',
      'salary',
      'local-tax-post',
    ],
    ['遺産分割調停をしたい', '法定相続分の割合を知りたい', 'inheritance', 'family-division'],
    ['個人データを削除してほしい', 'ネット通販の返品期限も知りたい', 'mail-return', 'privacy-delete'],
    ['元夫と子の親子関係について知りたい', '出生届の期限はいつまで？', 'registry', 'family-parentage'],
    [
      '後見監督人選任に対する不服申立ては可能？',
      '行政処分の審査請求の期限も知りたい',
      'appeal',
      'family-supervisor',
    ],
    ['養子縁組で法定代理人の同意は必要？', '未成年者の契約の取消しを確認したい', 'minor', 'family-adoption'],
    ['限定承認の条件を教えて', '相続税の総額を試算したい', 'estate', 'family-limited'],
    ['相続放棄をしたい', '遺産分割でもめているので調停をしたい', 'renounce', 'family-waiver/family-division'],
  ]
  for (const [a, b, calc, g] of pairs) {
    for (const q of [a + '。' + b, b + '。' + a]) {
      assert.deepEqual(observe(q).selected, [calc], q)
      assert.deepEqual(advice(q), g.split('/'), q)
    }
  }
})
test('設問から税目を特定できなければ選択肢を示す。課税地を推測せず、他年度の発送日は答えない', () => {
  const expected = [
    'local-tax-post',
    'local-tax-salary',
    'property-tax-post',
    'car-tax-post',
    'light-tax-post',
  ]
  for (const q of [
    '納税通知書の発送日は？',
    '納税通知書はいつ頃届きますか？',
    '納税通知書は何月に送付されますか',
  ]) {
    const p = clarify(q)!
    assert.equal(p.subject, 'tax-notice')
    assert.deepEqual(advice(q), [])
    assert.deepEqual(observe(q).selected, [])
    assert.deepEqual(
      p.options.map(({ question }) => advice(question)),
      expected.map((id) => [id]),
    )
    for (const { question } of p.options) {
      assert.equal(clarify(question), undefined)
      assert.deepEqual(observe(question).selected, [])
    }
  }
  const unknown = '納税通知書が届いたのはなぜ？'
  assert.deepEqual(advice(unknown), [])
  assert.deepEqual(observe(unknown).selected, [])
  const ask = clarify(unknown)!
  assert.equal(ask.subject, 'tax-notice')
  assert.deepEqual(
    ask.options.map(({ question }) => advice(question)),
    [['resident-direct'], ['resident-enquiry'], ['tax-year-local'], ['tax-slip']],
  )
  for (const q of [
    '消費税の納税通知書はいつ届く？',
    '固定資産税の納付額はいくら？',
    '亡くなった母の納税通知書を受け取りました',
    '2023年度の住民税の通知書はいつ届きますか',
    '令和7年度の固定資産税の発送日を教えて',
    '納税通知書を紛失したら？',
  ]) {
    assert.equal(clarify(q), undefined, q)
    assert.deepEqual(advice(q), [], q)
  }
})
test('家事、通知、個人情報の文脈に限り、後の短い質問を直前の主題に結び付ける', () => {
  const samples = {
    '退会したのに個人データが残っています。削除してもらえますか？': 'privacy-delete',
    '後見監督人が選任されました。不服申立ては可能ですか': 'family-supervisor',
    '市民税の通知書のことです。いつ頃届きますか': 'local-tax-post',
    '共同相続人と遺産分割を進めています。話合いがまとまらないので調停できますか': 'family-division',
    個人情報保護法の対象に公立病院も含まれますか: 'privacy-public',
  }
  for (const [q, id] of Object.entries(samples)) {
    assert.deepEqual(observe(q).selected, [], q)
    assert.deepEqual(advice(q), [id], q)
  }
  for (const q of [
    '個人情報を伝えました。別件でSNSの投稿を削除したい',
    'ネット通販の返品と返金を求めたい',
    '遺産分割の調停により財産を売却。税務上の取扱いは？',
    '限定承認を行いました。死亡退職金の控除はどうなりますか',
    '医師の個人情報に該当し、レセプトの開示が必要ですか',
    '年金から特別徴収される社会保険料・住民税の額はどう決まりますか',
  ])
    assert.ok(!advice(q).some((k) => /^(?:family-|privacy-|local-tax-)/.test(k)), q)
})
test('死亡時期や放棄後の文書を起算日にせず、申述の希望と受理後の申請を分ける', () => {
  for (const q of [
    '父が5年前に亡くなりました。今から相続放棄できる？',
    '亡くなった母の遺産の放棄をしたいです',
    '相続放棄は今から可能？',
    '父が2026年1月5日に死亡。相続の放棄をしたいです',
  ]) {
    const r = begin(q)
    assert.equal(r.kind, 'dialog', q)
    assert.equal(r.session.rule.id, 'renounce', q)
    assert.equal(r.session.facts.known, undefined, q)
    assert.deepEqual(advice(q), ['family-waiver'], q)
  }
  for (const q of [
    '相続放棄をしたら次の相続人は？',
    '相続放棄の受理証明書はどこで取れる？',
    '相続放棄したいと話していたが撤回はできますか',
    '相続放棄した場合の債務の扱いは？',
  ]) {
    assert.ok(!observe(q).selected.includes('renounce'), q)
    assert.ok(!advice(q).includes('family-waiver'), q)
  }
})
