import test from 'node:test'
import assert from 'node:assert/strict'
import { observe } from '../checks/external/score.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { getRule } from '../src/registry.ts'
import { proposals } from '../src/consult/extract.ts'
import { workViews, workLists, checklistText, type WorkList } from '../src/consult/workplace-views.ts'

const cards = (s: string) => guidesFor(s).map((g) => g.view ?? g.id)
const topics = (s: string) => observe(s).selected
const questions: Record<keyof typeof workViews, string[]> = {
  'work-offset': [
    '会社の車で事故を起こし、修理代が給料から引かれた',
    '給与からペナルティとして１回５００円引くのは違法？',
    'アルバイトで失敗するたびに時給から罰金を引かれます',
    '仕事でミスをしました。給料から弁償させると言われました',
    'レジ不足分を賃金から一方的に控除されました',
  ],
  'work-incident': [
    '職場で先輩からいじめを受けた。どこに相談できる？',
    '会社でセクハラを受けた。社内で話しづらい場合の相談先は？',
    '職場の人間関係で悩んでます。部署で無視されています',
    '上司から暴言を受けています。誰に相談すればいい？',
    'パワハラになるか分からないけど、どこに相談できるの',
  ],
  'work-delivery': [
    '解雇通知書を30日前に発送したけど返送された。予告手当はどうなる？',
    '20日前に解雇を郵便で通知した。予告手当は？',
    '欠勤５日目。解雇を１５日前に郵送したが未着。予告日数は？',
    '1か月後に解雇と書いた通知書を自宅へ郵送したのですが不在です',
  ],
  'work-resign': [
    '入社から3か月、試用期間の満了時に辞めろと言われた。どうすればいい',
    'パートが契約途中で解雇された。退職願を出すように言われましたがどうしたらいい？',
    '会社から退職を迫られた。どうしたらいい？',
    '会社から早く退職してと言われた。労働相談先は？',
  ],
  'work-low-pay': [
    'パートです。最低賃金以下だけどどこに相談したらいい？',
    '最低賃金を下回っています。どうしたらいい？',
  ],
  'work-discipline': ['経歴詐称で懲戒解雇できる？', '職場の機器を壊して懲戒解雇と言われた'],
  'work-outing': [
    '休憩中の外出に許可は要る？',
    '会社の昼休みに外出届を求められた',
    '職場で休憩中に外出するには許可必要？',
  ],
  'work-shift': [
    'パートのシフトが不定期。就業規則にはどう定めればよい？',
    '就業規則でアルバイトの労働時間をどう規定すればいいの？',
  ],
  'work-cash': ['使い切れず残った有給休暇をお金で清算して欲しい', '未消化の年休を金銭精算したいです'],
  'work-choice': ['年休を希望する日に取れない', '年休を申請したら却下された。希望日は休めないの？'],
  'work-parent': [
    '産休後の育休を取りたいが、会社から休まれると困ると言われた',
    '産休の後に育休を取らないでと言われました',
  ],
}

test('日常語で説明された出来事から案内を区別する。郵便の発送日や欠勤日数を予告日数にしない', () => {
  const notification = getRule('notice')
  assert.ok(notification)
  for (const [id, samples] of Object.entries(questions)) {
    const g = workViews[id as keyof typeof workViews]
    for (const q of samples) {
      assert.deepEqual(topics(q), id === 'work-delivery' ? ['notice'] : [], q)
      const shown = guidesFor(q).find((item) => item.view === id)
      assert.equal(shown?.id, g.id, q)
      assert.equal(shown?.answer, g.answer, q)
      if (id === 'work-delivery') assert.deepEqual(proposals(notification, q), {}, q)
    }
  }
  assert.equal(proposals(notification, '解雇を20日前に予告された。予告手当はいくら？').notice, 20)
  for (const key of Object.keys(workLists) as WorkList[]) {
    assert.ok(workViews[key].answer.endsWith(checklistText(key)))
    assert.equal(new Set(workLists[key].items).size, 3)
  }
})
test('相談先と計算、賃金と日数は別に扱う。金額や期間がなくても追加の質問へ進む', () => {
  const cases: [string, string[], string[]][] = [
    ['社員に辞めろと言われた。試用期間の終了時だがどうすれば', [], ['work-resign', 'trial-grounds']],
    ['契約社員が契約途中で解雇と言われて退職届を求められた。どうすれば？', [], ['work-resign', 'fixed-pay']],
    ['突然の配置転換を命じられた。どこに相談すればいい？', [], ['labor-desk']],
    ['職場で上司から暴言を受けている。休憩の最低時間も知りたい', ['break'], ['work-incident']],
    ['給与から修理代を天引きされた。年収5000万円。所得税と住民税も知りたい', ['salary'], ['work-offset']],
    ['パートの時給が最低賃金を下回っています。いくら不足？どこに相談できる？', ['wage'], ['work-low-pay']],
    ['有給と無給の介護休業。別途、年休の付与日数も知りたい', ['leave'], ['care-wages']],
    [
      'パートで半年契約を何度も繰り返した。次の契約更新はないとのこと',
      [],
      ['renewal-notice', 'work-renewal'],
    ],
    ['給与から住民税の天引きにミスがあったら？', [], ['resident-salary', 'resident-enquiry']],
    ['育児中で残業を免除してもらうことはできますか', ['familyexempt'], []],
    ['介護休業は有給ですか、無給ですか？', [], ['care-wages']],
    ['パートの無期労働契約への転換は義務ですか', ['conversion'], []],
    ['法定休日に出勤。代休を取ったら休日手当は支払われない？', ['premium'], ['shift-swap']],
    ['会社都合で解雇されたときの失業保険について教えて', ['jobqual', 'jobdays'], []],
    ['持病の治療で休職中。無給で生活費が心配です', ['sick'], []],
    ['児童手当の振込日はいつ？', ['childmonth'], []],
    ['児童手当の支給予定日と金額は？', ['childamount', 'childmonth'], []],
    ['子どもが19歳、進学していません。児童手当の第3子の数え方は？', ['childage'], []],
    ['児童手当の額改定の手続きで持ち物は何？', [], []],
    ['雇用保険の支給日数と受給要件は？', ['jobdays', 'jobqual'], []],
  ]
  for (const [q, t, g] of cases) {
    assert.deepEqual(topics(q), t, q)
    assert.deepEqual(cards(q), g, q)
  }
})
test('学校・賃貸・住民税・別の手続きから労働問題や所定外労働の免除を推測しない', () => {
  for (const q of [
    '学校でいじめ。担任の先生に相談したい',
    'ハラスメントについて研修を受けた',
    '部下へのハラスメントについて研修を受けたことがある',
    '職場のハラスメント研修資料を取り寄せたい',
    '会社を辞めたら自宅の賃貸契約更新はない？',
    'コンビニで働いている。アパートの契約更新はないと言われた',
    '上司のパワハラ研修資料を取り寄せたい',
    '勤務時間外の事故の修理代を保険で払いたい',
    '上司のミスで住民税を給与から二重に天引きされた',
    '会社の交通費の申請書をミスした。給与から所得税が引かれたのはなぜ？',
    '勤務先で仕事のミスがあった。住民税が給与から天引きされている',
    '給与から住民税の天引きにミスがあったら？',
    '解雇理由証明書を郵送してもらうには',
    '退職届は郵便で送ってよいか',
    '従業員が給与を受け取らなかったので解雇する',
    '職場の休憩時間外の外出届について確認したい',
    '試用期間中に自分の都合で退職したい',
    '会社を辞めても育児休業給付が出る？',
    '小学校就学前の子どもがいる。残業代の計算方法が知りたい',
    '手術のため入院します。業務中のけがのため休職し無給。給付は？',
  ]) {
    assert.deepEqual(
      cards(q).filter(
        (id) => Object.hasOwn(workViews, id) || ['renewal-notice', 'work-renewal'].includes(id),
      ),
      [],
      q,
    )
    assert.equal(
      topics(q).some((t) => ['sick', 'familyexempt', 'conversion'].includes(t)),
      false,
      q,
    )
  }
})

test('休業手当の不支給は明言した場合だけ0円の候補にする。終日・責任・平均賃金は推測しない', () => {
  const rule = getRule('suspension')
  assert.ok(rule)
  for (const q of [
    '会社都合の休業で、休業手当が全く支払われませんでした。',
    '休業を命じられました。休業手当は支給されていません',
    '勤務先が休業。何も手当が支払われません。どうすれば？',
    '工場が休業し、休業手当は不支給。',
  ])
    assert.deepEqual(proposals(rule, q), { paid: 0 }, q)
  for (const q of [
    '会社都合の休業手当は支払われない？',
    '休業手当は支払われませんか',
    '休業手当が出ない場合は？',
    '休業手当の金額は未定',
    '前回は休業手当は出なかったが今回は支給予定です',
    '先月は休業手当が支払われなかった',
    '半日だけ休業し休業手当は出なかった',
    '休業手当は一部だけ支給された',
    '同僚には休業手当は出なかった',
    '来月は休業手当が支給されないと聞きました',
    '会社都合で休業。休業手当が支払われないわけではない',
    '休業手当の額は0円か5000円か分かりません',
    '会社都合の休業で手当なしの予定',
    '労災の休業補償が終わり、休業手当が支給されない',
    '休業手当はなし。やっぱり2000円でした。',
  ])
    assert.equal('paid' in proposals(rule, q), false, q)
})
