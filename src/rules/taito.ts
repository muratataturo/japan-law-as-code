import {
  choice,
  conditionalRule,
  integer,
  invalid,
  result,
  review,
  type Facts,
  type StepFn,
} from '../engine.ts'
import { yen } from './tax.ts'
import { billingSources } from './billing.ts'

export const taitoSources = {
  feeExample: {
    title: '台東区　令和8年度の保険料の計算方法と3人世帯の具体例',
    url: 'https://www.city.taito.lg.jp/kurashi/zeikin/kokuminkenkohoken/hokenryou/20130605104825870.html',
  },
  feeCut: {
    title: '台東区　令和8年度の低所得世帯と未就学児の均等割軽減',
    url: 'https://www.city.taito.lg.jp/kurashi/zeikin/kokuminkenkohoken/hokenryou/20130605110058881.html',
  },
  feeTrial: {
    title: '台東区　令和8年度の国民健康保険料の試算と注意事項',
    url: 'https://www.city.taito.lg.jp/kurashi/zeikin/kokuminkenkohoken/hokenryou/hokenryoushisan.html',
  },
  feeRules: {
    title: '東京都台東区国民健康保険条例　第14条の4～第19条の6',
    url: 'https://www1.g-reiki.net/taito/reiki_honbun/g107RG00000561.html',
  },
  feeSalary: {
    title: '国税庁　令和7年分の確定申告の手引き・給与所得の計算（11ページ）',
    url: 'https://www.nta.go.jp/taxes/shiraberu/shinkoku/tebiki/2025/pdf/001.pdf#page=11',
  },
}
const { feeExample, feeCut, feeTrial, feeRules, feeSalary } = taitoSources
const area = '医療・介護'
const local = 'nationalHealth.81.1',
  holder = 'nationalHealth.76.1',
  year = 'nationalHealth.76_2.1'
const order = 'nationalHealthOrder.29_7.',
  totalRef = order + '1',
  cutRef = order + '6'
const ordinary = 'nationalHealth.76_3.1'
const maxIncome = 330_000_000

// The 2025 salary table is different from the 2026 table used for income tax in Ask.
export function earnings2025(gross: number) {
  if (gross < 651_000) return 0
  if (gross < 1_900_000) return gross - 650_000
  if (gross < 3_600_000) return Math.floor(gross / 4000) * 2800 - 80_000
  if (gross < 6_600_000) return Math.floor(gross / 4000) * 3200 - 440_000
  if (gross < 8_500_000) return Math.floor((gross * 9) / 10) - 1_100_000
  return gross - 1_950_000
}

export function feeAllowance(income: number) {
  if (income <= 24_000_000) return 430_000
  if (income <= 24_500_000) return 290_000
  if (income <= 25_000_000) return 150_000
  return 0
}
const bandHelp =
  '年度中ずっと同じ区分の場合です。40歳・65歳に達する月は誕生日の前日の属する月です。区分が変わる場合や不明なときは最後を選んでください。'
const band = (who: string) =>
  choice(
    who + 'の年齢区分',
    {
      younger: '40歳未満の大人',
      care: '40～64歳',
      older: '65～74歳',
      changes: '区分が変わる・不明',
    },
    bandHelp,
  )
const money = (label: string, help: string) => integer(label, '円', 0, maxIncome, help)
const payField = (who: string) =>
  money(
    who + 'の2025年の給与収入',
    '源泉徴収票の支払金額の合計。賞与を含めます。所得控除後、手取り、2026年の見込みとは異なります。給与がなければ0円。',
  )
const netField = (who: string) =>
  money(
    who + 'の2025年の所得',
    '2025年中の給与所得、事業所得などの合計。給与所得控除や必要経費の反映後、基礎控除前です。軽減判定でも同じ所得を使う場合です。',
  )
const salaryProfile = '所得金額調整控除や特定支出控除がある場合、適用後の所得を入力してください。'
const conditions =
  '2026年4月から2027年3月まで台東区の国保に世帯全員が加入し、世帯主・加入者・年齢区分が変わらず、必要な所得申告が済んでいる場合です。'
const limits =
  '年金、譲渡所得、専従者、繰越控除、非自発的失業、産前産後、独自の減免、後期高齢者医療に移った人がいる世帯などは個別確認です。'
const feeFields = {
  feePeriod: choice(
    '自治体と年度・加入期間',
    {
      whole: '台東区の2026年度に通年加入',
      partial: '年度途中の加入・変更あり',
      outside: '別の市区町村・年度・不明',
    },
    conditions,
  ),
  feeUnit: choice(
    '世帯の構成',
    {
      solo: '大人1人のみ',
      two: '大人2人のみ',
      oneKids: '大人1人と子ども',
      twoKids: '大人2人と子ども',
      other: 'それ以外・国保に入らない人あり',
    },
    '子どもは18歳に達した日以後の最初の3月31日までの人です。子どもに前年所得がある場合や給与収入が55万円を超える場合は「それ以外」を選んでください。',
  ),
  feeBasis: choice(
    '2025年の収入と軽減の条件',
    {
      salary: '給与収入のみ・調整控除なし',
      net: '控除や経費を引いた所得を入力',
      special: '特例あり・未申告・分からない',
    },
    salaryProfile + limits,
  ),
  feeHeadBand: band('世帯主'),
  feeHeadPay: payField('世帯主'),
  feeHeadNet: netField('世帯主'),
  feeMateBand: band('もう1人の大人'),
  feeMatePay: payField('もう1人の大人'),
  feeMateNet: netField('もう1人の大人'),
  feeEarners: choice(
    '給与収入が55万円を超えた人数',
    { few: '0人または1人', both: '2人とも55万円超', unsure: '確認できない' },
    '2025年中の給与収入で確認します。事業の売上は含めません。2人とも該当するときは軽減の基準額が10万円増えます。',
  ),
  feeKids: integer('子どもの合計人数', '人', 1, 12, '未就学児も含めます。'),
  feeSmall: integer(
    'うち未就学児の人数',
    '人',
    0,
    12,
    '6歳に達した日以後の最初の3月31日まで。いなければ0人です。',
  ),
}
type Unit = keyof typeof feeFields.feeUnit.choices
const twoAdults = (u?: Unit) => u === 'two' || u === 'twoKids'
const withKids = (u?: Unit) => u === 'oneKids' || u === 'twoKids'

// Amounts after the reductions in arts. 19-2, 19-4 and 19-6 of the local ordinance.
// The child support amount for an adult combines two fixed charges. Discount them separately.
export const feeRates = [
  {
    id: 'medical',
    label: '医療分',
    rate: 751,
    flat: 47600,
    cap: 670000,
    relief: [0, 9520, 23800, 33320],
    ref: order + '2',
  },
  {
    id: 'senior',
    label: '後期高齢者支援金分',
    rate: 280,
    flat: 17600,
    cap: 260000,
    relief: [0, 3520, 8800, 12320],
    ref: order + '3',
  },
  {
    id: 'care',
    label: '介護納付金分',
    rate: 243,
    flat: 17800,
    cap: 170000,
    relief: [0, 3560, 8900, 12460],
    ref: order + '4',
  },
  {
    id: 'child',
    label: '子ども・子育て支援金分',
    rate: 27,
    flat: 1800 + 73,
    cap: 30000,
    relief: [0, 360 + 15, 900 + 37, 1260 + 52],
    ref: order + '5',
  },
] as const

export function instalments(amounts: readonly number[]) {
  const annual = amounts.reduce((sum, x) => sum + x, 0)
  const later = amounts.reduce((sum, x) => sum + Math.floor(x / 100) * 10, 0)
  return { annual, first: annual - 9 * later, later }
}
function schedule(amounts: readonly number[], step: StepFn) {
  const v = instalments(amounts)
  step(
    '通常の10期で納める場合',
    '台東区条例18条の2。4区分ごとに年額を10で割り、各期の10円未満を初回にまとめます。' +
      '初回' +
      yen(v.first) +
      '、残り9回は各' +
      yen(v.later) +
      '。年額を12で割った月平均とは異なります。',
    local,
    ordinary,
  )
  return v
}

const fee = conditionalRule({
  id: 'taitofee',
  area,
  name: '台東区の国保料の年額と内訳',
  primary: totalRef,
  question: '台東区の国民健康保険料は年間いくら？',
  scope: conditions + '大人1～2人と、前年所得0円・給与収入55万円以下の子どもが対象です。' + limits,
  reading: [feeExample, billingSources.taitoBasis, feeCut, feeRules, feeSalary, feeTrial],
  fields: feeFields,
  inactive(f) {
    type Key = keyof typeof feeFields
    const keys = Object.keys(feeFields) as Key[]
    const after = (k: Key) => keys.slice(keys.indexOf(k) + 1)
    if (f.feePeriod && f.feePeriod !== 'whole') return after('feePeriod')
    if (f.feeUnit === 'other') return after('feeUnit')
    if (f.feeBasis === 'special') return after('feeBasis')
    if (f.feeHeadBand === 'changes') return after('feeHeadBand')
    const off: Key[] = []
    if (f.feeBasis === 'net') off.push('feeHeadPay', 'feeMatePay')
    if (f.feeBasis === 'salary') off.push('feeHeadNet', 'feeMateNet', 'feeEarners')
    if (f.feeUnit && !twoAdults(f.feeUnit)) off.push('feeMateBand', 'feeMatePay', 'feeMateNet', 'feeEarners')
    if (f.feeUnit && !withKids(f.feeUnit)) off.push('feeKids', 'feeSmall')
    if (twoAdults(f.feeUnit) && f.feeMateBand === 'changes') off.push(...after('feeMateBand'))
    if (f.feeBasis === 'net' && twoAdults(f.feeUnit) && f.feeEarners === 'unsure')
      off.push(...after('feeEarners'))
    return [...new Set(off)]
  },
  inputRefs: () => [totalRef, local, year],
  run(f, step) {
    step(
      '地域・年度と世帯の確認',
      '台東区の令和8年度（2026年4月～2027年3月）。2025年中の所得で計算します。加入月の変更・特別な減免は別途確認します。',
      totalRef,
      year,
      holder,
      local,
    )
    if (f.feePeriod !== 'whole')
      return review(
        f.feePeriod === 'partial'
          ? '加入期間や年齢区分の変動に応じて月割りが必要です。加入・切替の年月日を確認し、区に再計算を依頼してください。'
          : '令和8年度の台東区の料率です。通知書の発行元と年度を確認してください。',
      )
    if (f.feeUnit === 'other')
      return review(
        '世帯主が国保に入っていなくても、その所得を軽減判定に使う場合があります。加入者以外の世帯主や後期高齢者医療へ移った人を含め、台東区に確認してください。',
      )
    if (f.feeBasis === 'special') {
      step(
        '特別な減額と申告',
        '非自発的失業など、対象者によって所得の扱いや均等割の減額が変わります。',
        cutRef,
        'nationalHealthOrder.29_7_2.1',
        'nationalHealthOrder.29_7_2.2',
      )
      return review('年金や譲渡、離職に伴う軽減、産前産後の特例、未申告などは区の窓口で確認してください。')
    }
    const pair = twoAdults(f.feeUnit),
      family = withKids(f.feeUnit)
    if (f.feeHeadBand === 'changes' || (pair && f.feeMateBand === 'changes'))
      return review('介護分の対象月や後期高齢者医療への移行を生年月日と合わせて確認してください。')
    const kids = family ? f.feeKids! : 0,
      small = family ? f.feeSmall! : 0
    if (small > kids) return invalid('未就学児は子どもの合計人数に含めます。', 'feeKids', 'feeSmall')
    const salary = f.feeBasis === 'salary'
    if (!salary && pair && f.feeEarners === 'unsure')
      return review(
        '給与収入が55万円超の人数を確認してください。所得の合計額だけでは均等割の軽減を判断できないことがあります。',
      )
    const head = salary ? f.feeHeadPay! : f.feeHeadNet!
    const mate = pair ? (salary ? f.feeMatePay! : f.feeMateNet!) : 0
    if (family && salary && Math.max(head, mate) > 8_500_000) {
      step(
        '給与収入が850万円を超える人と子ども',
        '23歳未満の扶養親族がいる場合は、所得金額調整控除の適用を確認します。',
        'income.28.2',
        'localTax.313.1',
      )
      return review(
        '源泉徴収票や住民税の通知などで調整後の所得を確認し、「控除や経費を引いた所得を入力」で試算してください。',
      )
    }
    const one = salary ? earnings2025(head) : head
    const two = salary ? earnings2025(mate) : mate
    const first = Math.max(0, one - feeAllowance(one))
    const second = Math.max(0, two - feeAllowance(two))
    const headCare = f.feeHeadBand === 'care',
      mateCare = pair && f.feeMateBand === 'care'
    const careCount = Number(headCare) + Number(mateCare)
    const careBase = (headCare ? first : 0) + (mateCare ? second : 0)
    const adults = pair ? 2 : 1,
      pop = adults + kids
    const base = first + second
    function person(label: string, input: number, income: number, deducted: number) {
      step(
        label + 'の2025年の所得',
        (salary ? '給与収入' + yen(input) + ' → 給与所得' + yen(income) : '申告した所得' + yen(income)) +
          '。基礎控除' +
          yen(feeAllowance(income)) +
          'を差し引き、0円未満は0円。賦課のもとは' +
          yen(deducted) +
          'です。',
        'localTax.314_2.2',
        order + '2',
        ...(salary ? ['income.28.1', 'income.28.2'] : ['localTax.313.1']),
      )
    }
    person('世帯主', head, one, first)
    if (pair) person('もう1人の大人', mate, two, second)
    const extra = pair && (salary ? head > 550000 && mate > 550000 : f.feeEarners === 'both') ? 100000 : 0
    const baseline = 430000 + extra,
      half = baseline + 310000 * pop,
      light = baseline + 570000 * pop
    const combined = one + two
    const index = combined <= baseline ? 3 : combined <= half ? 2 : combined <= light ? 1 : 0
    const level = [0, 2, 5, 7][index]
    step(
      '均等割の軽減を判定',
      '基礎控除前の世帯所得' +
        yen(combined) +
        '。加入' +
        pop +
        '人、給与収入が55万円超の人は' +
        (extra ? '2人' : '1人以下') +
        '。' +
        '7割は' +
        yen(baseline) +
        '以下、5割は' +
        yen(half) +
        '以下、2割は' +
        yen(light) +
        '以下。' +
        (level ? level + '割軽減です。' : '所得による軽減はありません。') +
        (small
          ? '未就学児' + small + '人は医療分・後期高齢者支援金分で軽減後の均等割をさらに半額にします。'
          : ''),
      cutRef,
      'localTax.314_2.2',
      local,
    )
    const sums: Facts = {}
    const fees = feeRates.map(({ id, label, rate, flat, cap, relief, ref }) => {
      const count = id === 'care' ? careCount : id === 'child' ? adults : pop
      const amount = id === 'care' ? careBase : base
      const per = flat - relief[index]
      const equal = per * count - (id === 'medical' || id === 'senior' ? (per / 2) * small : 0)
      const variable = Math.floor((amount * rate) / 10000)
      const value = Math.min(cap, variable + equal)
      sums[id] = value
      sums[id + 'Share'] = variable
      sums[id + 'Flat'] = equal
      step(
        label,
        '所得割 ' +
          yen(amount) +
          ' × ' +
          (rate / 100).toFixed(2) +
          '% → ' +
          yen(variable) +
          '。均等割 ' +
          count +
          '人分で' +
          yen(equal) +
          '。' +
          (variable + equal > cap ? '上限' + yen(cap) + 'を適用。' : '上限' + yen(cap) + '以内。') +
          '年額は' +
          yen(value) +
          '。' +
          (id === 'child' ? '子どもの均等割は全額軽減され、大人は子の有無にかかわらず対象です。' : '') +
          (id === 'care' ? '国保では40～64歳の人が対象。65歳以降の介護保険料は別です。' : ''),
        ref,
        cutRef,
        local,
      )
      return value
    })
    const parts = schedule(fees, step)
    return result(
      'calculated',
      '年額の目安は' + yen(parts.annual),
      '台東区の2026年度分、世帯' +
        pop +
        '人の試算です。区の公表例に合わせ各区分の所得割を世帯で計算し1円未満を切り捨てました。正確な額と納付回数は通知書で確認してください。',
      {
        pop,
        kids,
        small,
        careCount,
        headIncome: one,
        headBase: first,
        ...(pair ? { mateIncome: two, mateBase: second } : {}),
        base,
        careBase,
        combined,
        extra,
        level,
        ...sums,
        ...parts,
      },
    )
  },
})

const instalmentInputs = {
  payScope: choice(
    '納付方法と回数',
    {
      ten: '台東区の2026年度・普通徴収10期',
      change: '変更通知・納期が異なる',
      other: '他の自治体・年金天引き・不明',
    },
    '納付書や口座振替で6月から翌3月までの10回、金額の変更がない前提です。',
  ),
  payMedical: integer(
    '医療分の年額',
    '円',
    0,
    670000,
    '上限適用後の年額。1回分や所得割だけの額とは異なります。',
  ),
  paySenior: integer('後期高齢者支援金分の年額', '円', 0, 260000, '後期高齢者医療の保険料とは異なります。'),
  payCare: integer(
    '介護納付金分の年額',
    '円',
    0,
    170000,
    '対象者がいない場合は0円です。別に払う65歳以上の介護保険料は含めません。',
  ),
  payChild: integer(
    '子ども・子育て支援金分の年額',
    '円',
    0,
    30000,
    '子どものいない世帯にもかかります。通知書の年額を確認してください。',
  ),
}
const pay = conditionalRule({
  id: 'taitopay',
  area,
  name: '台東区の国保料を10期で納付',
  primary: ordinary,
  question: '台東区の国保料の年額を10回に分けると1期分はいくら？',
  scope:
    '台東区の令和8年度の国保料を普通徴収の10期で納める場合の試算。軽減や上限を適用した4区分それぞれの年額が必要です。納期限日、休日、口座振替日は扱いません。',
  reading: [feeRules, feeTrial, billingSources.taitoCharge, feeExample],
  fields: instalmentInputs,
  inactive({ payScope: s }) {
    return s && s !== 'ten' ? ['payMedical', 'paySenior', 'payCare', 'payChild'] : []
  },
  inputRefs: () => [ordinary, totalRef, local],
  run({ payScope: s, payMedical: a, paySenior: b, payCare: c, payChild: d }, step) {
    step(
      '納付方法と回数',
      '通常の普通徴収では6月から翌3月までの10期です。変更や特例があれば通知書を確認します。',
      ordinary,
      local,
    )
    if (s !== 'ten')
      return review(
        '年金天引き、途中の加入・変更、他の自治体などは対象外です。納付書や納入通知書の納期別金額を確認してください。',
      )
    const amounts = [a!, b!, c!, d!]
    const regular = amounts.map((x) => Math.floor(x / 100) * 10)
    step(
      '区分別の2回目以降の額',
      feeRates.map(({ label }, i) => label + ' ' + yen(amounts[i]) + ' → ' + yen(regular[i])).join('、') +
        '。',
      totalRef,
      local,
    )
    const v = schedule(amounts, step)
    if (v.annual === 0)
      return review('4区分すべてが0円です。減免や変更の通知、納付の有無を確認してください。')
    return result(
      'calculated',
      '初回' + yen(v.first) + '、以後は各' + yen(v.later),
      '年額' +
        yen(v.annual) +
        'を通常の10回で納める試算です。初回に端数が集まります。実際の支払いには最新の通知を使ってください。',
      v,
    )
  },
})
export const taitoRules = [fee, pay]
