import type { ConsultExample } from './compound.ts'

// New phrasings evaluated against ce495ad. Interpretations are hand-written.
// A commission wage comparison already includes the minimum-wage check.
export const everydayExamples: ConsultExample[] = [
  {
    question: '会社員、額面で年間5千万円です。国と自治体に納める税はそれぞれいくらで手元にはどれだけ残る？',
    expected: ['salary'],
    gross: 50000000,
  },
  {
    question: 'ボーナス込みで年収が５０００万。年に支払う税の種類と金額が知りたいです。',
    expected: ['salary'],
    gross: 50000000,
  },
  {
    question: '給与年収5000万のとき、住民税と所得税、あと森林環境税と復興特別所得税も教えて',
    expected: ['salary'],
    gross: 50000000,
  },
  {
    question: '年収5000万で配偶者と子どもがいます。手取りと税額の内訳を知りたい',
    expected: ['salary'],
    gross: 50000000,
  },
  {
    question: '年収が5,000万円。祖母から200万円受け取った。両方の税金とその合計は？',
    expected: ['salary', 'gift'],
    gross: 50000000,
  },
  {
    question: '月給60万円、父に1000万もらった。給料と贈与の税金いくら？',
    expected: ['salary', 'gift'],
    gross: null,
  },
  {
    question: '課税所得700万円、贈与が500万円。所得税と贈与税でいくら持ってかれる？',
    expected: ['income', 'gift'],
  },
  {
    question: '年収900万円、母の遺産が5千万円。給与の税額と相続税、相続の基礎控除を知りたい。',
    expected: ['salary', 'estate', 'allowance'],
    gross: 9000000,
  },
  {
    question: '夫が死亡して遺産は8000万、私と娘と息子で相続。誰がいくらで、控除した後の税額は？',
    expected: ['inheritance', 'estate', 'allowance'],
  },
  {
    question: '父が亡くなって母と子供が2人います。家族それぞれの取り分と相続税を調べたい。',
    expected: ['inheritance', 'estate'],
  },
  {
    question: '東京のコンビニで時給1,200円。実働7時間で休みは30分だけ。最賃と休憩どっちもアウト？',
    expected: ['wage', 'break'],
  },
  {
    question: '週に3回働くバイト、入って半年。年休の付与数と、年間5日休む義務があるのか教えて。',
    expected: ['leave', 'designation'],
  },
  {
    question: '有給はいつから何日もらえる？会社が年に五日は取れって言うのはどうして？',
    expected: ['leave', 'designation'],
  },
  {
    question: '昨日突然クビって言われた。有休は残ってる。予告手当と年休の日数を教えて。',
    expected: ['leave', 'notice'],
  },
  {
    question: '赤ちゃんが生まれたので出生の届出の期限といつから仕事に戻れるかが知りたい',
    expected: ['postpartum', 'registry'],
  },
  {
    question: '産後に職場復帰できる時期と出生届を出す期限を知りたい',
    expected: ['postpartum', 'registry'],
  },
  {
    question: '友人から100万円借りています。年利18％で、遅れたら年30％。上限を超えますか？',
    expected: ['interest', 'damages'],
  },
  {
    question: '100万円の借金。普通の利息と遅延損害金ってどこまで取られる？',
    expected: ['interest', 'damages'],
  },
  {
    question: '高校生の息子が勝手に通販で購入。親の承諾なしでも有効？返品やクーリングオフはできる？',
    expected: ['minor', 'mail-return', 'cooling'],
  },
  {
    question: 'ジムの退会で請求された違約金と、支払いが遅れた場合の損害金には上限があるの？',
    expected: ['cancellation', 'consumer-delay'],
  },
  {
    question: '17才だけど、成人、結婚、選挙への投票はいつから？',
    expected: ['adult', 'marriage', 'election'],
  },
  {
    question: '18歳から大人になると、親の承諾なしで契約したり結婚したりできる？',
    expected: ['adult', 'minor', 'marriage'],
  },
  {
    question: '役所の処分に納得できません。審査請求と処分取消しの裁判はそれぞれいつまで？',
    expected: ['suit', 'appeal'],
  },
  {
    question: '契約で指定された1か月の満了と、裁判の期限が休日のときはそれぞれいつになる？',
    expected: ['period', 'court-day'],
  },
  {
    question: '土地を借りた時とアパートを借りた時では、契約期間のルールは違いますか？',
    expected: ['land', 'building'],
  },
  {
    question: '衆議院では何人出席すれば会議ができる？参議院で否決された後の再可決は何票必要？',
    expected: ['quorum', 'repass'],
  },
  {
    question: '株式会社の株主総会と国会の定足数って、必要な割合が違うの？',
    expected: ['stock', 'quorum'],
  },
  {
    question: '歩合制のパートなんですが最低賃金はどうやって計算？休憩はどれくらい必要？',
    expected: ['wage-commission', 'break'],
  },
  {
    question: '年収500万円の会社員で時給にするといくら？最低賃金と休憩、年収にかかる税金も確認したい。',
    expected: ['salary', 'wage', 'break'],
    gross: 5000000,
  },
  {
    question: '17歳の娘が訪問販売で契約しました。未成年の取消しとクーリングオフを確認したいです',
    expected: ['minor', 'cooling'],
  },
]
