import type { ConsultExample } from './compound.ts'
import type { Journey } from './compound-journeys.ts'
import type { Scalar } from '../src/engine.ts'

// Record both explicitly supplied fields and the fields that must stay blank.
// The labelled follow-up answers are illustrative scenarios, not assumptions.
const blank: Record<string, string[]> = {
  nhiloss: ['lossPaper', 'lossAge', 'lossCode', 'lossCover'],
  nhispan: ['lossDay'],
  nhiincome: ['lossBasis', 'lossSalary', 'lossWage'],
}
type Row = {
  id: string
  title: string
  question: string
  expected: string[]
  cases: string[]
  facts: Record<string, Scalar>
  gross?: number
}
const rows: Row[] = [
  {
    id: 'loss-start',
    title: '会社都合と軽減期間の聞き返し',
    question: '会社都合で退職。国保料の軽減対象か、いつまで軽減されるか知りたい。',
    cases: ['nhiloss-code11', 'nhispan-winter'],
    expected: ['nhiloss', 'nhispan'],
    facts: {},
  },
  {
    id: 'loss-jan',
    title: '江東区で1月14日に離職',
    question: '江東区です。2026年1月14日に離職、離職理由コード11。国保の軽減対象かと軽減期間を教えて',
    cases: ['nhiloss-code11', 'nhispan-winter'],
    expected: ['nhiloss', 'nhispan'],
    facts: { lossCode: 11, lossDay: '2026-01-14' },
  },
  {
    id: 'loss-march',
    title: '令和8年3月末の資格と年度',
    question:
      '通常の雇用保険受給資格者証で離職理由は23。離職時64歳で今は国保加入中。離職日は令和8年3月31日。国保料の軽減は対象？期間も知りたい。',
    cases: ['nhiloss-code23', 'nhispan-march'],
    expected: ['nhiloss', 'nhispan'],
    facts: { lossPaper: 'regular', lossAge: 64, lossCode: 23, lossCover: 'member', lossDay: '2026-03-31' },
  },
  {
    id: 'loss-term',
    title: '3月30日の離職で理由は24',
    question: '2026年3月30日付で退職。離職時64歳、離職理由は24。国保料の軽減は対象ですか、いつまで？',
    cases: ['nhiloss-code24', 'nhispan-eve'],
    expected: ['nhiloss', 'nhispan'],
    facts: { lossAge: 64, lossCode: 24, lossDay: '2026-03-30' },
  },
  {
    id: 'loss-april',
    title: '年度初めの退職と会社側の働きかけ',
    question: '国民健康保険の失業軽減は何月から何月まで？2026年4月1日に退職で、離職理由は31です。対象？',
    cases: ['nhispan-april', 'nhiloss-code31'],
    expected: ['nhispan', 'nhiloss'],
    facts: { lossDay: '2026-04-01', lossCode: 31 },
  },
  {
    id: 'loss-paper',
    title: '離職票だけなら資格は保留',
    question: '離職票しかない。3月末に会社都合で退職。国保の軽減を受けられる？いつまで？',
    cases: ['nhiloss-wait', 'nhispan-march'],
    expected: ['nhiloss', 'nhispan'],
    facts: { lossPaper: 'waiting' },
  },
  {
    id: 'loss-age',
    title: '65歳の退職と制度上の期間',
    question: '通常の受給資格者証を確認中。65歳で退職したら国保の離職軽減は対象？軽減期間の仕組みも教えて。',
    cases: ['nhiloss-old', 'nhispan-march'],
    expected: ['nhiloss', 'nhispan'],
    facts: { lossPaper: 'regular', lossAge: 65 },
  },
  {
    id: 'loss-excluded',
    title: '受給資格者証に特と表示',
    question:
      '失業による国保の軽減対象と軽減期間を教えて。受給資格者証に「特」と表示あり。2026年4月30日に離職です。',
    cases: ['nhispan-may', 'nhiloss-elder'],
    expected: ['nhispan', 'nhiloss'],
    facts: { lossPaper: 'excluded', lossDay: '2026-04-30' },
  },
  {
    id: 'loss-none',
    title: '受給資格なしの場合の対象期間',
    question: '受給資格なしと決定したが国保の失業軽減に該当する？何月分まで？',
    cases: ['nhiloss-none', 'nhispan-feb'],
    expected: ['nhiloss', 'nhispan'],
    facts: { lossPaper: 'none' },
  },
  {
    id: 'loss-leap',
    title: 'うるう日の離職理由34',
    question: '退職日が2024年2月29日、離職理由コードは34。国保料の軽減対象と期間を知りたい。',
    cases: ['nhiloss-code34', 'nhispan-leapend'],
    expected: ['nhiloss', 'nhispan'],
    facts: { lossCode: 34, lossDay: '2024-02-29' },
  },
  {
    id: 'loss-net',
    title: '3月末の退職と前年の給与所得',
    question: '江東区の国保の軽減。2026年3月31日に離職、いつまでで前年の給与所得216万円はいくら扱い？',
    cases: ['nhispan-march', 'nhiincome-salary'],
    expected: ['nhispan', 'nhiincome'],
    facts: { lossDay: '2026-03-31', lossBasis: 'net', lossSalary: 2160000 },
  },
  {
    id: 'loss-gross',
    title: '大みそかの離職と2025年の収入',
    question: '2026年12月31日に離職。国保料の軽減はいつから？2025年の給与収入は300万。いくらで計算しますか？',
    cases: ['nhispan-year', 'nhiincome-gross'],
    expected: ['nhispan', 'nhiincome'],
    facts: { lossDay: '2026-12-31', lossBasis: 'gross', lossWage: 3000000 },
  },
  {
    id: 'loss-how',
    title: '給与所得の割合と適用期間',
    question: '退職後、非自発的失業者の国保料の軽減で給与所得は何割？いつまで？',
    cases: ['nhiincome-net', 'nhispan-april'],
    expected: ['nhiincome', 'nhispan'],
    facts: {},
  },
  {
    id: 'loss-zero',
    title: '2月末に退職し前年の給与所得なし',
    question: '国保の離職軽減を受けられる期間と所得の計算は？2026年2月28日退職。前年の給与所得0円。',
    cases: ['nhispan-feb', 'nhiincome-zero'],
    expected: ['nhispan', 'nhiincome'],
    facts: { lossDay: '2026-02-28', lossBasis: 'net', lossSalary: 0 },
  },
  {
    id: 'loss-deem',
    title: '退職理由と本人の所得300万円',
    question: '非自発的失業の国保の軽減対象と前年の給与所得300万の計算を知りたい',
    cases: ['nhiloss-code22', 'nhiincome-net'],
    expected: ['nhiloss', 'nhiincome'],
    facts: { lossBasis: 'net', lossSalary: 3000000 },
  },
  {
    id: 'loss-notify',
    title: '通知にある離職理由32と給与所得',
    question:
      '通常の受給資格通知、離職理由コードが32、離職時64歳、現在国保加入中。国保の軽減に該当しますか。前年の給与所得300万円なら何円扱い？',
    cases: ['nhiloss-code32', 'nhiincome-net'],
    expected: ['nhiloss', 'nhiincome'],
    facts: {
      lossPaper: 'regular',
      lossAge: 64,
      lossCode: 32,
      lossCover: 'member',
      lossBasis: 'net',
      lossSalary: 3000000,
    },
  },
  {
    id: 'loss-annual',
    title: '離職理由11と給与収入320万円',
    question: '国保料の軽減は離職理由11が対象？2025年の給与収入320万円だと給与所得をどう計算する？',
    cases: ['nhiloss-code11', 'nhiincome-three'],
    expected: ['nhiloss', 'nhiincome'],
    facts: { lossCode: 11, lossBasis: 'gross', lossWage: 3200000 },
  },
  {
    id: 'loss-voluntary',
    title: '自己都合で理由40と前年の所得',
    question: '国保料で離職理由40は軽減の対象か？去年の給与所得が300万円ならいくら扱い？',
    cases: ['nhiloss-code40', 'nhiincome-net'],
    expected: ['nhiloss', 'nhiincome'],
    facts: { lossCode: 40, lossBasis: 'net', lossSalary: 3000000 },
  },
  {
    id: 'loss-twelve',
    title: '欄番号と同じ理由12と読み替え',
    question: '失業で国保の軽減を申請したい。離職理由コードは12。対象の条件と給与所得の計算は？',
    cases: ['nhiloss-code12', 'nhiincome-net'],
    expected: ['nhiloss', 'nhiincome'],
    facts: { lossCode: 12 },
  },
  {
    id: 'loss-all',
    title: '資格と期間と給与所得を一度に確認',
    question:
      '令和8年3月31日に離職、離職時64歳。通常の雇用保険受給資格者証、離職理由は11。今は国保加入中。保険料の軽減は対象？いつまで？前年の給与所得300万円ならいくら扱い？',
    cases: ['nhiloss-code11', 'nhispan-march', 'nhiincome-net'],
    expected: ['nhiloss', 'nhispan', 'nhiincome'],
    facts: {
      lossPaper: 'regular',
      lossAge: 64,
      lossCode: 11,
      lossCover: 'member',
      lossDay: '2026-03-31',
      lossBasis: 'net',
      lossSalary: 3000000,
    },
  },
  {
    id: 'loss-open',
    title: '書類・日付・金額を今から確認',
    question: '国保の失業軽減は対象？いつまで？いくらで計算？',
    cases: ['nhiloss-code33', 'nhispan-winter', 'nhiincome-salary'],
    expected: ['nhiloss', 'nhispan', 'nhiincome'],
    facts: {},
  },
  {
    id: 'loss-job',
    title: '3月30日退職と給与収入の換算',
    question:
      '2026年3月30日に退職。離職理由23です。国保料の軽減が使えるかと期間と、2025年の給与収入320万円ならいくら扱いか知りたい',
    cases: ['nhiloss-code23', 'nhispan-eve', 'nhiincome-three'],
    expected: ['nhiloss', 'nhispan', 'nhiincome'],
    facts: { lossCode: 23, lossDay: '2026-03-30', lossBasis: 'gross', lossWage: 3200000 },
  },
  {
    id: 'loss-fraction',
    title: '加入先と給与所得1円の端数',
    question:
      '台東区の国保に加入中。非自発的失業の軽減が対象かと、いつまで軽減されるか。昨年の給与所得1円ならいくらになる？',
    cases: ['nhiloss-code34', 'nhispan-summer', 'nhiincome-tiny'],
    expected: ['nhiloss', 'nhispan', 'nhiincome'],
    facts: { lossCover: 'member', lossBasis: 'net', lossSalary: 1 },
  },
  {
    id: 'loss-outside',
    title: '理由25と期間・所得の仮定の区別',
    question:
      '国保料の離職軽減、離職理由は25。2026年1月14日に退職したら対象？いつからいつまで？前年の給与所得216万円なら何円？',
    cases: ['nhiloss-code25', 'nhispan-winter', 'nhiincome-salary'],
    expected: ['nhiloss', 'nhispan', 'nhiincome'],
    facts: { lossCode: 25, lossDay: '2026-01-14', lossBasis: 'net', lossSalary: 2160000 },
  },
  {
    id: 'loss-parent',
    title: '親の退職で本人の条件を補わない',
    question:
      '親が会社都合で辞めた。離職理由コード11で2026年3月31日退職なら国保料の軽減は対象ですか、期間は？',
    cases: ['nhiloss-code11', 'nhispan-march'],
    expected: ['nhiloss', 'nhispan'],
    facts: {},
  },
  {
    id: 'loss-correct',
    title: '日付の訂正がありどちらも確認',
    question: '離職日は2026年3月31日ではなく2026年3月30日。国保の離職軽減、対象かといつまでか知りたい。',
    cases: ['nhiloss-code31', 'nhispan-eve'],
    expected: ['nhiloss', 'nhispan'],
    facts: {},
  },
  {
    id: 'loss-family',
    title: '父の理由と母の日付を共有しない',
    question: '父の離職理由33、母の退職日は2026年3月31日。国保の軽減は対象かと期間を教えて。',
    cases: ['nhiloss-code33', 'nhispan-march'],
    expected: ['nhiloss', 'nhispan'],
    facts: {},
  },
  {
    id: 'loss-days',
    title: '雇い止めと基本手当の給付日数',
    question: '雇い止めで国保料の軽減対象か教えて。失業手当は何日もらえる？',
    cases: ['nhiloss-code22', 'jobdays-special'],
    expected: ['nhiloss', 'jobdays'],
    facts: {},
  },
  {
    id: 'loss-ordinary',
    title: '理由24と基本手当を別に確認',
    question: '国保の離職軽減、離職理由24は対象？それと失業手当は何日？',
    cases: ['nhiloss-code24', 'jobdays-twenty'],
    expected: ['nhiloss', 'jobdays'],
    facts: { lossCode: 24 },
  },
  {
    id: 'loss-end',
    title: '所定給付日数と国保の対象月',
    question: '失業手当を何日もらえるかと、国保の軽減期間が知りたい。2026年3月31日に退職した。',
    cases: ['jobdays-under', 'nhispan-march'],
    expected: ['jobdays', 'nhispan'],
    facts: { lossDay: '2026-03-31' },
  },
  {
    id: 'loss-tax',
    title: '年収5,000万円の税と離職理由',
    question: '年収5000万のそれぞれの税金を教えて。会社都合で離職した場合に国保料の軽減は対象？',
    cases: ['salary-50m', 'nhiloss-code31'],
    expected: ['salary', 'nhiloss'],
    facts: {},
    gross: 50000000,
  },
  {
    id: 'loss-year',
    title: '税金の年収と1月離職の期間',
    question: '2026年1月14日に離職。国保の軽減は何ヶ月？それと年収5000万円なら税金はそれぞれいくら？',
    cases: ['nhispan-winter', 'salary-50m'],
    expected: ['nhispan', 'salary'],
    facts: { lossDay: '2026-01-14' },
    gross: 50000000,
  },
  {
    id: 'loss-taxes',
    title: '軽減の資格・期間と2種類の税金',
    question: '国保の失業軽減は対象？いつまで？別に、年収5000万円の所得税と住民税は？',
    cases: ['nhiloss-code12', 'nhispan-winter', 'salary-50m'],
    expected: ['nhiloss', 'nhispan', 'salary'],
    facts: {},
    gross: 50000000,
  },
  {
    id: 'loss-triple',
    title: '軽減期間・失業手当・給与の税金',
    question: '退職後の国保の軽減期間と失業手当の給付日数と年収5000万円の税金を調べたい。',
    cases: ['nhispan-march', 'jobdays-twenty', 'salary-50m'],
    expected: ['nhispan', 'jobdays', 'salary'],
    facts: {},
    gross: 50000000,
  },
  {
    id: 'loss-pension',
    title: '国保軽減と国民年金の切替期限',
    question: '国保料の失業軽減の対象と、離職後に国民年金に切り替える期限の両方を教えて。',
    cases: ['nhiloss-code11', 'pensiondue-leap'],
    expected: ['nhiloss', 'pensiondue'],
    facts: {},
  },
  {
    id: 'loss-keep',
    title: '国保軽減と任意継続の申出期限',
    question: '国保の失業軽減の対象期間と、任意継続を申し込む期限は？',
    cases: ['nhispan-summer', 'voluntary-two'],
    expected: ['nhispan', 'voluntary'],
    facts: {},
  },
  {
    id: 'loss-signup',
    title: '国保に加入する届出と軽減資格',
    question: '離職後の国保の軽減は対象？国保の加入手続きは何日以内？',
    cases: ['nhiloss-code33', 'nhi-lost'],
    expected: ['nhiloss', 'nhi'],
    facts: {},
  },
  {
    id: 'loss-rest',
    title: '退職前の法定休憩と退職後の軽減',
    question: '国保の離職軽減が使えるか知りたい。法定の休憩時間も教えて。実働8時間1分で休憩45分。',
    cases: ['nhiloss-code32', 'break-overtime'],
    expected: ['nhiloss', 'break'],
    facts: {},
  },
  {
    id: 'loss-licence',
    title: '軽減の月数と外免切替の点数',
    question: '離職後の国保軽減がいつまでかと、外免切替の知識確認で45問正解、実技70点なら合格点？',
    cases: ['nhispan-feb', 'swapmarks-both'],
    expected: ['nhispan', 'swapmarks'],
    facts: {},
  },
  {
    id: 'loss-set',
    title: '3項目の案内から続けて確認',
    question: '国保料について、退職による軽減対象か、対象期間、読み替え後の給与所得をまとめて確認したい。',
    cases: ['nhiloss-code11', 'nhispan-march', 'nhiincome-salary'],
    expected: ['nhiloss', 'nhispan', 'nhiincome'],
    facts: {},
  },
]
export const lossExamples: ConsultExample[] = rows.map(({ question, expected, gross, facts }) => ({
  question,
  expected,
  ...(gross !== undefined ? { gross } : {}),
  fields: Object.fromEntries(
    expected
      .filter((k) => Object.hasOwn(blank, k))
      .map((k) => [k, Object.fromEntries(blank[k].map((field) => [field, facts[field] ?? null]))]),
  ),
}))
export const lossJourneys: Journey[] = rows.map(({ id, question, cases }) => ({ id, question, cases }))
export const lossTitles = Object.fromEntries(rows.map(({ id, title }) => [id, title]))
