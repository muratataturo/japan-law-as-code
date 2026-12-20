import { decide } from '../../registry.ts'
import { thousand, yen } from '../../rules/tax.ts'
import type { SourceKey } from './sources.ts'

// 令和8年分。給与所得控除後の給与等の金額。額面を税率表に渡さない。
// 220万円未満の特例表と660万円未満の別表第五は連続な一次式ではない。
export function earnings(gross: number) {
  if (gross < 741_000) return 0
  if (gross < 2_191_000) return gross - 740_000
  if (gross < 2_193_000) return 1_451_000
  if (gross < 2_196_000) return 1_453_000
  if (gross < 2_200_000) return 1_456_000
  const groups = Math.floor(gross / 4000)
  if (gross < 3_600_000) return groups * 2800 - 80_000
  if (gross < 6_600_000) return groups * 3200 - 440_000
  if (gross < 8_500_000) return Math.floor((gross * 9) / 10) - 1_100_000
  return gross - 1_950_000
}

export function basicDeduction(earned: number) {
  if (earned <= 4_890_000) return 1_040_000
  if (earned <= 6_550_000) return 670_000
  if (earned <= 23_500_000) return 620_000
  if (earned <= 24_000_000) return 480_000
  if (earned <= 24_500_000) return 320_000
  if (earned <= 25_000_000) return 160_000
  return 0
}
function localDeduction(earned: number) {
  if (earned <= 24_000_000) return 430_000
  if (earned <= 24_500_000) return 290_000
  if (earned <= 25_000_000) return 150_000
  return 0
}

const hundred = (yen: number) => Math.floor(yen / 100) * 100

// The only personal allowance in this profile is the basic deduction. The 50,000
// adjustment base is statutory, not the difference between the two basic deductions.
function taito(earned: number, insurance: number) {
  const basic = localDeduction(earned)
  const exempt = earned <= 450_000
  const base = thousand(Math.max(0, earned - basic - insurance))
  const adjustment = earned > 25_000_000 || exempt ? 0 : Math.min(50_000, base)
  const wardCredit = (adjustment * 3) / 100
  const metroCredit = (adjustment * 2) / 100
  const wardShare = exempt ? 0 : (base * 6) / 100 - wardCredit
  const metroShare = exempt ? 0 : (base * 4) / 100 - metroCredit
  // Stop near the exemption boundary if the separate 所得割の調整措置 may apply.
  if (!exempt && earned - wardShare - metroShare < 450_000) return
  const wardFixed = exempt ? 0 : 3000
  const metroFixed = exempt ? 0 : 1000
  const ward = hundred(wardShare + wardFixed)
  const metro = hundred(metroShare + metroFixed)
  return {
    basic,
    base,
    exempt,
    wardCredit,
    metroCredit,
    wardShare,
    metroShare,
    wardFixed,
    metroFixed,
    ward,
    metro,
    residence: ward + metro,
    forest: exempt ? 0 : 1000,
  }
}

export const ceiling = 330_000_000
export type TaxStep = { label: string; detail: string; sources: SourceKey[] }
export type Locality = 'taito' | 'defer'

type RegionalAmounts =
  | { local: NonNullable<ReturnType<typeof taito>>; total: number; remainder: number; pending?: never }
  | { local?: never; total?: never; remainder?: never; pending: string }

export function estimate(gross: number, insurance: number, locality: Locality) {
  if (
    !Number.isSafeInteger(gross) ||
    gross < 0 ||
    gross > ceiling ||
    !Number.isSafeInteger(insurance) ||
    insurance < 0 ||
    insurance > gross ||
    !['taito', 'defer'].includes(locality)
  )
    throw new RangeError('試算できる給与・控除額・地域を確認してください。')
  const steps: TaxStep[] = []
  const step = (label: string, detail: string, ...sources: SourceKey[]) =>
    steps.push({ label, detail, sources })
  const earned = earnings(gross)
  const basic = basicDeduction(earned)
  const taxable = Math.max(0, earned - basic - insurance)
  const main = decide('income', { taxable, applicability: 'standard' })
  const { base, tax: income, surtax, national } = main.values
  if (
    main.status !== 'calculated' ||
    typeof income !== 'number' ||
    typeof base !== 'number' ||
    typeof surtax !== 'number' ||
    typeof national !== 'number'
  )
    throw Error('所得税の計算範囲外です。')
  const local = locality === 'taito' ? taito(earned, insurance) : undefined
  const filingThreshold = gross > 20_000_000
  const payDifference = gross - earned
  step(
    '給与収入から給与所得へ',
    yen(gross) +
      ' − ' +
      yen(payDifference) +
      ' ＝ ' +
      yen(earned) +
      '。' +
      (gross < 6_600_000 ? '給与所得の金額表を適用しました。' : '給与所得控除を反映しました。'),
    'pay',
    'table',
    'exception',
  )
  step(
    '所得税の課税所得',
    '給与所得' +
      yen(earned) +
      'から基礎控除' +
      yen(basic) +
      '、社会保険料控除' +
      yen(insurance) +
      'を引き、0円を下限に千円未満を切り捨てます。課税所得は' +
      yen(base) +
      'です。',
    'basic',
    'insurance',
    'income',
  )
  step('所得税の本税', '課税所得を税率ごとに分けて積み上げると' + yen(income) + 'です。', 'income')
  step('復興特別所得税', yen(income) + ' × 2.1% → ' + yen(surtax) + '（1円未満切り捨て）', 'income', 'surtax')
  if (local) {
    if (local.exempt)
      step(
        '住民税・森林環境税',
        'このモデルでは合計所得金額が45万円以下なので、どちらも非課税です。',
        'local',
      )
    else {
      step(
        '住民税の課税標準',
        '給与所得' +
          yen(earned) +
          'から住民税の基礎控除' +
          yen(local.basic) +
          '、社会保険料控除' +
          yen(insurance) +
          'を引き、千円未満を切り捨てて' +
          yen(local.base) +
          'です。',
        'table',
        'credits',
        'local',
      )
      step(
        '調整控除',
        earned > 25_000_000
          ? '合計所得金額が2,500万円を超えるため適用しません。'
          : '基礎控除だけの人的控除差を使い、区民税から' +
              yen(local.wardCredit) +
              '、都民税から' +
              yen(local.metroCredit) +
              'を差し引きます。',
        'credits',
      )
      step(
        '特別区民税',
        yen(local.base) +
          ' × 6% − ' +
          yen(local.wardCredit) +
          ' ＋ 均等割3,000円 → ' +
          yen(local.ward) +
          '（100円未満切り捨て）',
        'local',
        'credits',
      )
      step(
        '都民税',
        yen(local.base) +
          ' × 4% − ' +
          yen(local.metroCredit) +
          ' ＋ 均等割1,000円 → ' +
          yen(local.metro) +
          '（100円未満切り捨て）',
        'local',
        'credits',
      )
      step('森林環境税', '住民税と一緒に徴収される国税です。年額1,000円を1回だけ加えます。', 'local')
    }
  }
  const pending =
    locality === 'defer'
      ? '地域が未指定のため、住民税と森林環境税は保留しました。'
      : '非課税の境界で所得割の調整措置を確認する必要があります。住民税と森林環境税は保留しました。'
  if (!local) step('地域の確認', pending, 'local')
  if (filingThreshold)
    step(
      '確定申告の確認',
      '給与の年間収入が2,000万円を超えています。国税庁が確定申告を必要とする条件の一つです。',
      'filing',
    )
  const common = {
    gross,
    earned,
    basic,
    insurance,
    taxable,
    base,
    income,
    surtax,
    national,
    payDifference,
    filingThreshold,
    steps,
  }
  function includeRegional(amounts: RegionalAmounts) {
    return { ...common, ...amounts }
  }
  if (!local) return includeRegional({ pending })
  const total = national + local.residence + local.forest
  return includeRegional({ local, total, remainder: gross - total - insurance })
}
export type Estimate = ReturnType<typeof estimate>
