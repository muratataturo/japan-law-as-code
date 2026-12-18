import { choice, date, integer, invalid, result, review, rule, scope, type StepFn } from '../engine.ts'
import { displayDate } from './dates.ts'
import data from '../../data/wages.json' with { type: 'json' }

const area = '労働'
export const wageSources = {
  table: {
    title: '厚生労働省｜令和8年度 地域別最低賃金の全国一覧',
    url: 'https://www.mhlw.go.jp/content/11200000/001753406.pdf#page=1',
  },
  history: { title: '厚生労働省｜過去の地域別最低賃金と発効日', url: data.files.history },
  current: { title: '厚生労働省｜都道府県別の現行額と改定前の額', url: data.files.current },
  calculation: {
    title: '厚生労働省｜最低賃金額以上かどうかを確認する方法',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/chingin/newpage_43899.html',
  },
}
const regions: Record<string, { from: string; rate: number }[]> = data.regions
const regionDetail =
  '対象労働者か、どの地域・業種を適用するか、減額の許可や除外賃金がないかを確認してください。派遣の場合は派遣先の地域を確認します。'
const hardRefs: [string, ...string[]] = [
  'wage.2.1',
  'wage.4.3',
  'wage.6.1',
  'wage.7.1',
  'wage.13.1',
  'wage.16.1',
]
const wage = rule({
  id: 'wage',
  name: '地域別最低賃金',
  area,
  question: '働いた日の時給は、その地域の最低賃金に届く？',
  primary: 'wage.4.1',
  scope:
    displayDate(data.firstDay) +
    '〜' +
    displayDate(data.lastDay) +
    'の地域別公表額と、算入する賃金が時給だけの場合の比較です。対象日当時の全法令の復元、業種別の特定最低賃金・減額・未払総額の判定は含みません。',
  reading: [wageSources.table, wageSources.history, wageSources.current, wageSources.calculation],
  fields: {
    prefecture: choice(
      '適用する都道府県',
      Object.fromEntries(Object.keys(regions).map((n) => [n, n])),
      '勤務先の所在地を確認します。派遣中は派遣先に注意してください。',
    ),
    day: date('働いた日', '給料日ではなく、実際に働いた日です。'),
    hourly: integer(
      '算入対象の時給',
      '円',
      0,
      1000000,
      '時間額だけの契約が対象です。日給・月給や歩合給がある場合は換算ルールで確認できます。',
    ),
    applicability: scope(
      '適用関係',
      '地域別のみ・対象賃金を確認済み',
      '特定最低賃金・減額・派遣先・手当等が未確認',
    ),
  },
  incompleteReview({ applicability }) {
    if (applicability === 'review')
      return { reason: '適用地域・比較対象に未確認の条件があります。', detail: regionDetail, refs: hardRefs }
  },
  run({ prefecture, day, hourly, applicability }, step) {
    if (applicability === 'review') {
      step('適用条件を確認', '複数の最低賃金が適用される場合は最高額との比較が必要です。', ...hardRefs)
      return review(regionDetail)
    }
    step(
      '比較する地域と日付',
      prefecture + 'での勤務日 ' + day + ' に発効済みの公表額を使います。',
      'wage.9.1',
      'wage.13.1',
      'wage.14.1',
      'wage.14.2',
    )
    const row = regions[prefecture].findLast((entry) => entry.from <= day)
    if (day < data.firstDay || day > data.lastDay || !row)
      return review(
        data.firstDay +
          ' から ' +
          data.lastDay +
          ' までの勤務日に対応しています。対象日当時の公示を確認してください。',
      )
    const floor = row.rate
    step(
      '発効日の照合',
      row.from + ' 発効の地域別最低賃金は、1時間 ' + floor + '円です。厚生労働省の地域別一覧で確認できます。',
      'wage.3.1',
      'wage.14.2',
    )
    const sufficient = hourly >= floor
    step(
      '時給を比較',
      hourly +
        '円 ' +
        (sufficient ? '≥' : '＜') +
        ' ' +
        floor +
        '円。対象外の手当などを除いた金額同士で比較します。',
      'wage.4.1',
      'wage.4.3',
      'wageOrder.1.1',
      'wageOrder.1.2',
    )
    const deficit = Math.max(0, floor - hourly)
    return result(
      sufficient ? 'met' : 'unmet',
      sufficient ? '地域別の基準額以上です' : '1時間あたり' + deficit + '円不足します',
      prefecture + 'の ' + day + ' 時点の公表額と比較しました。',
      { floor, effective: row.from, deficit },
    )
  },
})

const applicability = scope(
  '換算の前提',
  '各賃金・所定時間・適用額の内訳を確認済み',
  '対象手当・時間・適用額等が未確認',
)
const requiredRate = integer(
  '比較する最低賃金の時間額',
  '円',
  1,
  1000000,
  '対象の地域・業種・時点などから別途確認した額。公的設例には仮の金額を使います。',
)
const conversionDetail =
  '賃金の種類、除外する部分、所定時間、適用する最低賃金額を確認してから換算してください。'
const conversionRefs: [string, ...string[]] = [
  'wage.4.3',
  'wageOrder.1.1',
  'wageOrder.1.2',
  'wageOrder.2.1',
  'wage.6.1',
  'wage.7.1',
]
function hold({ applicability }: { applicability?: string }) {
  if (applicability === 'review')
    return {
      reason: '時間額への換算に未確認の項目があります。',
      detail: conversionDetail,
      refs: conversionRefs,
    }
}
function conversionReview(step: StepFn) {
  step('換算の前提を確認', '賃金額や労働時間を推測した比較は行いません。', ...conversionRefs)
  return review(conversionDetail)
}
// Each operand and product is integral and bounded by 10^6 × 44640² < 2^51.
// Only the whole-yen display uses division. Never round the inputs or individual components.
export function atLeast(numerator: number, denominator: number, rate: number) {
  return numerator >= rate * denominator
}
function compare(numerator: number, denominator: number, rate: number, step: StepFn) {
  const ok = atLeast(numerator, denominator, rate)
  const whole = Math.floor(numerator / denominator)
  const remainder = numerator % denominator
  let a = remainder,
    b = denominator
  while (b > 0) [a, b] = [b, a % b]
  const hourlyExact = remainder
    ? whole + ' + ' + remainder / a + '/' + denominator / a + ' 円'
    : whole + ' 円'
  step(
    '端数を保ったまま比較',
    numerator +
      ' ÷ ' +
      denominator +
      ' ' +
      (ok ? '≥' : '＜') +
      ' ' +
      rate +
      '。両辺に分母を掛け、整数で比較しています。',
    'wage.4.1',
    'wageOrder.2.1',
  )
  return result(
    ok ? 'met' : 'unmet',
    ok ? '換算後の時間額は基準以上です' : '換算後の時間額は基準を下回ります',
    '入力した最低賃金額との比較です。時間額は1円未満も含めて表示します。',
    { hourlyExact, requiredRate: rate },
  )
}

const converted = rule({
  id: 'wage-conversion',
  name: '日給・月給の時間換算',
  area,
  question: '日給や月給を時給に換算すると、最低賃金以上？',
  primary: 'wageOrder.2.1',
  scope:
    '1日の所定時間が一定で、日給と月給の一方または両方がある場合。日給は対象分のみ、月給部分は除外前の金額と除外額を入力します。時間額・週給・出来高払などは含めません。',
  reading: [wageSources.calculation, wageSources.table],
  fields: {
    daily: integer('対象となる日給', '円', 0, 1000000, '月給だけなら0円です。'),
    monthly: integer(
      '月給部分の合計',
      '円',
      0,
      100000000,
      '手当などを含めます。日給で支払われる分はここに足しません。',
    ),
    excluded: integer(
      '月給部分のうち除外する額',
      '円',
      0,
      100000000,
      '通勤手当や時間外手当など。天引きされる税や保険料とは異なります。',
    ),
    annualDays: integer('年間所定労働日数', '日', 1, 366),
    minutes: integer('1日の所定労働時間', '分', 1, 1440, '8時間は480分です。'),
    requiredRate,
    applicability,
  },
  incompleteReview: hold,
  run({ daily, monthly, excluded, annualDays, minutes, requiredRate, applicability }, step) {
    if (excluded > monthly) return invalid('除外額が月給部分の合計を超えています。', 'excluded', 'monthly')
    if (applicability === 'review') return conversionReview(step)
    const eligible = monthly - excluded
    step(
      '月給部分の対象額',
      monthly +
        '円 − ' +
        excluded +
        '円 ＝ ' +
        eligible +
        '円。適用される最低賃金が定める対象外手当にも注意してください。',
      'wage.4.3',
      'wageOrder.1.1',
      'wageOrder.1.2',
    )
    const annual = daily * annualDays + eligible * 12
    step(
      '日給と月給を時間額へ',
      '日給 ' +
        daily +
        '円 × ' +
        annualDays +
        '日 ＋ 月額 ' +
        eligible +
        '円 × 12か月 ＝ ' +
        annual +
        '円。年間の所定時間は ' +
        annualDays +
        '日 × ' +
        minutes +
        '分です。',
      'wageOrder.2.1',
    )
    return compare(annual * 60, annualDays * minutes, requiredRate, step)
  },
})
const commission = rule({
  id: 'wage-commission',
  name: '歩合給の時間換算',
  area,
  question: '歩合給だけのとき、固定給もあるときの最低賃金は？',
  primary: 'wageOrder.2.1',
  scope:
    '月単位の歩合給で、その月の総労働時間と算入賃金を確認できる場合。固定月給を併給する場合は、年間の1か月平均所定時間で別に換算します。日給・週給や賃金保障の扱いは別途確認します。',
  reading: [wageSources.calculation, wageSources.table],
  fields: {
    fixed: integer('算入する固定月給', '円', 0, 100000000, '歩合給のみの場合は0円です。'),
    variable: integer(
      '算入する歩合給',
      '円',
      0,
      100000000,
      'その月の歩合給から、時間外・深夜の割増賃金など対象外の部分を除いた額。',
    ),
    scheduled: integer('1か月平均の所定時間', '分', 1, 44640, '固定月給の換算用。170時間は10,200分です。'),
    actual: integer(
      'その月の総労働時間',
      '分',
      1,
      44640,
      '歩合給の換算用。残業も含めます。200時間は12,000分です。',
    ),
    requiredRate,
    applicability,
  },
  incompleteReview: hold,
  run({ fixed, variable, scheduled, actual, requiredRate, applicability }, step) {
    if (applicability === 'review') return conversionReview(step)
    step(
      '算入賃金を分ける',
      '対象外の部分を除いた固定月給 ' + fixed + '円、歩合給 ' + variable + '円を使います。',
      'wage.4.3',
      'wageOrder.1.1',
      'wageOrder.1.2',
    )
    step(
      '異なる時間数で換算',
      '固定月給は ' +
        fixed +
        ' × 60 ÷ ' +
        scheduled +
        ' 分、歩合給は ' +
        variable +
        ' × 60 ÷ ' +
        actual +
        ' 分。二つの時間額を足します。',
      'wageOrder.2.1',
    )
    return compare((fixed * actual + variable * scheduled) * 60, scheduled * actual, requiredRate, step)
  },
})
export const wageRules = [wage, converted, commission]
