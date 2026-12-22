import assert from 'node:assert/strict'
import test from 'node:test'
import { observe } from '../checks/external/score.ts'
import { begin } from '../src/consult/plan/index.ts'
import { guidesFor } from '../src/consult/guides.ts'
const selected = (q: string) => observe(q).selected
const guide = (q: string) => guidesFor(q).map((g) => g.id)

test('申請条件、日の扱い、時間の計算を分けて、逆順でも独立した目的をすべて残す', () => {
  const questions: [string, string, string, string][] = [
    [
      '同僚と年休の希望日が重なると後から出した側が取れない',
      '有給休暇は何日付与される？',
      'leave',
      'leave-timing',
    ],
    ['電話当番で昼休みも席を離れられない', '実働7時間で休憩は最低何分？', 'break', 'break-split'],
    [
      '業績悪化で解雇されるのは正当？',
      '解雇予告は何日前までですか',
      'notice',
      'dismissal-validity,economic-dismissal',
    ],
    ['退職後再雇用されたら年休は引き継げる？', '勤続半年なら有休は何日？', 'leave', 'leave-renewal'],
    ['介護休業を会社に断られた', '介護休業は何日何回まで？', 'careleave', 'care-entry'],
    [
      '育児休業を取りたいのに会社に制度がない',
      '出産後はいつから働ける？',
      'parententry,postpartum',
      'parent-refusal',
    ],
    ['パート用の就業規則は別ですか', '何人から就業規則が必要？', 'regulations', 'part-rules'],
    ['業務委託ですが指揮監督されています', '年収5000万の税金を教えて', 'salary', 'work-relation'],
    [
      '有期契約を5年以上反復更新して雇止めされた',
      '解雇の予告手当はどうなる？',
      'conversion,notice',
      'work-renewal',
    ],
    ['時給の最低額を知りたい', '残業で賃金の割増しはあるの？', 'wage,premium', 'pay-method'],
    ['有給休暇で皆勤手当がなくなります', '年休の付与日数を知りたい', 'leave', 'leave-bonus'],
    ['休憩中は電話番をしています', '労働時間の上限と法定休日は？', 'hours,dayoff', 'break-split'],
  ]
  for (const [a, b, ids, guideIds] of questions)
    for (const [first, last] of [
      [a, b],
      [b, a],
    ]) {
      const q = first + '。' + last
      const expected = ids.split(',')
      if (first === b && ids !== 'hours,dayoff') expected.reverse()
      assert.deepEqual(selected(q), expected, q)
      assert.deepEqual(guide(q), guideIds.split(','), q)
    }
})

test('「N年間」は現在の勤務を明示した場合だけ月数にする。離職済み、別の人、年数の訂正、勤務予定は聞き直す', () => {
  const months = (q: string) => {
    const r = begin(q + '。有休は何日？')
    assert.equal(r.kind, 'dialog', q)
    assert.equal(r.session.rule.id, 'leave', q)
    return r.session.facts.months
  }
  for (const q of [
    'この会社で16年間勤務しています',
    '16年間、営業として勤めています',
    '今の店で１６年間ずっと働いています',
    '１６年間働いております',
    '同じ会社で16年間経理担当として勤めています。会社によって休暇の取り扱いが違うのですか',
  ])
    assert.equal(months(q), 192, q)
  for (const q of [
    '前職では16年間勤務していました',
    '16年間勤めた会社を昨年退職しました',
    '16年間のうち10年は別の会社で働いています',
    '16年間は通算です',
    '過去16年間勤務してきました',
    '16年間勤めていますが、正しくは13年です',
    '16年間は休職していました',
    '16年間の契約を締結したばかりです',
    '16年間勤めていますが、別の職場に変わりました',
    '父は16年間勤めています。自分の',
    '16年間働いています。勤続期間は違うかもしれません',
    '1.5年間勤務しています',
    '16年間働いていますが、産休10か月を挟んでいます',
    '16年間勤務します',
    '昨年入社して3か月間だけ勤務しました',
    '妻は勤続15年、私の場合は',
    '勤続16年ではなく通算期間の話です',
    '同僚が16年間働いています。私の場合は',
  ])
    assert.equal(months(q), undefined, q)
  assert.equal(months('勤続は半年で、16年間働いていきたい'), 6)
})

test('証拠を集める相談では個別計算をせず、禁止の類型と日数の確認は両方表示する', () => {
  for (const q of [
    '育児休業給付がないと言われました',
    '配偶者の会社に育休がない。給付の条件は？',
    '有期契約を更新しないとき、労働保険料は？',
    '海外の会社の勤務で年休が重なった',
    '引っ越してスマホの契約更新を断られました',
    '委託契約の会計処理について質問',
    '皆勤手当が廃止になる。残業代はいくら？',
    '社内預金の利息は課税？',
    '介護休業取得者の統計データを知りたい',
    '介護休業給付金の支払について',
    '介護休業はいつから取得できる制度になったの？',
    '毎年休まず働いていますが年末調整は？',
    '定年後に再雇用されたら失業保険を引き継げますか',
    '会社の業績が悪化して解雇後に受け取った保険金への課税は？',
    '手当の計算でパートの最低額に何を含む？',
    '副業として毎月共済掛金を給与から天引きしたら確定申告に含めるか',
  ]) {
    assert.deepEqual(selected(q), [], q)
    assert.deepEqual(guide(q), [], q)
  }
  const dues = '共済掛金が毎月給料から差し引かれる。許される？'
  assert.deepEqual(selected(dues), ['paydeduct'])
  assert.deepEqual(guide(dues), ['pay-method'])
  for (const [q, id] of [
    ['給与から社内預金を勝手に天引きされた', 'work-savings'],
    ['介護休業給付の申請は誰にする？', 'care-filing'],
    ['配偶者を介護するため介護休業を取りたいのに制度が無いと断られた', 'care-entry'],
    ['皆勤手当の算定で有給休暇を休みと数えるのは問題ありませんか', 'leave-bonus'],
    ['休憩時間も電話受付で席を外せません', 'break-split'],
    ['退職のとき、未消化の有給休暇は買い取ってもらえる？', 'leave-buy'],
    ['有期雇用の雇止めは何日前に通知？', 'renewal-notice'],
  ]) {
    assert.deepEqual(selected(q), [], q)
    assert.deepEqual(guide(q), [id], q)
  }
  const q = '法律上どのような解雇が禁止されますか'
  assert.deepEqual(selected(q), ['protection'])
  assert.deepEqual(guide(q), ['dismissal-validity', 'dismissal-bans'])
})

test('有期の雇止め、最低賃金と割増を入口で分け、5年超から契約回数と期間を逆算しない', () => {
  const first = begin('有期の労働契約の更新を繰り返し5年を超えました。会社が契約を更新しないそうです。')
  assert.equal(first.kind, 'dialog')
  assert.equal(first.session.rule.id, 'conversion')
  assert.deepEqual(first.session.facts, {})
  assert.deepEqual(selected('時間外・休日・深夜労働で割増賃金が支払われる条件は？'), ['premium'])
  assert.deepEqual(selected('残業代がいくら払われるか金額を計算して'), [])
  assert.deepEqual(selected('育児休業の規定がないと言われ拒否されました'), ['parententry'])
  assert.deepEqual(selected('パートの賃金の最低額と残業の割増はあるの？'), ['wage', 'premium'])
})

test('待機と名目の休憩が同居する場合、拘束された時間を休憩に繰り入れない', () => {
  for (const q of [
    '実働7時間、休憩50分です。休憩中は電話番。足りる？',
    '実働9時間、休憩60分。ずっと店番です。休憩時間は最低何分必要？',
    '実働8時間、昼休み45分。全て電話当番。法定の休憩は足りますか？',
  ]) {
    const r = begin(q)
    assert.equal(r.kind, 'dialog', q)
    assert.equal(r.session.rule.id, 'break')
    assert.equal(r.session.facts.rest, undefined)
    assert.deepEqual(guide(q), ['break-split'])
  }
})
