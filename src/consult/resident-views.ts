import type { Guidance, Guide } from './guides.ts'
import { sidePay, difference } from '../router/resident-context.ts'

export const taxYears = {
  base: '2025年の給与を例にすると',
  income: '2025年分',
  local: '2026年度',
  payroll: '2026年6月〜2027年5月',
}
export const taxYearCaption =
  taxYears.base +
  '、所得税は' +
  taxYears.income +
  '、住民税は' +
  taxYears.local +
  'です。通常の給与天引きでは、住民税は' +
  taxYears.payroll +
  'に徴収します。'

// The saved record includes all three paths, even if the user expanded just
// one of them. The initial selection is ephemeral and never asserts a fact.
export const sideIncomeChoices = [
  {
    label: '給与',
    hint: 'ほかの勤務先やアルバイト',
    detail:
      '副業も給与なら原則、給与を合わせて主な勤務先から差し引きます。給与以外の欄で「自分で納付」を選んでも、副業先の給与を分けられるとは限りません。',
  },
  {
    label: '給与・公的年金以外',
    hint: '原稿料などの所得',
    detail:
      '給与・公的年金等以外の所得分は、申告時に「自分で納付」を選べる場合があります。確定申告書の住民税に関する欄か、市区町村の住民税申告書を確認してください。',
  },
  {
    label: '区分が不明',
    hint: '契約や支払明細から確認',
    detail:
      '源泉徴収票や契約、報酬の明細で所得の区分を確認します。業務委託などの呼び方だけでは確定できません。市区町村の住民税担当に所得の内訳と申告状況を伝えてください。',
  },
] as const
type View = Guidance & { id: string; when: (s: string) => boolean }
export const residentViews = {
  'side-collection': {
    id: 'resident-direct',
    when: (s) => sidePay.test(s),
    title: '副業分だけ自分で払えるかは、所得の区分で変わります',
    answer: sideIncomeChoices.map((c) => c.detail).join(' '),
    limit:
      '給与からの特別徴収には例外があります。横浜市の取扱いは一例です。申告する年度の扱いや、申告後の変更が間に合うかは1月1日の住所地で確認してください。',
    refs: ['localTax.321_3.1', 'localTax.321_3.2', 'localTax.317_2.1'],
    sources: ['residentMultiplePay', 'residentFiling'],
  },
  'side-filing': {
    id: 'resident-filing',
    when: (s) => /副業|兼業|副収入|本業以外|原稿料|20万|200,?000円|二十万/.test(s),
    title: '副業の20万円の目安は、所得税と住民税で扱いが違います',
    answer:
      '給与収入が年2,000万円以下で、給与は1か所から受け取り、すべて源泉徴収の対象という例では、給与・退職以外の所得の合計が20万円以下なら、原則として所得税の確定申告が不要です。原稿料などは収入から必要経費を引いた所得で比べます。',
    limit:
      '医療費控除などで確定申告をするなら、総合課税の副業所得は20万円以下でも含めます。住民税には同じ申告不要の特例はありません。所得税の申告をしない場合は市区町村に申告の要否を確認してください。確定申告をした場合は原則、住民税も申告済みとして扱われます。給与が複数の人、別の申告義務がある人などには異なる条件があります。',
    refs: ['income.120.1', 'income.121.1', 'income.122.1', 'localTax.317_2.1', 'localTax.317_3.1'],
    sources: ['salaryReturn', 'residentSideIncome', 'residentFiling', 'medicalDeduction'],
  },
  'yearly-slips': {
    id: 'resident-direct',
    when: (s) => /全期|まとめて|一括|いっぺん|全部|すべて|4枚|4期分/.test(s) && !/退職|転職|残額/.test(s),
    title: '一括で納付する前に「全期分」と「各期分」の表示を確認します',
    answer:
      '横浜市の例では、全期分の納付書1枚で第1期から第4期までまとめて納付できます。各期分を使う場合は、それぞれの納期限に従います。両方を使うと支払いが重複するおそれがあります。',
    limit:
      '全期分の納付書がない場合や、すでに一部を納付した場合は、重ねて支払う前に通知書の発行元へ残額と納付方法を確認してください。納期限や利用できる窓口は自治体・通知書により異なります。',
    refs: ['localTax.319.1', 'localTax.320.1'],
    sources: ['residentWhole', 'residentDirect'],
  },
  'tax-payers': {
    id: 'resident-liability',
    when: (s) => /アルバイト|バイト代|パート|個人単位|世帯単位|扶養|配偶者|家族単位|世帯ごと/.test(s),
    title: '個人住民税は、扶養に入っていても本人ごとに確認します',
    answer:
      '1月1日に住所がある市区町村で、前年の所得などに応じて本人に課税されます。パートやアルバイトの収入も給与に含まれます。家族が配偶者控除などを受ける条件と、本人の住民税の非課税条件は別です。',
    limit:
      '通知書が個人住民税か、対象年度と所得の内訳はどうなっているかをまず確認してください。住民税の非課税判定は所得や家族の人数、障害などの事情、地域で変わります。社会保険の扶養や世帯全体の給付要件は別の制度です。',
    refs: ['localTax.294.1', 'localTax.295.1', 'localTax.313.1', 'localTax.318.1'],
    sources: ['residentWho', 'residentJobless', 'residentParts'],
  },
  'tax-compare': {
    id: 'resident-parts',
    when: (s) => /所得税/.test(s) && difference.test(s),
    title: '所得税は国税、個人住民税は市区町村分と都道府県分です',
    answer:
      taxYearCaption +
      '国の所得税はその年の課税所得を段階に分けて累進税率を適用します。個人住民税は通常、前年の所得に応じた所得割と定額の均等割です。控除や税率が異なるため、所得税額をそのまま住民税には使えません。',
    limit:
      '所得税の速算では給与収入から各種控除を引いた課税所得が必要です。住民税の税率や上乗せは自治体で確認してください。森林環境税は住民税と合わせて徴収する国税です。分離課税の所得はこの例から外れます。',
    refs: [
      'income.89.1',
      'localTax.24.1',
      'localTax.294.1',
      'localTax.313.1',
      'localTax.314_3.1',
      'localTax.321_3.1',
      'localTax.321_5.1',
    ],
    sources: ['residentParts', 'residentRatio', 'forestTax', 'residentSalary'],
  },
  'resident-groups': {
    id: 'resident-parts',
    when: (s) =>
      !/(?:均等|所得)割/.test(s) && /(?:[市区町村]民税|[都道府県]民税|[市区町村]県民税|住民税)/.test(s),
    title: '個人住民税には市区町村分と都道府県分があります',
    answer:
      '市民税と県民税は課税する自治体が異なります。個人分は市がまとめて課税・徴収し、県民税分は県の税収になります。いずれも均等割と所得割があり、合わせて個人住民税と呼びます。',
    limit:
      '非課税の条件や税額は所得・家族の状況や地域で変わります。住民税と一緒に徴収する森林環境税は国税です。',
    refs: ['localTax.24.1', 'localTax.41.1', 'localTax.294.1'],
    sources: ['residentParts', 'residentWho', 'forestTax'],
  },
  'two-notices': {
    id: 'resident-enquiry',
    when: (s) =>
      /(?:給与|給料|会社|勤務先)/.test(s) &&
      /(?:天引き|特別徴収|から引かれ|差し引|差引)/.test(s) &&
      /通知|納付書/.test(s),
    title: '給与天引きと自宅の納付書の対象を見比べます',
    answer:
      '勤務先の特別徴収税額通知書と、自宅に届いた通知書の税目・年度・発行元を照合します。給与以外の所得に係る普通徴収や、就職・退職の前後などで、同じ年度でも徴収方法が分かれることがあります。',
    limit:
      '二重請求かどうかは、通知の枚数からは決まりません。納期限を確認し、変更通知の日付・徴収済額・残額を発行元の市区町村へ問い合わせてください。',
    refs: ['localTax.319.1', 'localTax.321_3.1', 'localTax.321_3.2', 'localTax.321_4.1'],
    sources: ['localTaxCity', 'residentExit', 'residentEnquiry'],
  },
  'resident-medical-overview': {
    id: 'resident-medical',
    when: (s) => !/住民税|市県民税|[市区町村都道府県]民税/.test(s),
    title: '医療費控除は所得から差し引く制度です',
    answer:
      '本人や生計を一にする家族の対象医療費について、その年に支払った額から保険金などの補てん分を引きます。そこから10万円と総所得金額等の5%の少ない方を差し引いた正の額が控除額です。通常の医療費控除の上限は200万円です。',
    limit:
      '支払額がそのまま戻る制度ではありません。所得税の還付額は源泉徴収税額等によって異なります。確定申告をすると原則として住民税にも反映されます。補てん金は対象となった医療費ごとに対応させてください。',
    refs: ['income.73.1', 'localTax.314_2.1', 'localTax.317_3.1'],
    sources: ['medicalDeduction', 'residentMedical'],
  },
} satisfies Record<string, View>
export type ResidentView = keyof typeof residentViews
export function validResidentView(id: string, view: unknown): view is ResidentView {
  return (
    typeof view === 'string' &&
    Object.hasOwn(residentViews, view) &&
    residentViews[view as ResidentView].id === id
  )
}
export function useResidentView(guide: Guide, view: ResidentView): Guide {
  if (!validResidentView(guide.id, view)) throw Error('この案内には指定された説明がありません。')
  const { title, answer, limit, sources, refs } = residentViews[view]
  return { ...guide, title, answer, limit, sources, refs, view }
}
export function residentDetail(guide: Guide, lines: string[]) {
  for (const k of Object.keys(residentViews) as ResidentView[]) {
    if (guide.id === residentViews[k].id && lines.some((s) => residentViews[k].when(s)))
      return useResidentView(guide, k)
  }
  return guide
}
