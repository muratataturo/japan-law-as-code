import test from 'node:test'
import assert from 'node:assert/strict'
import { observe } from '../checks/external/score.ts'
import { clarify } from '../src/consult/clarify.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { salaryFacts } from '../src/consult/plan/salary-input.ts'
import { taxSummary, taxSummaryText, type TaxSummaryKey } from '../src/consult/resident-explanations.ts'

const expected = [
  ['市民税と個人住民税は同じなの？', 'resident-groups'],
  ['市・府民税は住民税に含まれますか？', 'resident-groups'],
  ['道民税って住民税の一部ですか？', 'resident-groups'],
  ['住民税って市民税と県民税の合計なの？', 'resident-groups'],
  ['市県民税、個人住民税、2種類の税を払うってこと？', 'resident-groups'],
  ['個人の市町村民税と都道府県民税の違いを知りたい', 'resident-groups'],
  ['市県民税は所得税とは別物ですか？', 'tax-compare'],
  ['特別区民税と住民税ってイコール？', 'resident-groups'],
  ['収入金額と所得金額は何が違うの', 'resident-income-words'],
  ['給料の額面と所得の差は何', 'resident-income-words'],
  ['所得と収入ってどう違う？', 'resident-income-words'],
  ['所得と手取りは同じ額ですか', 'resident-income-words'],
  ['収入と所得の違いと年収5000万円の税金が知りたい', 'resident-income-words salary'],
  ['給与と公的年金で収入から所得はどう計算される？', 'resident-income-words'],
  ['住民税の申告書を送る時の添付書類は？', 'resident-post'],
  ['市民税の申告は郵送でも出せる？', 'resident-post'],
  ['住民税を申告します。郵送でいい？', 'resident-post'],
  ['市民税県民税の申告書は何を用意するの', 'resident-post'],
  ['郵送で個人市民税の申告をしたい', 'resident-post'],
  ['住民税申告の期限と郵送する書類を教えて', 'resident-post resident-return'],
  ['区民税申告を郵送する方法は？一緒に出すものは？', 'resident-post'],
  ['住民税の申告に何が必要ですか、郵送可能ですか', 'resident-post'],
  ['普通徴収って何？特別徴収とどこが違うの？', 'resident-direct'],
  ['個人住民税は自分で払っているけど会社の天引きに変えられる？', 'tax-switch'],
  ['普通徴収から給料天引きにしたい', 'tax-switch'],
  ['住民税を納付書で払ってきたのを会社から引いて欲しい', 'tax-switch'],
  ['普通徴収と特別徴収と、途中で切り替えるには', 'tax-switch'],
  ['うちの会社に入った人を特別徴収に変更するには？', 'tax-employer'],
  ['給与計算担当です。特別徴収の手順を知りたい。', 'tax-employer'],
  ['昨年末に会社を辞めた。残りの住民税は自分で払う？', 'resident-retirement'],
  ['定年退職したら残りの住民税はどうなります？', 'resident-retirement resexit'],
  ['亡くなった母の住民税は誰が納めることになるのでしょうか？', 'tax-deceased'],
  ['給与の住民税を引かれていた会社を退職。残りは？', 'resident-retirement'],
  ['年金もらってるのに住民税の通知って来るの？', 'tax-pension-income'],
  ['老齢年金だけでも市県民税は課税対象になる？', 'tax-pension-income'],
  ['年金のほかに給料もあるけど市民税は全額年金から天引きですか', 'tax-annuity-share'],
  ['医療費控除は医療費が8万円では足りない？', 'resident-medical-overview'],
  ['年間で9万円しか医療費がなくても医療費控除できる？', 'resident-medical-overview'],
  ['医療費控除は十万円未満だと絶対に使えないんでしょうか', 'resident-medical-overview'],
  ['年収5000万の税金の内訳と普通徴収と特別徴収の違いが知りたい', 'resident-direct salary'],
  ['年収5000万円の手取りと、個人住民税を郵送で申告するときの添付書類は？', 'resident-post salary'],
  ['市県民税と住民税の違いと、ふるさと納税のワンストップの条件', 'resident-groups onestop'],
  ['税法上は別居でも生計が同じって言えるの？', 'resident-common-life'],
  ['医療費控除の家族の範囲は？', 'resident-medical-overview'],
] as const
const other = [
  '会社の法人住民税と市県民税は違うの？',
  'たとえば市県民税と住民税の違いを英訳してください',
  '所得証明書と収入証明書は同じものですか？',
  '家計簿の収入と所得を英語に翻訳して',
  '事業所税の申告書も郵送できる？',
  '普通徴収じゃなくて特別徴収から普通徴収に切り替えたい',
  '住民税ではないです。固定資産税の納付方法の違い',
  '住民税の申告を郵送したくないので別の方法を教えて',
  '住民税の郵送申告はしません',
  '区民税が二重にきた。住民税と市民税の通知、どう違う？',
  '年金の保険料にも住民税がかかるの？',
  '年金だけで住民税非課税世帯だが給付の対象になる？',
  '介護保険料の普通徴収から特別徴収への変更は？',
  '国民健康保険の普通徴収と特別徴収、どう違う？',
  '国保税の特別徴収と普通徴収はどういう仕組み？',
  '後期高齢者医療保険料の普通徴収と特別徴収の違い',
  '介護保険を年金から全額特別徴収される？',
  '年収5000万の会社に勤める父が退職した。私の住民税は？',
  '父が退職しました。残りの私の住民税を調べたい',
  '私の給与から引かれていた住民税について。夫が退職しました。残りの住民税の支払いは？',
  '医療費控除はレーシックも対象でしょうか',
  '交通費が年に10万円なら医療費控除になるか？',
  '税制改正前の医療費控除基準額は？',
  '譲渡所得と給与所得の収入と所得の違い',
  '児童手当の扶養と税の扶養で生計の条件は同じ？',
  '飲食の食品衛生の資格者講習は他県で受けられますか',
  '医療費控除については不要です。住宅ローン控除とは？',
  '10万円以下で医療費控除になるのはコンタクトレンズ？',
  '住民税の申告欄にどの額を記入する？郵送はしません',
  '昨年の収入から所得証明の金額が違うのはなぜ？',
]
function result(q: string) {
  return [...guidesFor(q).map((g) => g.view ?? g.id), ...observe(q).selected]
}
function forms(q: string) {
  return [
    ...new Set([
      q,
      q.normalize('NFKC'),
      q
        .replaceAll('の', ' の ')
        .replaceAll('？', '?')
        .replace(/[0-9]/g, (d) => String.fromCharCode(d.charCodeAt(0) + 65248)),
      q.replace(/([?？])$/, '。'),
    ]),
  ]
}
test('住民税の呼称、通知、徴収・申告、医療費の説明を区別。明示された給与額を試算にだけ渡す', () => {
  let n = 0
  for (const [q, labels] of expected)
    for (const s of forms(q)) {
      n++
      assert.deepEqual(result(s).sort(), labels.split(' ').sort(), s)
      if (labels.includes(' salary')) assert.equal(salaryFacts(s).gross, 50000000, s)
    }
  assert.equal(expected.length, 44)
  assert.ok(n >= 86)
})
test('保険や給付、法人、翻訳、特定の診療、他人の退職へのすり替えを防ぐ', () => {
  for (const q of other)
    for (const s of forms(q)) {
      assert.deepEqual(result(s), [], s)
      assert.deepEqual(
        observe(s).suggestions.filter((x) => ['salary', 'townfile', 'resexit'].includes(x)),
        [],
        s,
      )
    }
  assert.equal(other.length, 30)
})
test('申告書の取り寄せと提出を区別。過去や第三者の税額を質問しない', () => {
  for (const q of [
    '市民税の申告書を郵送してほしい',
    '郵送で市県民税の申告書を取り寄せたい',
    '住民税申告書を送ってもらえますか？',
  ])
    assert.deepEqual(result(q), ['resident-form'], q)
  for (const q of [
    '住民税を給与から天引きしていた会社を退職した。残りの住民税はどう納める？',
    '会社を退職し給与から引いていた住民税が残った。残額はどう払う？',
  ])
    assert.deepEqual(result(q), ['resident-retirement', 'resexit'], q)
  assert.deepEqual(result('住民税の申告を郵送する話ではない。年収の所得税の比較をしたい'), ['salary'])
})
test('案内の画面に出す比較図と保存用の説明は全行同一。専用のあて先を使う', () => {
  const seen = new Set<string>()
  for (const q of [...expected.map((x) => x[0]), '所得税の扶養控除で生計を一にするとは？']) {
    for (const g of guidesFor(q)) {
      const k = g.view ?? g.id
      if (!Object.hasOwn(taxSummary, k)) continue
      assert.equal(g.answer.split(taxSummaryText(k as TaxSummaryKey)).length, 2, k)
      assert.ok(g.sources.length)
      assert.ok(g.refs.length)
      seen.add(k)
    }
  }
  assert.deepEqual(seen, new Set(Object.keys(taxSummary)))
})
test('生計の制度を明示しなければ、税と保険を分けてどの候補からも先へ進む', () => {
  for (const q of [
    '生計が同じって何ですか？',
    '生計を一にするとはどういうことでしょうか',
    '同一生計の意味',
    '生計を一にしているとは？',
  ]) {
    const c = clarify(q)
    assert.equal(c?.subject, 'resident', q)
    assert.deepEqual(
      c?.options.map((x) => result(x.question)),
      [['resident-common-life'], ['resident-separate'], ['resident-medical-overview'], ['member-family']],
    )
    assert.deepEqual(result(q), [])
  }
  for (const q of [
    '生活費が同じ',
    '同一生計の夫の収入は？',
    '別生計の食費',
    '健康保険で同一生計と言われた',
    '税法上の生計を一にするとは？',
  ])
    assert.equal(clarify(q), undefined, q)
})
