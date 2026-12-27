import type { ConsultExample } from './compound.ts'
import type { Journey } from './compound-journeys.ts'
import type { Scalar } from '../src/engine.ts'

// The inputs here are hand-labelled. An unspecified premium field must
// remain empty until the user answers. Never derive labels from the parser.
const emptyFee = {
  feePeriod: null,
  feeUnit: null,
  feeBasis: null,
  feeHeadBand: null,
  feeHeadPay: null,
  feeHeadNet: null,
  feeMateBand: null,
  feeMatePay: null,
  feeMateNet: null,
  feeEarners: null,
  feeKids: null,
  feeSmall: null,
}
const emptyNotice = { payScope: null, payMedical: null, paySenior: null, payCare: null, payChild: null }
type Item = Omit<ConsultExample, 'fields'> &
  Pick<Journey, 'id' | 'cases'> & { title: string; facts: Record<string, Scalar> }
const rows: Item[] = [
  {
    id: 'taito-tax',
    title: '今年の税と前年の収入が必要な国保',
    question: '年収5000万のそれぞれの税金を教えて。台東区の国保料も知りたい。',
    cases: ['salary-50m', 'taitofee-max'],
    expected: ['salary', 'taitofee'],
    gross: 50000000,
    facts: {},
  },
  {
    id: 'taito-burden',
    title: '給与年収だけでは前年の収入は不明',
    question: '年収5000万円なら各種の税金と国民健康保険はいくら？',
    cases: ['salary-50m', 'taitofee-younger'],
    expected: ['salary', 'taitofee'],
    gross: 50000000,
    facts: {},
  },
  {
    id: 'taito-kanji',
    title: '漢数字で質問した給与と保険料',
    question: '年収五千万円の所得税と住民税と国保っていくらかかる？',
    cases: ['salary-50m', 'taitofee-mid'],
    expected: ['salary', 'taitofee'],
    gross: 50000000,
    facts: {},
  },
  {
    id: 'taito-location',
    title: '台東区に住んでいるか未確認',
    question: '年収5000万円で払う税金と国保料はいくら？',
    cases: ['salary-50m', 'taitofee-town'],
    expected: ['salary', 'taitofee'],
    gross: 50000000,
    facts: {},
  },
  {
    id: 'taito-same',
    title: '国保の収入年と同年収の税額',
    question: '台東区の国保料、去年の給与収入5000万で単身45歳、今年の年収は5000万で税金も計算して',
    cases: ['taitofee-max', 'salary-50m'],
    expected: ['taitofee', 'salary'],
    gross: 50000000,
    facts: { feeUnit: 'solo', feeHeadBand: 'care', feeHeadPay: 50000000 },
  },
  {
    id: 'taito-rise',
    title: '前年600万円、今年は5000万円',
    question:
      '台東区の国民健康保険料、2025年の給与収入600万円ならいくら？2026年の給与年収5000万に対する税金も。',
    cases: ['taitofee-six', 'salary-50m'],
    expected: ['taitofee', 'salary'],
    gross: 50000000,
    facts: { feeHeadPay: 6000000 },
  },
  {
    id: 'taito-reverse',
    title: '税額から先に聞いた2年分の年収',
    question:
      '2026年の給与年収５，０００万円の税金は？台東区の国保料も。昨年の給与収入420万円で一人暮らし、32歳です。',
    cases: ['salary-50m', 'taitofee-lower'],
    expected: ['salary', 'taitofee'],
    gross: 50000000,
    facts: { feeHeadPay: 4200000, feeUnit: 'solo', feeHeadBand: 'younger' },
  },
  {
    id: 'taito-past',
    title: '給与が書かれたのは昨年だけ',
    question: '昨年の年収5000万円のそれぞれの税金。国保料も。',
    cases: ['salary-50m-example', 'taitofee-max'],
    expected: ['salary', 'taitofee'],
    gross: null,
    warnings: ['年の指定'],
    facts: { feeHeadPay: 50000000 },
  },
  {
    id: 'taito-previous',
    title: '今年の給与額を再確認',
    question: '2025年の給与収入500万円なら台東区の国保料は？今年の税金も教えて。',
    cases: ['taitofee-mid', 'salary-50m-example'],
    expected: ['taitofee', 'salary'],
    gross: null,
    warnings: ['年の指定'],
    facts: { feeHeadPay: 5000000 },
  },
  {
    id: 'taito-zero',
    title: '前年の給与なしと今年の年収',
    question: '去年の給与収入0円で台東区の国保料はいくら？今年の給与年収5000万の税額の内訳も。',
    cases: ['taitofee-none', 'salary-50m'],
    expected: ['taitofee', 'salary'],
    gross: 50000000,
    facts: { feeHeadPay: 0 },
  },
  {
    id: 'taito-ten',
    title: '通知書で決める各回の額と税金',
    question:
      '台東区の国保料の各期はいくら？医療分の年額424605円、後期高齢者支援金分の年額157867円、介護納付金分の年額78851円、子ども・子育て支援金分の年額13877円。年収5000万のそれぞれの税金を教えて',
    cases: ['taitopay-model', 'salary-50m'],
    expected: ['taitopay', 'salary'],
    gross: 50000000,
    facts: { payMedical: 424605, paySenior: 157867, payCare: 78851, payChild: 13877 },
  },
  {
    id: 'taito-first',
    title: '4区分の上限を入力した初回の額',
    question:
      '年収5000万のそれぞれの税金を教えて。台東区の国保料、初回はいくら？医療分の年額67万円、後期高齢者支援金分の年額26万円、介護分の年額17万円、子育て支援金分の年額3万円。',
    cases: ['salary-50m', 'taitopay-max'],
    expected: ['salary', 'taitopay'],
    gross: 50000000,
    facts: { payMedical: 670000, paySenior: 260000, payCare: 170000, payChild: 30000 },
  },
  {
    id: 'taito-retry',
    title: '所得割と給与を混ぜない',
    question: '年収5000万円の税金と台東区の国保料の上限は？',
    cases: ['salary-50m', 'taitofee-max'],
    expected: ['salary', 'taitofee'],
    gross: 50000000,
    facts: {},
  },
  {
    id: 'taito-model',
    title: '台東区の公表例と運転に使う書類',
    question:
      '国民健康保険料は台東区の例で年額いくら？大人2人と子ども1人、未就学児なし。世帯主42歳、配偶者38歳、世帯主の2025年の給与収入423万円、配偶者の2025年の給与収入250万円。英国の国際免許は日本で使える？',
    cases: ['taitofee-model', 'visitdocs-geneva'],
    expected: ['taitofee', 'visitdocs'],
    facts: {
      feeUnit: 'twoKids',
      feeHeadBand: 'care',
      feeMateBand: 'younger',
      feeKids: 1,
      feeSmall: 0,
      feeHeadPay: 4230000,
      feeMatePay: 2500000,
    },
  },
  {
    id: 'taito-swap',
    title: '配偶者だけが介護分の対象',
    question:
      '英国の国際免許は日本で使える？台東区の国保料の年額は？大人2人と子ども1人、未就学児なし。世帯主38歳、配偶者42歳、世帯主の2025年の給与収入250万円、配偶者の2025年の給与収入423万円。',
    cases: ['visitdocs-geneva', 'taitofee-swap'],
    expected: ['visitdocs', 'taitofee'],
    facts: {
      feeUnit: 'twoKids',
      feeHeadBand: 'younger',
      feeMateBand: 'care',
      feeKids: 1,
      feeSmall: 0,
      feeHeadPay: 2500000,
      feeMatePay: 4230000,
    },
  },
  {
    id: 'taito-trip',
    title: '給与収入からの年額と外国免許',
    question:
      '台東区の2026年度の国保料。単身45歳、2025年の給与収入5000万円ならいくら？英国の国際免許は日本で使える？',
    cases: ['taitofee-max', 'visitdocs-geneva'],
    expected: ['taitofee', 'visitdocs'],
    facts: { feeUnit: 'solo', feeHeadBand: 'care', feeHeadPay: 50000000 },
  },
  {
    id: 'taito-paid',
    title: '収入0円と外免切替の合格基準',
    question:
      '台東区の国保料の計算。昨年の給与収入0円、単身の45歳です。外免切替の知識確認で45問正解、実技70点。基準に届く？',
    cases: ['taitofee-no-pay', 'swapmarks-both'],
    expected: ['taitofee', 'swapmarks'],
    facts: { feeUnit: 'solo', feeHeadBand: 'care', feeHeadPay: 0 },
  },
  {
    id: 'taito-older',
    title: '65歳以上で別に確認する介護保険料',
    question: '英国の国際免許は日本で使える？単身68歳で前年の給与収入500万円、台東区の国保料は年額いくら？',
    cases: ['visitdocs-geneva', 'taitofee-older'],
    expected: ['visitdocs', 'taitofee'],
    facts: { feeUnit: 'solo', feeHeadBand: 'older', feeHeadPay: 5000000 },
  },
  {
    id: 'taito-birthday',
    title: '40歳になる年度と免許の種類',
    question: '単身で年度中に40歳になる。台東区の国保料はいくら？英国の国際免許は日本で使える？',
    cases: ['taitofee-birthday', 'visitdocs-geneva'],
    expected: ['taitofee', 'visitdocs'],
    facts: { feeUnit: 'solo' },
  },
  {
    id: 'taito-small',
    title: '給与のない世帯で未就学児も加入',
    question:
      '台東区の国保料を試算。大人1人と子ども1人、未就学児1人。世帯主は45歳です。実働8時間1分で休憩45分。休憩時間は足りる？',
    cases: ['taitofee-kid-seven', 'break-overtime'],
    expected: ['taitofee', 'break'],
    facts: { feeUnit: 'oneKids', feeHeadBand: 'care', feeKids: 1, feeSmall: 1 },
  },
  {
    id: 'taito-day',
    title: '未就学児と年額、離職時の日額',
    question:
      '台東区の国保料はいくら？大人1人と未就学児1人。離職時29歳、賃金日額17000円なら基本手当日額はいくら？',
    cases: ['taitofee-kid-five', 'jobdaily-mhlw'],
    expected: ['taitofee', 'jobdaily'],
    facts: { feeUnit: 'oneKids', feeSmall: 1 },
  },
  {
    id: 'taito-business',
    title: '前年の事業所得と運転の書類',
    question: '台東区で国保料の計算。前年の事業所得150万円で保険料はいくら？英国の国際免許は日本で使える？',
    cases: ['taitofee-business', 'visitdocs-geneva'],
    expected: ['taitofee', 'visitdocs'],
    facts: { feeHeadNet: 1500000 },
  },
  {
    id: 'taito-net',
    title: '控除後の所得を給与収入と区別',
    question:
      '台東区の国保料を試算。昨年の所得金額4805万円、一人暮らし42歳です。外免切替の知識確認で45問正解、実技70点。基準に届く？',
    cases: ['taitofee-net-high', 'swapmarks-both'],
    expected: ['taitofee', 'swapmarks'],
    facts: { feeUnit: 'solo', feeHeadBand: 'care', feeHeadNet: 48050000 },
  },
  {
    id: 'taito-boundary',
    title: '55万円ちょうどの給与と休憩',
    question:
      '台東区で夫婦のみ。世帯主42歳、配偶者38歳。世帯主の昨年の給与収入118万円、配偶者の昨年の給与収入55万円。国保料の年額は？実働8時間1分で休憩45分。休憩時間は足りる？',
    cases: ['taitofee-earner', 'break-overtime'],
    expected: ['taitofee', 'break'],
    facts: {
      feeUnit: 'two',
      feeHeadBand: 'care',
      feeMateBand: 'younger',
      feeHeadPay: 1180000,
      feeMatePay: 550000,
    },
  },
  {
    id: 'taito-extra',
    title: '55万円を1円超えた場合の人数加算',
    question:
      '台東区で夫婦のみ。世帯主42歳、配偶者38歳。世帯主の昨年の給与収入118万円、配偶者の昨年の給与収入550001円。国保料の年額は？実働8時間1分で休憩45分。休憩時間は足りる？',
    cases: ['taitofee-earners', 'break-overtime'],
    expected: ['taitofee', 'break'],
    facts: {
      feeUnit: 'two',
      feeHeadBand: 'care',
      feeMateBand: 'younger',
      feeHeadPay: 1180000,
      feeMatePay: 550001,
    },
  },
  {
    id: 'taito-two',
    title: '2人の所得を別々に確認',
    question:
      '台東区、大人2人と子ども2人の国保料の計算。未就学児1人、世帯主32歳、配偶者45歳です。英国の国際免許は日本で使える？',
    cases: ['taitofee-declared', 'visitdocs-geneva'],
    expected: ['taitofee', 'visitdocs'],
    facts: { feeUnit: 'twoKids', feeKids: 2, feeSmall: 1, feeHeadBand: 'younger', feeMateBand: 'care' },
  },
  {
    id: 'taito-adjust',
    title: '子どものいる高額給与世帯',
    question:
      '大人1人と子供1人、未就学児1人。世帯主45歳、台東区の国保料を計算したい。英国の国際免許は日本で使える？',
    cases: ['taitofee-adjust', 'visitdocs-geneva'],
    expected: ['taitofee', 'visitdocs'],
    facts: { feeUnit: 'oneKids', feeHeadBand: 'care', feeKids: 1, feeSmall: 1 },
  },
  {
    id: 'taito-change',
    title: '年度途中は年額を保留',
    question:
      '台東区の国保料を試算。加入者が年度途中で変わりました。実働8時間1分で休憩45分。休憩時間は足りる？',
    cases: ['taitofee-move', 'break-overtime'],
    expected: ['taitofee', 'break'],
    facts: {},
  },
  {
    id: 'taito-none',
    title: '世帯主が国保に入らない家庭',
    question: '世帯主は国保外、台東区の国保料はいくら？英国の国際免許は日本で使える？',
    cases: ['taitofee-holder', 'visitdocs-geneva'],
    expected: ['taitofee', 'visitdocs'],
    facts: {},
  },
  {
    id: 'taito-month',
    title: '別の保険の月額は転記しない',
    question: '台東区の国保料は各期いくら？ほかの保険は月額1万円。英国の国際免許は日本で使える？',
    cases: ['taitopay-alone', 'visitdocs-geneva'],
    expected: ['taitopay', 'visitdocs'],
    facts: {},
  },
  {
    id: 'taito-round',
    title: '内訳の端数を初回に集める',
    question:
      '台東区の国保料、普通徴収で初回の額は？医療分の年額47699円、支援金分の年額17699円、介護分の年額17899円、子育て支援金分の年額1899円。離職時29歳、賃金日額17000円なら基本手当日額はいくら？',
    cases: ['taitopay-remainder', 'jobdaily-mhlw'],
    expected: ['taitopay', 'jobdaily'],
    facts: { payMedical: 47699, paySenior: 17699, payCare: 17899, payChild: 1899 },
  },
  {
    id: 'taito-omit',
    title: '子どものいない世帯の支援金',
    question:
      '台東区の国保料、各期の金額を知りたい。医療分の年額14280円、支援金分の年額5280円、介護分の年額0円。実働8時間1分で休憩45分。休憩時間は足りる？',
    cases: ['taitopay-childless', 'break-overtime'],
    expected: ['taitopay', 'break'],
    facts: { payMedical: 14280, paySenior: 5280, payCare: 0 },
  },
  {
    id: 'taito-late',
    title: '納付回数が変わったときの保留',
    question:
      '英国の国際免許は日本で使える？台東区の国保料は各期いくら？年の途中で納付の回数が変わりました。',
    cases: ['visitdocs-geneva', 'taitopay-change'],
    expected: ['visitdocs', 'taitopay'],
    facts: {},
  },
  {
    id: 'taito-three',
    title: '給与と保険料と日本での運転',
    question:
      '台東区の2026年度の国保料。単身45歳、2025年の給与収入5000万円ならいくら？2026年の年収5000万円の税金も。英国の国際免許は日本で使える？',
    cases: ['taitofee-max', 'salary-50m', 'visitdocs-geneva'],
    expected: ['taitofee', 'salary', 'visitdocs'],
    gross: 50000000,
    facts: { feeHeadPay: 50000000, feeUnit: 'solo', feeHeadBand: 'care' },
  },
  {
    id: 'taito-joint',
    title: '納付書と年収と法定の休憩',
    question:
      '台東区の国保料の各期はいくら？医療分の年額424605円、後期高齢者支援金分の年額157867円、介護納付金分の年額78851円、子ども・子育て支援金分の年額13877円。年収5000万のそれぞれの税金を教えて。実働8時間1分で休憩45分。休憩時間は足りる？',
    cases: ['taitopay-model', 'salary-50m', 'break-overtime'],
    expected: ['taitopay', 'salary', 'break'],
    gross: 50000000,
    facts: { payMedical: 424605, paySenior: 157867, payCare: 78851, payChild: 13877 },
  },
  {
    id: 'taito-both',
    title: '給与と国保と外免切替',
    question:
      '年収5000万のそれぞれの税金を教えて。台東区の国保料もいくら？外免切替の知識確認で45問正解、実技70点。基準に届く？',
    cases: ['salary-50m', 'taitofee-max', 'swapmarks-both'],
    expected: ['salary', 'taitofee', 'swapmarks'],
    gross: 50000000,
    facts: {},
  },
]
export const feeExamples: ConsultExample[] = rows.map(
  ({ question, expected, gross, warnings, facts }): ConsultExample => ({
    question,
    expected,
    ...(gross !== undefined ? { gross } : {}),
    ...(warnings ? { warnings } : {}),
    fields: expected.includes('taitofee')
      ? { taitofee: { ...emptyFee, ...facts } }
      : { taitopay: { ...emptyNotice, ...facts } },
  }),
)
export const feeJourneys: Journey[] = rows.map(({ id, question, cases }) => ({ id, question, cases }))
export const feeTitles = Object.fromEntries(rows.map(({ id, title }) => [id, title]))
