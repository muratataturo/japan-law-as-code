import { assess, choice, integer, invalid, result, review, rule, type Facts } from '../../engine.ts'
import { yen } from '../../rules/tax.ts'
import { estimate, ceiling } from './tax.ts'
import { sources } from './sources.ts'

const special =
  '給与以外の所得、扶養、医療費控除や住宅ローン控除、ほかの年分などがある場合は個別確認が必要です。金額を出す場合は別の仮定として「試算例」を選べます。'
const limit = 'この試算は給与収入3億3,000万円までです。高額所得者の特例を含め、個別に確認してください。'
export const scope =
  '2026年分の日本の居住者で、独立して生計を立てる成人の給与だけを扱います。配偶者・扶養親族なし。基礎控除・社会保険料控除と住民税の調整控除以外の控除、所得金額調整控除、非課税の特例は含めません。地域の税は2027年1月1日に東京都台東区に住所がある例です。源泉徴収との精算前の試算です。'

// Ask-only composition. The national base goes through the existing income rule.
// Extra steps cite the separate official guidance ledger, not an unrelated statutory paragraph.
export const salary = rule({
  id: 'salary',
  name: '給与年収と税金の内訳',
  area: '税金',
  primary: 'income.89.1',
  question: '給与収入から所得税・復興特別所得税・住民税・森林環境税を試算すると？',
  scope,
  reading: Object.values(sources),
  fields: {
    profile: choice(
      '収入と控除の前提',
      {
        standard: '給与のみ・扶養やほかの控除なし',
        example: '同じ条件で試算例を見る',
        review: '別の年・事業所得・扶養などがある',
      },
      '2026年に日本に住む成人で、配偶者・扶養親族はなく、給与のほかに所得がない場合です。基礎控除と社会保険料控除を反映します。',
    ),
    gross: integer(
      '給与年収',
      '円',
      0,
      1_000_000_000_000,
      '税金・保険料を引く前の年間の給与・賞与です。源泉徴収票の「支払金額」を確認してください。',
    ),
    insurance: integer(
      '社会保険料控除',
      '円',
      0,
      ceiling,
      'その年に負担した控除対象額です。源泉徴収票などで確認してください。0円を選ぶと社会保険料を引かない試算になります。',
    ),
    locality: choice(
      '住民税の計算',
      {
        taito: '東京都台東区を例に含める',
        defer: '地域の税額は保留する',
      },
      '2026年の所得に対する2027年度分です。1月1日の住所地によって税率や均等割などが異なります。',
    ),
  },
  incompleteReview({ profile, gross }) {
    const reason = profile === 'review' ? special : gross !== undefined && gross > ceiling ? limit : undefined
    if (reason) return { reason, detail: reason, refs: ['income.89.1'] }
  },
  run({ profile, gross, insurance, locality }) {
    if (profile === 'review') return review(special)
    if (gross > ceiling) return review(limit)
    if (insurance > gross)
      return invalid(
        '給与年収を超える保険料控除はこのモデルで扱えません。金額と単位を確認してください。',
        'insurance',
        'gross',
      )
    const t = estimate(gross, insurance, locality)
    const common = {
      earned: t.earned,
      basic: t.basic,
      taxable: t.taxable,
      base: t.base,
      income: t.income,
      surtax: t.surtax,
      national: t.national,
    }
    if (!t.local) return result('calculated', '所得税と復興特別所得税は' + yen(t.national), t.pending, common)
    return result(
      'calculated',
      '4つの税金の合計は' + yen(t.total),
      '2026年分の所得税・復興特別所得税と、東京都台東区の例で計算した2027年度の住民税・森林環境税です。',
      {
        ...common,
        residence: t.local.residence,
        forest: t.local.forest,
        total: t.total,
        remainder: t.remainder,
      },
    )
  },
})

export function salaryBreakdown(raw: unknown) {
  if (assess(salary, raw).status !== 'calculated') return
  const { gross, insurance, locality } = raw as Facts
  if (
    typeof gross === 'number' &&
    typeof insurance === 'number' &&
    (locality === 'taito' || locality === 'defer')
  )
    return estimate(gross, insurance, locality)
}
