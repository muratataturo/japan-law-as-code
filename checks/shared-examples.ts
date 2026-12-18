import type { ConsultExample } from './compound.ts'

// Multiple amounts can share a final predicate. A second sentence can refer to
// the transaction or person introduced by the first. Each remains a proposal.
export const sharedExamples: ConsultExample[] = [
  { question: '課税所得400万円と贈与200万円の税金をそれぞれ教えてください', expected: ['income', 'gift'] },
  {
    question: '今年の給与収入は600万円。母から200万の贈与を受けた。税金は合計いくら？',
    expected: ['salary', 'gift'],
    gross: 6000000,
  },
  {
    question: '年収５千万。月だと手取りいくら？　親から５００万ももらいました。',
    expected: ['salary', 'gift'],
    gross: 50000000,
  },
  {
    question: '課税所得が650万円で、300万円の贈与を受けました。それぞれいくら納税するの？',
    expected: ['income', 'gift'],
  },
  {
    question: '年収5,000万円から6,000万円になると額面と手取りの差はいくら変わる？',
    expected: ['salary'],
    gross: null,
  },
  {
    question: '給与800万で売上が副業で50万です、所得税と住民税はいくら？',
    expected: ['salary'],
    gross: null,
  },
  {
    question: '年収5000万円の所得税、住民税と社会保険料をざっくり知りたい。手取りは？',
    expected: ['salary'],
    gross: 50000000,
  },
  {
    question: '給与年収900万円と贈与300万円にかかる税金の合計を知りたい',
    expected: ['salary', 'gift'],
    gross: 9000000,
  },
  {
    question: '遺産が1億で相続人は妻と子が二人。いくら相続できて税金はいくら？',
    expected: ['inheritance', 'estate'],
  },
  {
    question: '母が亡くなり、現金5000万円が残りました。父と私と妹で相続。法定相続分と相続税を教えて。',
    expected: ['inheritance', 'estate'],
  },
  {
    question: '子が2人いて妻と遺産を分けます。相続税の基礎控除と税額は？',
    expected: ['inheritance', 'allowance', 'estate'],
  },
  {
    question: '相続人が夫と子供3人です。どのくらいずつ相続できて税金はいくら払うの？',
    expected: ['inheritance', 'estate'],
  },
  {
    question: '週4日で6か月働いたら、有給は何日ついて何日使わないといけませんか？',
    expected: ['leave', 'designation'],
  },
  { question: '有休が何日付いて、うち何日取らないとダメ？', expected: ['leave', 'designation'] },
  {
    question: 'パートです。年次有給休暇は何日付与されて何日消化しなきゃいけませんか？',
    expected: ['leave', 'designation'],
  },
  { question: '週3のバイトで半年。休憩ないけど有給と休憩ってどうなるの？', expected: ['leave', 'break'] },
  {
    question: 'バイトで時給1200円、実働9時間で昼休みは30分だけ。最低賃金と休憩、両方大丈夫？',
    expected: ['wage', 'break'],
  },
  {
    question: '今日8時間働いて30分しか休憩できないんだけど、給料も最低賃金以下かもしれない',
    expected: ['break', 'wage'],
  },
  { question: '時給1,500円で8時間働いたら休憩は何分？残業代も計算して', expected: ['break', 'wage'] },
  {
    question: '未成年の子供が親に黙ってネットで商品を買いました。取り消しか返品は可能でしょうか？',
    expected: ['minor', 'mail-return'],
  },
  {
    question: '17歳で契約した教材は取り消せる？クーリング・オフは間に合う？',
    expected: ['minor', 'cooling'],
  },
  {
    question: '16歳の時に契約しました。親の許可がなく、取り消したい。クーリングオフもできますか？',
    expected: ['minor', 'cooling'],
  },
  {
    question: 'フィットネスクラブを解約したい。違約金と滞納の利息の上限はいくら？',
    expected: ['cancellation', 'consumer-delay'],
  },
  {
    question: 'スポーツジムを退会します。違約金と会費の延滞金はいくらまでですか？',
    expected: ['cancellation', 'consumer-delay'],
  },
  { question: '50万を借りて利子が年20%で遅延損害金が年24%。違法？', expected: ['interest', 'damages'] },
  {
    question: '処分を知った日から、審査請求と取消訴訟の期限をそれぞれ知りたい',
    expected: ['appeal', 'suit'],
  },
  { question: '契約の期日が日曜ならどうなる？訴訟の期限も同じ？', expected: ['period', 'court-day'] },
  {
    question: '契約上の期限と民事裁判の書類提出期限が休日に重なるときの違いは？',
    expected: ['period', 'court-day'],
  },
  { question: '18歳になる日に成人？投票は誕生日の前日からできる？', expected: ['adult', 'election'] },
  { question: '国会の定足数と再可決の要件を教えて', expected: ['quorum', 'repass'] },
]
