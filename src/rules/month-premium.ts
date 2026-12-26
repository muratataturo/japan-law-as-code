import { choice, conditionalRule, integer, invalid, result, type Facts } from '../engine.ts'
import { gate } from './applicability.ts'
import { yen } from './tax.ts'

export const payReading = {
  months: {
    title: '鹿児島労働局 Q8　月給制の割増賃金の計算方法',
    url: 'https://jsite.mhlw.go.jp/kagoshima-roudoukyoku/yokuaru_goshitsumon/kyushokuchu/0308.html',
  },
  levels: {
    title: '神奈川労働局　割増賃金の計算方法',
    url: 'https://jsite.mhlw.go.jp/kanagawa-roudoukyoku/content/contents/001107232.pdf#page=1',
  },
  midnight: {
    title: '川崎北労働基準監督署　時間外労働と深夜労働が重なる例',
    url: 'https://jsite.mhlw.go.jp/kanagawa-roudoukyoku/content/contents/001107232.pdf#page=2',
  },
  fractions: {
    title: '厚生労働省　割増の基礎と端数の取扱い',
    url: 'https://www.check-roudou.mhlw.go.jp/qa/roudousya/chingin/q3.html',
  },
}
const refs = { month: 'workrules.19.1', pay: 'labor.37.1', more: 'premium.body.1', night: 'labor.37.4' }
const known = gate(
  '月給の算入範囲、所定時間、法定時間外や法定休日の区分を先に確認してください。固定残業代、代替休暇や適用除外などは個別に確認します。',
  refs.pay,
  refs.month,
  'labor.37.3',
  'labor.37.5',
  'workrules.21.1',
)
// Display to the nearest hundredth only. Use the integer quotient and
// remainder for the arithmetic and the receipt. Never round the hourly rate.
export function payFigure(n: number, d: number) {
  const r = n % d
  if (!r) return yen(n / d)
  const minor = Math.round((r * 100) / d)
  const formatted = ((n - r) / d + minor / 100).toLocaleString('ja-JP', { maximumFractionDigits: 2 })
  return ((r * 100) % d ? '約' : '') + formatted + '円'
}
const elapsed = (n: number) =>
  n < 60 ? n + '分' : Math.floor(n / 60) + '時間' + (n % 60 ? (n % 60) + '分' : '')
function payValues(n: number, d: number, key: string): Facts {
  if (n % d !== 0) return { [key + 'Ratio']: n + '/' + d }
  return { [key]: n / d }
}
export const monthPremium = conditionalRule({
  id: 'paymonth',
  area: '労働',
  name: '月給制の残業代・休日と深夜の割増賃金',
  question: '月給に加わる賃金と、割増分だけの金額は？',
  primary: refs.pay,
  reading: [payReading.months, payReading.levels, payReading.fractions],
  scope:
    '一般の月給制で、同じ1か月の法定最低率による試算です。所定内深夜だけの場合は通常分を月給に含めます。法定内残業、固定残業代、複数の賃金形態、代替休暇、上乗せや支払済み額は含めません。',
  fields: {
    basis: choice(
      '割増の基礎と所定労働時間',
      {
        month: '算入額を確認済み・毎月の所定時間が同じ',
        year: '算入額を確認済み・月ごとに異なるので年間から計算',
        review: '金額の範囲が不明・固定残業代・個別の制度あり',
      },
      '月給制で一般の法定率が適用される人向けです。一律手当は名称だけで除外しません。',
    ),
    work: choice(
      '計算したい労働時間',
      {
        extra: '法定時間外だけ',
        holiday: '法定休日労働だけ',
        mixed: '法定時間外と法定休日労働の両方',
        night: '月給で通常分を支払う所定内の深夜だけ',
        review: '区分が不明・代替休暇などあり',
      },
      '所定休日が法定休日とは限りません。所定内の深夜分は時間外や休日の計算と分けます。',
    ),
    basePay: integer(
      '割増の基礎に入る月給',
      '円',
      1,
      50_000_000,
      '対象手当を含み、残業代・賞与などを除く月額です。年収や手取りは使いません。',
    ),
    monthMinutes: integer(
      '毎月の所定労働時間',
      '分',
      1,
      44_640,
      '休憩を除く契約上の時間です。160時間なら9,600分です。',
    ),
    yearMinutes: integer(
      '年間の所定労働時間',
      '分',
      1,
      527_040,
      '月ごとの所定時間が違うときの1年分です。1,920時間なら115,200分です。',
    ),
    overtimeMinutes: integer(
      '月の法定時間外労働',
      '分',
      0,
      44_640,
      '法定休日を含めず、月60時間を超えた分も含む総時間。日と週の超過分は二重に数えません。',
    ),
    holidayMinutes: integer(
      '月の法定休日労働',
      '分',
      0,
      44_640,
      '法定休日に働いた時間。1日8時間を超えても時間外には重ねません。',
    ),
    nightMinutes: integer(
      '対象時間のうち深夜の分',
      '分',
      0,
      13_020,
      '通常22時〜翌5時の実労働。対象の時間外・法定休日に含まれる分、または所定内深夜だけ。深夜がなければ0分です。',
    ),
  },
  inactive({ basis, work }) {
    const skip: ('yearMinutes' | 'monthMinutes' | 'overtimeMinutes' | 'holidayMinutes')[] = []
    if (basis === 'month') skip.push('yearMinutes')
    if (basis === 'year') skip.push('monthMinutes')
    if (work === 'holiday' || work === 'night') skip.push('overtimeMinutes')
    if (work === 'extra' || work === 'night') skip.push('holidayMinutes')
    return skip
  },
  incompleteReview({ basis, work }) {
    return known.hold({ applicability: basis === 'review' || work === 'review' ? 'review' : undefined })
  },
  inputRefs() {
    return [refs.pay, refs.month, 'labor.37.5', 'workrules.21.1', refs.night]
  },
  run(f, step) {
    const { work, basis } = f
    if (work === 'review' || basis === 'review') return known.stop(step)
    const variable = basis === 'year',
      inside = work === 'night'
    if ((variable && f.monthMinutes !== undefined) || (!variable && f.yearMinutes !== undefined))
      return invalid(
        '月と年の所定時間が両方あります。選んだ計算方法に合わせて一方だけにしてください。',
        'basis',
        'monthMinutes',
        'yearMinutes',
      )
    const extra = f.overtimeMinutes ?? 0,
      holiday = f.holidayMinutes ?? 0,
      night = f.nightMinutes!
    if ((work === 'holiday' || inside) && extra > 0)
      return invalid(
        '法定時間外の分がある場合は労働時間の区分を選び直してください。',
        'work',
        'overtimeMinutes',
      )
    if ((work === 'extra' || inside) && holiday > 0)
      return invalid('法定休日の分がある場合は労働時間の区分を選び直してください。', 'work', 'holidayMinutes')
    if (extra + holiday > 44_640)
      return invalid(
        '時間外と法定休日を合計すると31日分を超えます。重複を除いてください。',
        'overtimeMinutes',
        'holidayMinutes',
      )
    if (!inside && night > extra + holiday)
      return invalid(
        '深夜分は対象の時間外・法定休日の内数です。所定内の深夜は別に計算してください。',
        'nightMinutes',
        'work',
      )
    if (inside && !variable && night > f.monthMinutes!)
      return invalid('所定内の深夜分が月の所定労働時間を超えています。', 'nightMinutes', 'monthMinutes')
    const minutes = (variable ? f.yearMinutes : f.monthMinutes)!
    const scale = variable ? 12 : 1
    const base = f.basePay!
    const normal = base * scale
    const first = Math.min(3_600, extra)
    const over = extra - first
    const duration = inside ? night : extra + holiday
    const units = first * 25 + over * 50 + holiday * 35 + night * 25
    // 50,000,000 * 12 * 44,640 * 175 < 2^53. Multiplication first
    // preserves even a non-integral average month and a one-minute interval.
    const denominator = minutes * 100
    const premiumNumerator = normal * units
    const grossNumerator = normal * (duration * 100 + units)
    const addNumerator = inside ? premiumNumerator : grossNumerator
    const show = (numerator: number) => payFigure(numerator, denominator)
    step(
      '通常の1時間分',
      yen(base) +
        (variable ? ' × 12 ÷ 年間' : ' ÷ 毎月') +
        minutes.toLocaleString('ja-JP') +
        '分 × 60 ＝ ' +
        payFigure(normal * 60, minutes) +
        '。時間単価の端数は残したまま計算します。',
      refs.month,
      'labor.37.5',
      'workrules.21.1',
    )
    if (work === 'extra' || work === 'mixed')
      step(
        '法定時間外の区分',
        elapsed(extra) +
          'のうち、月60時間までの' +
          elapsed(first) +
          'は25％増、超えた' +
          elapsed(over) +
          'は50％増。割増分は' +
          show(normal * (first * 25 + over * 50)) +
          'です。',
        refs.pay,
        refs.more,
      )
    if (work === 'holiday' || work === 'mixed')
      step(
        '法定休日',
        elapsed(holiday) +
          'に35％を上乗せします。割増分は' +
          show(normal * holiday * 35) +
          '。法定時間外の集計には入れません。',
        refs.pay,
        refs.more,
        'labor.35.1',
        'labor.35.2',
      )
    step(
      '深夜分',
      elapsed(night) + 'に25％を加算します。深夜の割増分は' + show(normal * night * 25) + 'です。',
      refs.night,
      ...(night && extra ? ['workrules.20.1'] : []),
      ...(night && holiday ? ['workrules.20.2'] : []),
    )
    step(
      '月給に加わる金額',
      (inside
        ? '通常分は月給に含め、深夜の割増分だけを加算します。'
        : '対象時間の通常分' +
          show(normal * duration * 100) +
          'に割増分' +
          show(premiumNumerator) +
          'を足します。') +
        '端数処理前の式は ' +
        addNumerator +
        ' ÷ ' +
        denominator +
        ' 円です。',
      refs.pay,
      refs.month,
      refs.night,
    )
    return result(
      'calculated',
      '月給への加算は' + show(addNumerator) + 'です',
      '法定率で試算した割増分は' +
        show(premiumNumerator) +
        'です。' +
        (inside ? '月給内の通常分は再加算しません。' : '通常分を含む加算額と区別してください。') +
        '表示上の概算と支給時の端数処理は別です。未払いの有無や残業の適法性は判定していません。',
      {
        ...payValues(addNumerator, denominator, 'addition'),
        ...payValues(premiumNumerator, denominator, 'premiumPay'),
        ...payValues(grossNumerator, denominator, 'grossPay'),
        ...payValues(normal * 60, minutes, 'hourly'),
        first,
        over,
        duration,
      },
    )
  },
})
