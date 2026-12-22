import test from 'node:test'
import assert from 'node:assert/strict'
import { observe } from '../checks/external/score.ts'
import { proposals } from '../src/consult/extract.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { emergency } from '../src/consult/immediate.ts'
import { decide, getRule } from '../src/registry.ts'
import { accidentIds } from '../src/router/accident.ts'

function check(question: string, ids: string[] = [], guides: string[] = []) {
  assert.deepEqual(observe(question).selected, ids, question)
  assert.deepEqual(
    guidesFor(question).map((g) => g.id),
    guides,
    question,
  )
}
test('勤務先や車種が省略された事故、目撃者の通報、事故後の事務を分ける', () => {
  for (const q of [
    '駅で人が倒れています。救急車を呼びたい',
    '職場で大けが。今すぐ救急車！',
    '今、会社の同僚が倒れた、意識なし。どうしよう',
    '通勤中の事故で救急車を呼びたい。今はどうすればいい？',
    '工場でけが人がいる。１１９番に電話したい。労災の報告期限は？',
  ])
    check(q, [], ['emergency-119'])
  for (const q of [
    '今、車にはねられた人が倒れている。どうすればよい？',
    '自転車通勤中、たった今バイクと衝突。労災ですか？',
    '今日通勤中に車と衝突、相手が逃げた。どうしたら？',
    '事故直後、自転車通勤中。どうすれば？',
    '通勤中に車と衝突。今けが人がいる。労災の手続？',
  ])
    check(q, [], ['road-accident'])
  for (const q of [
    '救急車を呼んだ後の費用を知りたい',
    '救急車が後ろから来たらどちら側に寄る？',
    '119番通報の件数を教えて',
    '今月の交通事故の統計',
    '海外で救急車を呼ぶ番号は？',
    '昨日の救急搬送で会社から労災申請を拒否された',
  ])
    assert.equal(emergency(q), undefined, q)
  check('今年の交通事故の労災申請期限を知りたい', ['accclaim'])
  check('昨日、自転車で事故に遭い救急車で搬送された後の治療費を労災で申請するには？', ['accmed'])
  check('通勤中の事故で救急車を呼んだ後、労災で治療費を請求するには？', ['accmed'])
})
test('複数文、疑問の対象、手続の順序に合わせて選び、明示していない業務災害を追加しない', () => {
  for (const q of [
    '会社には電車通勤で届けていますが、実際にマイカーで通勤中にケガ。労災になる？',
    '会社が車通勤を禁止していて自動車で出勤中に事故。労災は？',
    '車で帰宅途中に寄り道。交通事故。労災保険が使える？',
    '帰宅中に自転車から転落、通勤災害と認められる？',
  ])
    check(q, ['commuteway'])
  for (const q of [
    '会社が労災にしてくれない。自分で申請したい',
    '会社が労災じゃないと言い申請に協力してくれません',
    '会社が仕事のせいではないと言います。労災申請したい。',
  ])
    check(q, ['accassist'])
  check('労災の休業補償で給付基礎日額は6,522円。いくら？', ['accpay'])
  check('通勤中に自転車で事故。休業給付の時効と金額は？', ['accpay', 'accclaim'])
  check('通勤中に自転車で事故。休業給付と治療費は？', ['accdays', 'accmed'])
  check('労災で休業したときの有給の処理は？', ['accdays'], ['injury-paid'])
  check('通勤事故で治療後の手続きは？', [], ['injury-after'])
  check('通勤途中に事故に遭い車にひかれた。病院通いにかかる交通費は労災で出る？', [], ['injury-fare'])
  check('労災の休業補償給付と傷病手当金は併給できる？', [], ['injury-sick'])
})
test('賠償・別制度・既往の基準や対象外の働き方で労災の標準試算を始めない', () => {
  for (const q of [
    '去年の労災給付基礎日額の算出方法',
    '1か月の休業で給付基礎日額を決める場合、事故は2026年5月',
    '自営業者の特別加入で労災の休業補償はいくら？',
    '海上の船員の事故は労災扱い？',
    '労災の申請期限ではなく支給日はいつ？',
    '育児休業給付の支給期間は？',
    '通勤中の事故のあと、医療費控除はいくら？',
    '通勤中の自転車事故。過失割合はどうなる？',
    '自賠責と労災で重複請求できる？',
    '労災保険料率は業種別でいくらか',
    '事故で自動車を修理した。任意保険でいくらもらえる？',
    '通勤中、信号無視して自転車で事故。違反点数は？',
    '社用車で事故を起こしたら会社の修理代はいくら？',
    '労災の休業給付はいつ振り込まれる？',
  ])
    assert.deepEqual(
      observe(q).selected.filter((id) => accidentIds.has(id)),
      [],
      q,
    )
})
test('給付基礎日額は年収と区別し、別人、日数の幅、一部出勤、既往の例は自動で補わない', () => {
  const facts = (q: string) => proposals(getRule('accdays')!, q)
  assert.deepEqual(facts('業務災害で給付基礎日額6,522円。休業5日。給付は何日分？'), {
    incident: 'work',
    lostDays: 5,
    dailyBasis: 6522,
  })
  for (const q of [
    '労災で休業5日か10日になります。休業給付の額は？',
    '業務災害で4日休業、1日働いた。休業補償給付は？',
    '労災で休業は5日ではなく4日。いくらですか？',
    '通勤災害で入院5日、休業補償給付はいくら？',
  ])
    assert.equal(facts(q).lostDays, undefined, q)
  for (const q of [
    '給付基礎日額8,000円の妻。労災の休業補償は何割？',
    '労災の休業補償で給付基礎日額は6,52円。いくら？',
    '通勤災害で休業5日。給付基礎日額6522.50円。いくら？',
    '年収5000万円。労災の休業給付はいくら？',
    '前回の給付基礎日額は8000円。労災の休業給付は何割？',
  ])
    assert.equal(facts(q).dailyBasis, undefined, q)
  assert.equal(facts('業務災害じゃなく通勤災害。休業給付は何日目から？').incident, undefined)
})

test('質問を省く欄がJSONに残っている場合も、不正値は入力エラーとして扱う', () => {
  const cases = [
    ['accdays', { incident: 'work', absence: 'full', lostDays: 3 }, { payment: 'count', dailyBasis: -100 }],
    ['acccharge', { firstPayment: 'third' }, { careTotal: -10 }],
  ] as const
  for (const [id, enabled, stale] of cases) {
    const rule = getRule(id)!
    const hidden = rule.inactive?.(enabled)
    assert.ok(Object.keys(stale).every((key) => hidden?.includes(key)))
    assert.notEqual(decide(id, enabled).status, 'invalid')
    assert.equal(decide(id, { ...enabled, ...stale }).status, 'invalid')
  }
})
