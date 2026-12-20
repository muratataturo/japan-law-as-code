import { integer, choice, result, review, rule, scope } from '../engine.ts'
import { allocate, familyFields, inheritance, inheritanceReading, shareSummary } from './inheritance.ts'
const formatter = new Intl.NumberFormat('ja-JP')
export const yen = (value: number) => formatter.format(value) + '円'
type Bracket = [number, number]
const incomeBands: Bracket[] = [
  [1950000, 5],
  [3300000, 10],
  [6950000, 20],
  [9000000, 23],
  [18000000, 33],
  [40000000, 40],
  [Infinity, 45],
]
const ordinary: Bracket[] = [
  [2000000, 10],
  [3000000, 15],
  [4000000, 20],
  [6000000, 30],
  [10000000, 40],
  [15000000, 45],
  [30000000, 50],
  [Infinity, 55],
]
const special: Bracket[] = [
  [2000000, 10],
  [4000000, 15],
  [6000000, 20],
  [10000000, 30],
  [15000000, 40],
  [30000000, 45],
  [45000000, 50],
  [Infinity, 55],
]
const estateBands: Bracket[] = [
  [10000000, 10],
  [30000000, 15],
  [50000000, 20],
  [100000000, 30],
  [200000000, 40],
  [300000000, 45],
  [600000000, 50],
  [Infinity, 55],
]

// Sum the statutory marginal slices instead of using deductions from the NTA quick reference tables.
// All bases are aligned to 1,000 yen. A slice's numerator is <= 2e12 * 55, safely below 2^53.
export function progressive(
  base: number,
  table: Bracket[],
  report?: (slice: number, rate: number, tax: number) => void,
) {
  let total = 0,
    previous = 0
  for (const [end, rate] of table) {
    if (base <= previous) break
    const slice = Math.min(base, end) - previous
    const tax = (slice * rate) / 100
    report?.(slice, rate, tax)
    total += tax
    previous = end
  }
  return total
}
export const thousand = (n: number) => Math.floor(n / 1000) * 1000
const area = '税金'
export const incomeReading = {
  title: '国税庁 No.2260｜所得税の税率',
  url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2260.htm',
}
export const surtaxReading = {
  title: '国税庁｜復興特別所得税の端数処理（令和8年分手引き p.47）',
  url: 'https://www.nta.go.jp/taxes/shiraberu/shinkoku/tebiki/2026/pdf/060.pdf#page=47',
}
export const income = rule({
  id: 'income',
  area,
  name: '所得税の累進税率',
  primary: 'income.89.1',
  question: '所得控除後の金額から、所得税と復興特別所得税を計算すると？',
  scope:
    '2026年分の居住者の総合課税分で税額控除がない場合の所得税と復興特別所得税です。給与年収や売上を直接入れないでください。源泉徴収額や予定納税額を精算した最終納付額は計算しません。',
  reading: [incomeReading, surtaxReading],
  fields: {
    taxable: integer(
      '所得控除後の総所得金額',
      '円',
      0,
      1_000_000_000_000,
      '千円未満の端数を処理する前の額です。',
    ),
    applicability: scope(
      '課税の前提',
      '居住者・総合課税のみ・特例なし',
      '税額控除・分離課税・山林・退職所得・高額所得の特例等を含む',
    ),
  },
  run({ taxable, applicability }, step) {
    if (applicability === 'review' || taxable > 330000000) {
      step(
        '収録した所得税の計算範囲',
        taxable > 330000000
          ? 'この実装では入力額が3億3千万円を超えると、本税の試算を止めています。特例の適用判定は行いません。'
          : '所得区分や特例について個別確認が選ばれました。',
        'income.89.1',
      )
      return review('所得区分や特定の基準所得金額に対する課税の特例を確認してください。')
    }
    const base = thousand(taxable)
    step('千円未満を切り捨て', yen(taxable) + ' → ' + yen(base), 'tax.118.1', 'income.89.2')
    const tax = progressive(base, incomeBands, (part, rate, due) =>
      step(rate + '%の区分', yen(part) + ' × ' + rate + '% ＝ ' + yen(due), 'income.89.1'),
    )
    step('各区分を合計', '所得税額は' + yen(tax) + 'です。', 'income.89.1')
    // Integer product stays below 2^53 throughout the supported range.
    const surtax = Math.floor((tax * 21) / 1000)
    const national = tax + surtax
    step(
      '基準所得税額',
      '2026年分で税額控除がないため、本税の' + yen(tax) + 'を使います。',
      'recovery.9.1',
      'recovery.10.1',
      'recovery.12.1',
    )
    step('復興特別所得税', yen(tax) + ' × 2.1% → ' + yen(surtax) + '（1円未満切り捨て）', 'recovery.13.1')
    step(
      '国税2項目の合計',
      yen(tax) + ' ＋ ' + yen(surtax) + ' ＝ ' + yen(national) + '（源泉徴収等を差し引く前）',
      'recovery.17.1',
    )
    return result(
      'calculated',
      '所得税の本税は' + yen(tax),
      '復興特別所得税は' +
        yen(surtax) +
        'で、合計は' +
        yen(national) +
        'です。源泉徴収額や予定納税額の精算前です。',
      { base, tax, surtax, national },
    )
  },
})

export const giftReading = {
  title: '国税庁 No.4408｜贈与税の計算と税率',
  url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/zoyo/4408.htm',
}
export const giftWorksheet = {
  title: '国税庁｜暦年課税の税額の計算明細',
  url: 'https://www.nta.go.jp/taxes/tetsuzuki/shinsei/shinkoku/zoyo/yoshiki2024/pdf/003.pdf#page=1',
}
export const gift = rule({
  id: 'gift',
  area,
  name: '贈与税の暦年課税',
  question: '一般贈与と特例贈与がある年の税額は？',
  primary: 'special.70_2_4.1',
  scope:
    '特例適用の要件を確認した暦年課税の計算明細段階です。配偶者控除、相続時精算課税、外国税額控除等は対象外。納付時の100円未満の端数処理前です。',
  reading: [giftReading, giftWorksheet],
  fields: {
    general: integer('一般贈与財産', '円', 0, 1_000_000_000_000),
    preferred: integer(
      '特例贈与財産',
      '円',
      0,
      1_000_000_000_000,
      '贈与年の1月1日に18歳以上で、直系尊属からの贈与などの要件を満たす額。',
    ),
    applicability: scope(
      '適用区分',
      '暦年課税・区分確認済み・他の控除なし',
      '特例の対象が不明、配偶者控除や精算課税等がある',
    ),
  },
  run({ general, preferred, applicability }, step) {
    if (applicability === 'review') {
      step(
        '贈与者の関係と時期',
        '特例の要件や適用する課税方式を確認してください。',
        'special.70_2_5.1',
        'special.70_2_5.2',
        'special.70_2_5.4',
      )
      return review('直系尊属との関係、年初の年齢、添付書類、課税方式を確認してください。')
    }
    const total = general + preferred
    const base = thousand(Math.max(0, total - 1100000))
    step(
      '暦年の基礎控除',
      '合計' + yen(total) + 'から特例の110万円を控除し、千円未満を切り捨て → ' + yen(base),
      'estate.21_5.1',
      'special.70_2_4.1',
      'tax.118.1',
    )
    // Truncate each apportioned amount separately, as on the NTA worksheet.
    const portion = (amount: number, rateTable: Bracket[], name: string, reference: string) => {
      if (!amount) return 0
      const full = progressive(base, rateTable)
      const share = Number((BigInt(full) * BigInt(amount)) / BigInt(total))
      const mixed = general > 0 && preferred > 0
      step(
        name + '税率の計算',
        mixed
          ? yen(full) + ' × ' + yen(amount) + ' ÷ ' + yen(total) + ' → ' + yen(share) + '（1円未満切捨て）'
          : yen(base) + 'に段階税率を適用 → ' + yen(share),
        reference,
        ...(mixed ? ['special.70_2_5.3'] : []),
      )
      return share
    }
    const generalTax = portion(general, ordinary, '一般', 'estate.21_7.1')
    const preferredTax = portion(preferred, special, '特例', 'special.70_2_5.1')
    const tax = generalTax + preferredTax
    return result(
      'calculated',
      '贈与税の算出額は' + yen(tax),
      '一般分' + yen(generalTax) + 'と特例分' + yen(preferredTax) + 'の合計です。',
      { base, generalTax, preferredTax, tax },
    )
  },
})

export const deductionReading = {
  title: '国税庁 No.4102｜相続税がかかる場合',
  url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4102.htm',
}
export const adoptedReading = {
  title: '国税庁 No.4170｜相続人の中に養子がいるとき',
  url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4170.htm',
}
export function allowance(count: number) {
  return 30_000_000 + 6_000_000 * count
}
export const deduction = rule({
  id: 'allowance',
  area: '相続',
  name: '相続税の基礎控除',
  question: '普通養子の人数制限を考慮すると、基礎控除はいくら？',
  primary: 'estate.15.1',
  scope:
    '放棄がなかったものとした相続人を数えます。実子扱いの特別養子等は「普通養子以外」に含めます。民法上の相続分や申告要否は別に判断します。',
  reading: [deductionReading, adoptedReading],
  fields: {
    others: integer(
      '人数制限を受ける普通養子以外の相続人',
      '人',
      0,
      100,
      '配偶者、実子、実子扱いの養子等を含めます。',
    ),
    adopted: integer('人数制限を受ける普通養子', '人', 0, 100),
    natural: choice('実子・実子とみなされる人', { yes: 'いる', no: 'いない' }),
    applicability: scope(
      '人数の前提',
      '放棄を反映せず、実子扱いを整理済み',
      '実子扱いや不当な税負担の減少等を確認する必要がある',
    ),
  },
  run({ others, adopted, natural, applicability }, step) {
    if (applicability === 'review' || (natural === 'yes' && others === 0)) {
      step(
        '控除の人数を確認',
        natural === 'yes' && others === 0
          ? '実子等がいるという回答と人数の入力が一致しません。'
          : '養子の区分や相続人の数え方に確認が必要です。',
        'estate.15.1',
        'estate.15.2',
        'estate.15.3',
      )
      return review('実子やこれと同じ扱いを受ける人の有無と人数を確認してください。')
    }
    const limit = natural === 'yes' ? 1 : 2
    const counted = Math.min(adopted, limit)
    step(
      '普通養子の算入',
      '上限' + limit + '人。普通養子' + adopted + '人のうち' + counted + '人を算入します。',
      'estate.15.2',
      'estate.15.3',
    )
    const count = others + counted
    const amount = allowance(count)
    step('遺産に係る基礎控除', '3,000万円 ＋ 600万円 × ' + count + '人 ＝ ' + yen(amount), 'estate.15.1')
    return result(
      'calculated',
      '基礎控除は' + yen(amount),
      '控除計算に用いる相続人の数は' + count + '人です。',
      { count, amount },
    )
  },
})

export const estateReading = {
  title: '国税庁 No.4155｜相続税の税率・具体例',
  url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4155.htm',
}
export const estate = rule({
  id: 'estate',
  area: '相続',
  name: '相続税の総額',
  question: '課税遺産総額を法定相続分で分けた場合の税の総額は？',
  primary: 'estate.16.1',
  scope:
    '基礎控除を引いた後の課税遺産総額を入力します。各人への実際の配分、2割加算、配偶者軽減等を反映する前の計算です。放棄や養子の人数制限等がある事案は対象外です。',
  reading: [
    estateReading,
    {
      title: '国税庁 No.4152｜相続税の計算・端数処理',
      url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4152.htm',
    },
    inheritanceReading,
  ],
  fields: {
    taxable: integer('課税遺産総額（基礎控除後）', '円', 0, 1_000_000_000_000),
    ...familyFields,
    applicability: scope(
      '相続関係',
      '放棄・養子の制限等なし、相続人確定済み',
      '複雑な代襲・人数制限や相続放棄等がある',
    ),
  },
  run(f, step) {
    if (f.applicability === 'review') {
      step(
        '相続人の範囲と課税の前提',
        '法定相続分による仮計算の前に、課税上の人数と内訳を確認します。',
        'estate.15.2',
        'estate.15.3',
        'estate.16.1',
      )
      return review('税法上の法定相続人と適用する人数制限を確認してください。')
    }
    const portions = allocate(f, step)
    if (!portions.length) return review('相続人がいないケースは扱っていません。')
    step('法定相続分の仮定', shareSummary(portions), 'civil.900.1', 'estate.16.1')
    let tax = 0
    for (const p of portions) {
      const base = Number((BigInt(f.taxable) * BigInt(p.num)) / (BigInt(p.den) * 1000n)) * 1000
      const part = progressive(base, estateBands)
      step(
        p.label + 'の税額',
        '各人の取得金額（千円未満切捨て）' + yen(base) + ' → ' + yen(part) + ' × ' + p.count + '人',
        'estate.16.1',
      )
      tax += part * p.count
    }
    return result(
      'calculated',
      '相続税の総額は' + yen(tax),
      '法定相続分を使った総額で、個人別の納付額ではありません。',
      { tax },
    )
  },
})
export const taxRules = [inheritance, deduction, estate, income, gift]
