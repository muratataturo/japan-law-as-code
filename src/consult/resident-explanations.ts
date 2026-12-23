import type { Guide, Guidance } from './guides.ts'

// The rows are also part of the saved answer. The mobile comparison and
// the human-readable decision log must not make different claims.
export const taxSummary = {
  'resident-groups': [
    ['市区町村分', '市民税・特別区民税・町民税・村民税'],
    ['都道府県分', '都民税・道民税・府民税・県民税'],
  ],
  'resident-income-words': [
    ['給与', '源泉徴収前の給与収入から給与所得控除を引きます。'],
    ['公的年金等', '課税対象の公的年金等の収入から公的年金等控除を引きます。'],
    ['事業', '総収入金額から必要経費を引くのが基本です。'],
  ],
  'resident-post': [
    ['申告書', '該当する年度の様式に記入します。'],
    ['所得・控除', '収入や所得が分かる資料、控除に必要な証明書や計算書の写しなどを同封します。'],
    ['番号確認', '横浜市は郵送時、個人番号の分かる書類のコピーを求めています。'],
  ],
  'resident-common-life': [
    [
      '別居',
      '勤務・修学・療養などで離れていても、生活費や学費などを常に送金している場合や、余暇には一緒に暮らすのが通例の場合などは該当します。',
    ],
    ['同居', '同じ家に住む親族は、明らかに互いに独立した生活をしている場合を除いて該当します。'],
  ],
  'tax-switch': [
    ['普通徴収', '本人が納付書や口座振替などで納めます。'],
    ['特別徴収', '給与の支払者や公的年金の支払者が差し引いて納めます。'],
    ['給与への切替え', '横浜市では勤務先が切替依頼書を提出します。納期限を過ぎた分は切替えできません。'],
  ],
  'tax-employer': [
    ['報告', '給与支払報告書の提出先と対象者を確認します。'],
    [
      '徴収・納入',
      '市区町村からの通知に従って通常6月から翌年5月に給与から引き、原則として徴収した月の翌月10日までに納入します。',
    ],
    [
      '異動',
      '横浜市では、退職時は異動届出書、年度途中に普通徴収から切り替えるときは切替依頼書を提出します。',
    ],
  ],
  'tax-pension-income': [
    ['老齢年金', '公的年金等の収入から公的年金等控除を差し引いた雑所得が課税対象です。'],
    ['遺族・障害年金', '公的な遺族・障害年金は非課税です。'],
  ],
} as const
export type TaxSummaryKey = keyof typeof taxSummary
export function taxSummaryText(key: TaxSummaryKey) {
  return taxSummary[key].map(([label, detail]) => label + '　' + detail).join('\n')
}
export const residentExplanations: Guide[] = [
  {
    id: 'resident-income-words',
    explanation: true,
    title: '収入から何を引くと所得になる？',
    answer:
      '給与なら、収入は税金や社会保険料を引く前の額です。所得の計算方法は種類によって変わります。\n' +
      taxSummaryText('resident-income-words'),
    limit:
      '所得からさらに基礎控除などの所得控除を引いて課税所得を求めます。手取り額や税額とは異なります。所得金額調整控除などの個別の特例は別に確認します。',
    refs: ['income.28.2', 'income.35.2', 'income.36.1', 'income.37.1'],
    sources: ['incomeKinds', 'cityLocalNames', 'incomePension'],
  },
  {
    id: 'resident-common-life',
    explanation: true,
    title: '所得税で「生計を一にする」かは、生活の実態から確認します',
    answer:
      '親族間の扶養控除を考える場合、住民票上の住所が同じかどうかだけでは決まりません。\n' +
      taxSummaryText('resident-common-life'),
    limit:
      '扶養控除に必要な親族の範囲、年齢や所得などは別に確認してください。健康保険の被扶養者認定とは要件が異なります。',
    refs: ['income.84.1'],
    sources: ['incomeLiving'],
  },
  {
    id: 'resident-post',
    explanation: true,
    title: '住民税申告の郵送先と同封物は自治体ごとに確認します',
    answer:
      '横浜市では、その年度の1月1日時点の住所地の区役所に郵送できます。令和8年度の横浜市旭区の提出例です。\n' +
      taxSummaryText('resident-post'),
    limit:
      '提出先の自治体で対象年度の締切、本人確認、原本か写しか、返送の要否を確認してください。確定申告の送付先とは異なります。この画面には個人番号や氏名を入力しないでください。',
    refs: ['localTax.317_2.1', 'localTax.318.1'],
    sources: ['cityResidentReturn', 'cityReturnAttachments'],
  },
]
export const taxExplanationViews = {
  'tax-switch': {
    id: 'resident-direct',
    title: '住民税を給与天引きに変えるときは、切替えできる期を確認します',
    answer: taxSummaryText('tax-switch'),
    limit:
      '勤務先と通知元に、納付済みの期と切替えの開始月を確認してください。手続中に納期限が来る分は放置しないでください。年金からの特別徴収は対象者が自由に選べる制度ではありません。',
    refs: ['localTax.319.1', 'localTax.321_3.1', 'localTax.321_7_2.1'],
    sources: ['cityToPayroll', 'cityEmployeeChanges', 'residentPension', 'cityPayMethods'],
  },
  'tax-employer': {
    id: 'resident-salary',
    title: '給与担当者は、特別徴収の通知と異動の有無を確認します',
    answer: taxSummaryText('tax-employer'),
    limit:
      '納期の特例、異動時期、前の勤務先で徴収済みの分で手続が変わります。様式、期限、提出方法は通知元の自治体に確認してください。',
    refs: [
      'localTax.317_6.1',
      'localTax.321_3.1',
      'localTax.321_4.1',
      'localTax.321_5.1',
      'localTax.321_5.3',
    ],
    sources: ['cityEmployeeChanges', 'cityPayMethods', 'residentSalary'],
  },
  'tax-pension-income': {
    id: 'resident-exempt-income',
    title: '年金だけでも、前年の所得などにより住民税がかかる場合があります',
    answer: taxSummaryText('tax-pension-income'),
    limit:
      '課税対象でも必ず税額が生じるわけではありません。前年の年金の種類と額、他の所得、控除、非課税の要件を確認します。年金から天引きされるかどうかは別の問題です。',
    refs: ['localTax.313.1', 'localTax.318.1', 'income.35.2'],
    sources: ['residentExempt', 'incomePension', 'cityLocalNames'],
  },
} satisfies Record<string, Guidance & { id: string }>
