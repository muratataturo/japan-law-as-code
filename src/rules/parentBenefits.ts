import { choice, date, integer, invalid, result, review, rule, scope, type StepFn } from '../engine.ts'
import { gate } from './applicability.ts'
import { civilRange, dayAfter, displayDate as show, lastDay, weekday } from './dates.ts'
import { holidayOn } from './holidays.ts'
import { yen } from './tax.ts'

export const benefitGuides = {
  faq: {
    title: '厚生労働省「Q&A 育児休業等給付」',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000158500.html',
  },
  care: {
    title: '厚生労働省「Q&A 介護休業給付」',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000158665.html',
  },
  limit: {
    title: '厚生労働省「令和8年8月1日から支給限度額が変更になります」',
    url: 'https://jsite.mhlw.go.jp/miyazaki-roudoukyoku/content/contents/002913059.pdf#page=2',
  },
  careLimit: {
    title: '厚生労働省「介護休業給付の支給限度額」',
    url: 'https://jsite.mhlw.go.jp/miyazaki-roudoukyoku/content/contents/002913059.pdf#page=1',
  },
  term: {
    title: '大阪労働局「育児休業等給付について」支給対象期間',
    url: 'https://jsite.mhlw.go.jp/osaka-roudoukyoku/content/contents/002356503.pdf#page=14',
  },
  unit: {
    title: '大阪労働局「育児休業等給付について」支給日数と給付率',
    url: 'https://jsite.mhlw.go.jp/osaka-roudoukyoku/content/contents/002356503.pdf#page=16',
  },
  paid: {
    title: '大阪労働局「育児休業等給付について」支給算出額の事例',
    url: 'https://jsite.mhlw.go.jp/osaka-roudoukyoku/content/contents/002356503.pdf#page=17',
  },
  birth: {
    title: '大阪労働局「育児休業等給付について」出生時育児休業給付の算出例',
    url: 'https://jsite.mhlw.go.jp/osaka-roudoukyoku/content/contents/002356503.pdf#page=8',
  },
  work: {
    title: '大阪労働局「育児休業等給付について」出生時の就業日数',
    url: 'https://jsite.mhlw.go.jp/osaka-roudoukyoku/content/contents/002356503.pdf#page=5',
  },
  bonus: {
    title: '大阪労働局「育児休業等給付について」出生後休業支援給付の算出例',
    url: 'https://jsite.mhlw.go.jp/osaka-roudoukyoku/content/contents/002356503.pdf#page=32',
  },
  short: {
    title: '大阪労働局「育児休業等給付について」時短の賃金低下と給付額',
    url: 'https://jsite.mhlw.go.jp/osaka-roudoukyoku/content/contents/002356503.pdf#page=42',
  },
  shortCeiling: {
    title: '新潟労働局「育児時短就業給付の限度額の例」',
    url: 'https://jsite.mhlw.go.jp/niigata-roudoukyoku/content/contents/NEW_all_R081102_tebiki.pdf#page=178',
  },
  shortAdjusted: {
    title: '大阪労働局「時短就業給付の支給率調整と上限の算出例」',
    url: 'https://jsite.mhlw.go.jp/osaka-roudoukyoku/content/contents/002356503.pdf#page=43',
  },
  shortMore: {
    title: '厚生労働省「育児時短就業給付金の内容と支給申請手続」',
    url: 'https://jsite.mhlw.go.jp/kagawa-hellowork/content/contents/002134852.pdf#page=8',
  },
  carePaid: {
    title: '厚生労働省「介護休業給付について」支給日数と算定方法',
    url: 'https://www.hellowork.mhlw.go.jp/doc/kaigokyuugyou.pdf#page=3',
  },
  careFile: {
    title: '厚生労働省「介護休業給付について」申請の時期',
    url: 'https://www.hellowork.mhlw.go.jp/doc/kaigokyuugyou.pdf#page=6',
  },
  tardy: {
    title: '厚生労働省「雇用保険の給付金と2年の時効」',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000160564_00030.html',
  },
  file: {
    title: '厚生労働省「育児休業給付の支給申請期間と行政機関の休日」',
    url: 'https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyou/koyouhoken/data/dl/toriatsukai_youryou_q.pdf#page=11',
  },
  tax: {
    title: '国税庁「配偶者控除に関するQ&A」',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1191_qa.htm',
  },
  monthly: {
    title: '日本年金機構「育児休業等期間中の保険料免除」',
    url: 'https://www.nenkin.go.jp/service/kounen/hokenryo/menjo/ikuji-menjo/20140327-05.html',
  },
  birthPremium: {
    title: '日本年金機構「産前産後休業期間中の保険料免除」',
    url: 'https://www.nenkin.go.jp/shinsei/kounen/tekiyo/menjo/20140326-01.html',
  },
  special: {
    title: '日本年金機構「養育期間標準報酬月額特例申出書」',
    url: 'https://www.nenkin.go.jp/shinsei/kounen/tekiyo/menjo/20141203.files/0000023995b0kMAEQt00.pdf#page=1',
  },
  job: {
    title: '大阪労働局「育児休業等給付について」1か月の就業日数と時間',
    url: 'https://jsite.mhlw.go.jp/osaka-roudoukyoku/content/contents/002356503.pdf#page=13',
  },
}
const area = '雇用保険'
const g = benefitGuides
const ageRefs = ['age.body.1', 'age.body.2', 'civil.143.1', 'civil.143.2'] as const
const first = (d: string) => d.slice(0, 7) + '-01'
const monthEnd = (d: string) => lastDay(first(d), 1)
const distance = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 86_400_000
const at = '2026年8月の改定額に基づきます。'
const period = '2026年8月から2027年7月の同一の基準で計算できる期間。'
const badRange = '日付は1800年から2200年の範囲で確認してください。'
const qualified = gate(
  '算定期間の延長や産前休業前への遡及、再取得、時短開始直前の育休等による別要件を確認してください。',
  'employment.61_4.1',
  'employment.61_7.3',
  'employment.61_7.4',
  'employment.61_8.1',
  'employment.61_10.5',
  'employment.61_12.1',
)
const benefitqual = rule({
  id: 'benefitqual',
  area,
  name: '育児・介護休業給付の加入月数',
  question: '育休や介護休業の給付で、雇用保険の加入期間は足りる？',
  primary: 'employment.61_7.1',
  inputRefs({ scheme }) {
    if (scheme === 'child') return ['employment.61_7.1']
    if (scheme === 'birth') return ['employment.61_8.1']
    if (scheme === 'care') return ['employment.61_4.1']
    return ['employment.61_7.1', 'employment.61_8.1', 'employment.61_4.1']
  },
  reading: [g.faq, g.care],
  scope:
    '初回の育児休業・出生時育児休業・介護休業で、みなし被保険者期間だけを確認。勤務した月数や在籍月数をそのまま使えません。',
  fields: {
    scheme: choice('調べる給付', {
      child: '通常の育児休業給付',
      birth: '出生時育児休業給付',
      care: '介護休業給付',
    }),
    insuredMonths: integer(
      '開始前2年の通算みなし被保険者期間',
      'か月',
      0,
      24,
      '原則として賃金の支払いの基礎となった日が11日以上ある月。必要な月数に満たないときは80時間以上の月も確認します。',
    ),
    applicability: scope(
      '集計方法',
      '初回・通算月数を確認済みで算定期間の特例なし',
      '特例・再取得や月数の数え方が不明',
    ),
  },
  incompleteReview: qualified.hold,
  run({ scheme, insuredMonths, applicability }, step) {
    if (applicability === 'review') return qualified.stop(step)
    const ok = insuredMonths >= 12
    const basis =
      scheme === 'care'
        ? ['employment.61_4.1', 'employment.61_4.2']
        : scheme === 'birth'
          ? ['employment.61_8.1', 'employment.61_8.3']
          : ['employment.61_7.1', 'employment.61_7.3']
    step(
      '通算月数',
      '休業開始前2年間に通算12か月以上かを調べます。',
      'employment.14.1',
      'employment.14.3',
      ...basis,
    )
    return result(
      ok ? 'met' : 'unmet',
      ok ? '加入月数を満たします' : 'あと' + (12 - insuredMonths) + 'か月不足です',
      '雇用保険の期間に限る結果です。休業中の就業や賃金などは別に確認します。',
      { minimum: 12, shortfall: Math.max(0, 12 - insuredMonths) },
    )
  },
})
const duration = gate(
  '延長は保育所の申込状況、復職意思などの審査があります。両親取得の特例・退職日や早期復職も別に確認してください。',
  'employment.61_7.1',
  'employmentRules.101_22.1',
  'employmentRules.101_25.1',
  'employmentRules.101_26.1',
  'employmentRules.101_27.1',
)
const benefitend = rule({
  id: 'benefitend',
  area,
  name: '育児休業給付の年齢による最終日',
  question: '子の誕生日から育児休業給付はいつまで支給対象？',
  primary: 'employment.61_7.1',
  reading: [g.term, g.faq],
  scope:
    '通常の育児休業給付の年齢上限です。受給資格や延長の可否、支払日とは別に確認します。本人がそれより早く復職する場合等は対象外です。',
  fields: {
    born: date('子の生年月日'),
    stage: choice('給付の対象期間', {
      ordinary: '原則の1歳未満',
      first: '1歳から1歳半未満への延長',
      second: '1歳半から2歳未満への延長',
    }),
    applicability: scope(
      '給付の要件',
      '年齢上限のみ・延長の場合は給付の要件も確認済み',
      '給付延長の審査未確認・両親の特例等',
    ),
  },
  incompleteReview: duration.hold,
  run({ born, stage, applicability }, step) {
    if (applicability === 'review') return duration.stop(step)
    if (!civilRange(born)) return review(badRange)
    const months = stage === 'ordinary' ? 12 : stage === 'first' ? 18 : 24
    const reaches = lastDay(born, months),
      end = dayAfter(reaches, -1)
    step(
      '子の年齢の区切り',
      '生後' + months + 'か月に達するのは' + show(reaches) + 'の終了時です。',
      ...ageRefs,
    )
    step(
      '給付期間の終わり',
      '給付はその年齢に達する日の前日までを対象にします。',
      'employment.61_7.1',
      'employmentRules.101_22.1',
      'employmentRules.101_25.1',
      'employmentRules.101_26.1',
    )
    return result(
      'calculated',
      show(end) + 'まで',
      '休業の年齢上限である' + show(reaches) + 'の前日です。振込予定日ではありません。',
      { reaches, end },
    )
  },
})
const unitAssumptions = gate(
  '通常の育児休業・介護休業で区切られた1支給単位期間を確認してください。分割再開・途中離職などは個別に確認します。',
  'employment.61_4.3',
  'employment.61_4.4',
  'employment.61_7.5',
  'employment.61_7.6',
)
const benefitdays = rule({
  id: 'benefitdays',
  area,
  name: '育児・介護休業給付の支給日数',
  question: '育児休業給付や介護休業給付は1回の支給単位で何日分？',
  primary: 'employment.61_7.6',
  reading: [g.unit, g.carePaid],
  scope:
    '支給単位期間の開始日と終了日が確定した場合。雇用保険で扱う給付日数です。出生時育児休業給付や通算の休業可能日数とは異なります。',
  fields: {
    fromDay: date('支給単位期間の初日'),
    throughDay: date('支給単位期間の末日'),
    unitKind: choice('休業終了日の有無', {
      regular: '休業は次の期間にも続く',
      final: 'この期間の末日が休業終了日',
    }),
    applicability: scope(
      '支給単位の確認',
      '通常の育休・介護休業で確定済みの1期間',
      '出生時の給付・期間の区切りが不明',
    ),
  },
  incompleteReview: unitAssumptions.hold,
  run({ fromDay, throughDay, unitKind, applicability }, step) {
    if (applicability === 'review') return unitAssumptions.stop(step)
    if (![fromDay, throughDay].every(civilRange)) return review(badRange)
    const calendarDays = distance(fromDay, throughDay) + 1
    if (calendarDays < 1 || calendarDays > 31 || (unitKind === 'regular' && calendarDays < 28))
      return invalid(
        '初日と末日を含めて継続中は28〜31日、終了する期間は1〜31日で確認してください。',
        'fromDay',
        'throughDay',
        'unitKind',
      )
    const paidDays = unitKind === 'final' ? calendarDays : 30
    step(
      '実際の日数',
      '支給単位期間の初日から末日まで、両端を含め' + calendarDays + '日です。',
      'employment.61_4.3',
      'employment.61_7.5',
    )
    step(
      '金額計算に使う日数',
      '原則は30日、休業終了日を含む最後の期間だけは暦の日数を使います。',
      'employment.61_4.4',
      'employment.61_7.6',
    )
    return result(
      'calculated',
      paidDays + '日分です',
      'この期間の暦日数は' + calendarDays + '日です。全休業期間の合計ではありません。',
      { calendarDays, paidDays },
    )
  },
})

const worked = () =>
  integer('期間中に就業した日数', '日', 0, 31, 'ハローワークから就業したと認められる日数を指定します。')
const minutes = () =>
  integer(
    'その期間の就業時間',
    '分',
    0,
    44640,
    '日ごとの時間を合計します。80時間は4,800分です。就業なしの場合は0分です。',
  )
function workError(workDays: number, workMinutes: number) {
  if (workMinutes > workDays * 1440 || workMinutes < workDays)
    return invalid(
      '就業日数と合計時間が合いません。1日あたり1分以上、24時間以内の整数分で入力してください。',
      'workDays',
      'workMinutes',
    )
}
const childWorkCheck = gate(
  '通常の育児休業の継続中の支給単位に限ります。最終期間、雇用関係の終了、恒常的な勤務などは個別に確認します。',
  'employment.61_7.1',
  'employmentRules.101_22.1',
)
const childwork = rule({
  id: 'childwork',
  area,
  name: '育休給付と休業中の就業時間',
  question: '育児休業給付の対象月に10日を超えて働いたら？',
  primary: 'employmentRules.101_22.1',
  reading: [g.job, g.faq],
  scope:
    '通常の育休が次の支給単位にも続く1期間での就業量だけを比較。突発的な就業を対象とし、恒常的な勤務・離職・終了を含む期間や賃金の審査を除きます。',
  fields: {
    workDays: worked(),
    workMinutes: minutes(),
    applicability: scope(
      '対象期間',
      '通常の育休継続中・一時的な就業だけを集計',
      '最終期間・出生時の休業・勤務形態が不明',
    ),
  },
  incompleteReview: childWorkCheck.hold,
  run({ workDays, workMinutes, applicability }, step) {
    if (applicability === 'review') return childWorkCheck.stop(step)
    const error = workError(workDays, workMinutes)
    if (error) return error
    const ok = workDays <= 10 || workMinutes <= 4800
    step(
      '就業日数と合計時間',
      '10日以下なら日数の条件を満たします。10日を超える場合は就業時間の合計が80時間以下かを確認します。',
      'employment.61_7.1',
      'employmentRules.101_22.1',
    )
    return result(
      ok ? 'met' : 'unmet',
      ok ? '就業量の条件を満たします' : '10日と80時間の両方を超えます',
      '支給単位期間ごとの条件です。賃金による減額や不支給は別に判定します。',
      { dayLimit: 10, timeLimit: 4800, byDays: Number(workDays <= 10) },
    )
  },
})
const birthWorkCheck = gate(
  '分割時は各回の就業時間を合計してから各回の1時間未満を切り捨てます。対象期間・就業の認定と合意の有無も確認してください。給付の基準と、労使で合意できる就業の範囲は別です。',
  'employment.61_8.2',
  'employmentRules.101_31.1',
  'familycare.9_5.4',
)
const birthDays = () =>
  integer(
    '出生時育児休業の対象日数',
    '日',
    1,
    28,
    '支給対象の休業日数を合計します。2回に分けた場合は通算です。',
  )
const birthwork = rule({
  id: 'birthwork',
  area,
  name: '出生時育児休業給付の就業上限',
  question: '産後パパ育休の給付は何日・何時間まで働ける？',
  primary: 'employmentRules.101_31.1',
  reading: [g.work, g.faq],
  scope:
    '分割のない1回の出生時育児休業で給付の条件を確認。分割時は期間ごとに端数処理が必要です。就業を可能にする労使協定や個別合意の適法性、賃金の減額は別です。',
  fields: {
    birthDays: birthDays(),
    workDays: worked(),
    workMinutes: minutes(),
    applicability: scope(
      '就業の確認',
      '出生時の給付・連続1回で就業を確認済み',
      '分割取得・合意なし・通常育休・就業の認定不明',
    ),
  },
  incompleteReview: birthWorkCheck.hold,
  run({ birthDays, workDays, workMinutes, applicability }, step) {
    if (applicability === 'review') return birthWorkCheck.stop(step)
    if (workDays > birthDays)
      return invalid('対象日数より就業日数が多くなっています。', 'birthDays', 'workDays')
    const error = workError(workDays, workMinutes)
    if (error) return error
    const dayLimit = Math.ceil((10 * birthDays) / 28)
    const timeLimit = Math.floor((4800 * birthDays) / 28)
    const counted = Math.floor(workMinutes / 60) * 60
    const ok = workDays <= dayLimit || counted * 28 <= 4800 * birthDays
    step(
      '日数に応じて按分',
      '10日 × ' + birthDays + '日 ÷ 28日。1日未満を切り上げ、' + dayLimit + '日までです。',
      'employmentRules.101_31.1',
    )
    step(
      '日数を超えたとき',
      '80時間 × ' +
        birthDays +
        '日 ÷ 28日が上限です。合計就業時間の1時間未満を切り捨て、' +
        counted +
        '分と比較します。',
      'employment.61_8.1',
      'employmentRules.101_31.1',
    )
    return result(
      ok ? 'met' : 'unmet',
      ok ? '就業量の条件を満たします' : '日数と時間の両方を超えます',
      '実際の勤務を認める上限は別にあります。給付のための比較です。',
      { dayLimit, timeLimit, counted, byDays: Number(workDays <= dayLimit) },
    )
  },
})
const careWorkCheck = gate(
  '対象家族ごとの支給単位期間と、勤務実態、期間中の離職や他の休業との関係を確認してください。',
  'employment.61_4.1',
  'employment.61_4.3',
  'employmentRules.101_16.1',
)
const carework = rule({
  id: 'carework',
  area,
  name: '介護休業給付の就業日数',
  question: '介護休業給付を受けながら働いた日数の条件は？',
  primary: 'employmentRules.101_16.1',
  reading: [g.carePaid],
  scope:
    '1つの支給単位期間の日数を比較。最後の短い期間には全日休業日が1日以上必要です。資格・賃金等は別です。',
  fields: {
    calendarDays: integer(
      '支給単位期間の暦日数',
      '日',
      1,
      31,
      '最後の期間は実際の暦日数。会社の休日も含めます。',
    ),
    workDays: worked(),
    applicability: scope(
      '対象期間の確認',
      '介護休業の1期間・期間中も雇用継続',
      '期間の途中で離職・就業の認定不明',
    ),
  },
  incompleteReview: careWorkCheck.hold,
  run({ calendarDays, workDays, applicability }, step) {
    if (applicability === 'review') return careWorkCheck.stop(step)
    if (workDays > calendarDays)
      return invalid('就業日数が期間の日数を超えています。', 'workDays', 'calendarDays')
    const rest = calendarDays - workDays
    const ok = workDays <= 10 && rest >= 1
    step(
      '介護休業中の就業日',
      '就業が10日以内で、全日休業日が1日以上かを確認します。介護休業給付には育休の80時間の分岐がありません。',
      'employment.61_4.1',
      'employmentRules.101_16.1',
    )
    return result(
      ok ? 'met' : 'unmet',
      ok ? '就業日数の条件を満たします' : '就業日数か全日休業日の条件を満たしません',
      '全日休業日は' + rest + '日です。日曜や祝日など会社の休日も含みます。',
      { rest, dayLimit: 10 },
    )
  },
})

const dailyField = () =>
  integer(
    '休業開始時賃金日額',
    '円',
    1,
    10_000_000,
    '原則は開始前6か月の対象賃金を180で割った額。月給とは異なります。上限・下限の適用前でも入力できます。',
  )
const salaryField = () =>
  integer(
    '休業期間に対応する支払賃金',
    '円',
    0,
    100_000_000,
    '対象期間の賃金だけを入力します。無給なら0円です。',
  )
const paidField = () =>
  integer('今回の支給日数', '日', 1, 31, '原則30日、最後の期間は休業終了日までの実際の日数です。')
const payGate = (basis: string, offset: string) =>
  gate(
    '2026年8月以降の基準を使える対象期間か、受給資格や適用日額、休業に対応する賃金を確認してください。',
    basis,
    offset,
    'employment.17.4',
    'employment.18.1',
  )
const confirmed = () =>
  scope('計算の前提', '2026年8月改定額を適用・受給要件と賃金を確認済み', '適用期間・賃金・資格の確認が必要')
const wageRefs = ['employment.17.1', 'employment.17.4', 'employment.18.1'] as const
function dailyAmount(wage: number, max: number, basis: string, step: StepFn) {
  const daily = Math.max(3203, Math.min(wage, max))
  step(
    '適用する賃金日額',
    at + '下限3,203円、上限' + yen(max) + 'の範囲で' + yen(daily) + 'を使います。',
    basis,
    ...wageRefs,
  )
  return daily
}
function adjusted(
  daily: number,
  days: number,
  high: number,
  pay: number,
  basis: string,
  offset: string,
  step: StepFn,
) {
  const low = days - high
  const before = Math.floor((daily * (high * 67 + low * 50)) / 100)
  const ceiling = Math.floor((daily * days * 80) / 100)
  const benefit = Math.min(before, Math.max(0, ceiling - pay))
  step(
    '給付率ごとの金額',
    yen(daily) +
      ' × ' +
      high +
      '日 × 67％' +
      (low ? ' ＋ ' + yen(daily) + ' × ' + low + '日 × 50％' : '') +
      '。賃金による調整前は' +
      yen(before) +
      'です。',
    basis,
    'publicRound.2.1',
  )
  step(
    '休業中の賃金を反映',
    '基準額の80％は' + yen(ceiling) + '。支払賃金' + yen(pay) + 'との差額を上限とし、0円を下回りません。',
    offset,
    'publicRound.2.1',
  )
  const note =
    benefit === 0
      ? '支払賃金による調整後、今回は支給なしです。'
      : benefit < before
        ? '休業中の賃金により' + yen(before - benefit) + '減ります。'
        : '休業中の賃金による減額はありません。'
  return result('calculated', '給付額の目安は' + yen(benefit), note + '対象となる1期間分です。', {
    daily,
    high,
    low,
    before,
    ceiling,
    benefit,
  })
}
const leaveCheck = payGate('employment.61_7.6', 'employment.61_7.7')
const leavepay = rule({
  id: 'leavepay',
  area,
  name: '育児休業給付金の金額',
  question: '育休給付は180日の前後でいくら受け取れる？',
  primary: 'employment.61_7.6',
  reading: [g.paid, g.unit, g.limit, g.faq],
  scope:
    period +
    '通常の育休の1支給単位。180日をまたぐ場合は各率を適用する実日数と支給日数が一致する場合に限ります。出生後の上乗せは含みません。',
  fields: {
    wageDay: dailyField(),
    paidDays: paidField(),
    priorDays: integer(
      '前回までの通算対象日数',
      '日',
      0,
      731,
      '同じ子の出生時育児休業給付の対象日数を含めます。今回が最初で、出生時分もなければ0日です。',
    ),
    unitPay: salaryField(),
    applicability: scope(
      '給付の計算条件',
      '2026年8月改定額・受給要件と通算日数の区切りを確認済み',
      '180日目を含む期間の実日数と支給日数が異なる・資格等が不明',
    ),
  },
  incompleteReview: leaveCheck.hold,
  run({ wageDay, paidDays, priorDays, unitPay, applicability }, step) {
    if (applicability === 'review') return leaveCheck.stop(step)
    const daily = dailyAmount(wageDay, 16540, 'employment.61_7.6', step)
    const high = Math.min(paidDays, Math.max(0, 180 - priorDays))
    step(
      '通算180日を境に配分',
      '前回まで' + priorDays + '日。今回は67％が' + high + '日、50％が' + (paidDays - high) + '日です。',
      'employment.61_7.6',
      'employment.61_8.4',
    )
    if (paidDays > 30 && daily * paidDays > 496200)
      return review('31日分で給付の上限額に近いため、支給日数と適用額をハローワークに確認してください。')
    return adjusted(daily, paidDays, high, unitPay, 'employment.61_7.6', 'employment.61_7.7', step)
  },
})
const birthCheck = payGate('employment.61_8.4', 'employment.61_8.5')
const birthpay = rule({
  id: 'birthpay',
  area,
  name: '出生時育児休業給付金の金額',
  question: '産後パパ育休の給付金はいくら？',
  primary: 'employment.61_8.4',
  reading: [g.birth, g.limit, g.faq],
  scope:
    period +
    '同じ子についての出生時育児休業給付。対象の休業を合算し最大28日。出生後休業支援給付金は別に計算します。',
  fields: {
    wageDay: dailyField(),
    birthDays: birthDays(),
    unitPay: salaryField(),
    applicability: confirmed(),
  },
  incompleteReview: birthCheck.hold,
  run({ wageDay, birthDays, unitPay, applicability }, step) {
    if (applicability === 'review') return birthCheck.stop(step)
    const daily = dailyAmount(wageDay, 16540, 'employment.61_8.4', step)
    return adjusted(daily, birthDays, birthDays, unitPay, 'employment.61_8.4', 'employment.61_8.5', step)
  },
})
const supportCheck = gate(
  '対象期間内に育児休業給付金か出生時育児休業給付金が支給される日数と、配偶者要件の例外を確認してください。',
  'employment.61_10.1',
  'employment.61_10.2',
  'employment.61_10.7',
  'employmentRules.101_34.1',
  'employmentRules.101_38.1',
)
const supportpay = rule({
  id: 'supportpay',
  area,
  name: '出生後休業支援給付金の上乗せ',
  question: '育休で13％上乗せされる給付はいくら？',
  primary: 'employment.61_10.6',
  reading: [g.bonus, g.limit, g.faq],
  scope:
    period +
    '同じ子の対象期間中の支給対象日を合算します。配偶者の要件は確認済みの区分を選びます。手取りの保障ではありません。',
  fields: {
    wageDay: dailyField(),
    supportDays: integer(
      '本人の支援給付の対象休業日数',
      '日',
      0,
      180,
      '対象期間内の、育児休業給付金または出生時育児休業給付金が支給される休業日数です。',
    ),
    partner: choice('配偶者の対象期間内の休業', {
      enough: '配偶者が14日以上休業',
      exception: '産後休業中・配偶者なし等、法定の例外に該当',
      short: '14日未満・例外なし',
    }),
    applicability: scope(
      '支援給付の条件',
      '2026年8月改定額・対象期間と基礎の給付、配偶者の区分を確認済み',
      '対象期間不明・基礎の給付が不支給・配偶者要件は不明',
    ),
  },
  incompleteReview: supportCheck.hold,
  run({ wageDay, supportDays, partner, applicability }, step) {
    if (applicability === 'review') return supportCheck.stop(step)
    const eligible = supportDays >= 14 && partner !== 'short'
    step(
      '本人と配偶者の条件',
      '本人は対象期間内の対象休業が14日以上。配偶者も原則14日以上ですが、産後休業をした場合等は例外です。',
      'employment.61_10.1',
      'employment.61_10.2',
      'employment.61_10.7',
      'employmentRules.101_34.1',
      'employmentRules.101_37.1',
      'employmentRules.101_38.1',
    )
    const daily = dailyAmount(wageDay, 16540, 'employment.61_10.6', step)
    const days = eligible ? Math.min(28, supportDays) : 0
    const benefit = Math.floor((daily * days * 13) / 100)
    step(
      '上乗せ分',
      '対象日数は最大28日。' + yen(daily) + ' × ' + days + '日 × 13％、1円未満は切り捨てます。',
      'employment.61_10.6',
      'publicRound.2.1',
    )
    return result(
      'calculated',
      eligible ? '上乗せは' + yen(benefit) : '上乗せはありません',
      eligible
        ? '通常の育休給付か出生時育児休業給付に加わる金額です。'
        : supportDays < 14
          ? '本人の対象休業が14日に届きません。'
          : '配偶者の休業日数の条件を満たしません。',
      { daily, days, benefit },
    )
  },
})
const careCheck = payGate('employment.61_4.4', 'employment.61_4.5')
const carepay = rule({
  id: 'carepay',
  area,
  name: '介護休業給付金の金額',
  question: '介護休業給付は賃金が一部出るといくら？',
  primary: 'employment.61_4.4',
  reading: [g.carePaid, g.careLimit, g.care],
  scope: period + '対象家族の介護で休業した1支給単位の概算。介護休暇の賃金や介護サービス費は含めません。',
  fields: {
    wageDay: dailyField(),
    paidDays: paidField(),
    unitPay: salaryField(),
    applicability: confirmed(),
  },
  incompleteReview: careCheck.hold,
  run({ wageDay, paidDays, unitPay, applicability }, step) {
    if (applicability === 'review') return careCheck.stop(step)
    const daily = dailyAmount(wageDay, 18220, 'employment.61_4.4', step)
    if (paidDays > 30 && daily * paidDays > 546600)
      return review(
        '31日分で給付の上限額を超える可能性があります。適用する支給日数をハローワークに確認してください。',
      )
    return adjusted(daily, paidDays, paidDays, unitPay, 'employment.61_4.4', 'employment.61_4.5', step)
  },
})

const shortCheck = gate(
  '2歳未満の育児時短就業で対象となる月と賃金、受給資格、適用する上限額を確認してください。',
  'employment.61_12.1',
  'employment.61_12.2',
  'employment.61_12.6',
  'employment.61_12.9',
)
// Both percentages are in hundredths of a percentage point. All operands remain safe integers.
const roundRatio = (n: number, d: number) => Math.floor((2 * n + d) / (2 * d))
const shortpay = rule({
  id: 'shortpay',
  area,
  name: '育児時短就業給付金の金額',
  question: '育休から時短で復帰したら毎月の給付金はいくら？',
  primary: 'employment.61_12.6',
  reading: [g.shortMore, g.limit, g.short, g.shortAdjusted, g.shortCeiling],
  scope: period + '2歳未満の子を養育するための時短就業。受給資格の確認後、支給対象月ごとに計算します。',
  fields: {
    baseMonth: integer(
      '育児時短就業開始時賃金月額',
      '円',
      96090,
      496200,
      '通知書の金額。開始時の賃金日額に上下限を適用して30を掛けた月額です。',
    ),
    shortWage: integer(
      '時短中の支給対象月に支払われた賃金',
      '円',
      0,
      10_000_000,
      '支給対象月に実際に支払われた対象賃金。開始時賃金月額の入力と区別します。',
    ),
    applicability: confirmed(),
  },
  incompleteReview: shortCheck.hold,
  run({ baseMonth, shortWage, applicability }, step) {
    if (applicability === 'review') return shortCheck.stop(step)
    const pct = roundRatio(shortWage * 10000, baseMonth)
    const rate =
      shortWage >= baseMonth
        ? 0
        : shortWage * 10 <= baseMonth * 9
          ? 1000
          : roundRatio(90_000_000 - 9000 * pct, pct)
    const before = Math.floor((shortWage * rate) / 10000)
    const limited = Math.min(before, Math.max(0, 484121 - shortWage))
    const benefit = limited <= 2562 ? 0 : limited
    step(
      '賃金率と支給率',
      '賃金率は' +
        (pct / 100).toFixed(2) +
        '％。90％以下は賃金の10％、90％超から100％未満は「9,000 ÷ 賃金率 − 90」％です。各率の小数第3位を四捨五入します。',
      'employment.61_12.6',
      'employmentRules.101_47.1',
    )
    step(
      '支給額の計算',
      yen(shortWage) + ' × ' + (rate / 100).toFixed(2) + '％。1円未満を切り捨てると' + yen(before) + 'です。',
      'employment.61_12.6',
      'publicRound.2.1',
    )
    step(
      '上限と最低限度額',
      at + '賃金との合計は484,121円まで。調整後の給付が2,562円以下なら支給されません。',
      'employment.61_12.2',
      'employment.61_12.6',
      'employment.61_12.8',
      'employment.61_12.9',
      'employment.17.4',
      'employment.18.1',
    )
    if (baseMonth === 496200 && shortWage === 450000)
      step(
        '公表事例との不一致',
        '大阪労働局の算出事例3は支給率10％、支給額31,121円と記載。賃金率90.69％には調整率を用い、支給限度額484,121円から45万円を引くと新潟労働局の事例と同じ34,121円です。実際の支給額はハローワークへ確認してください。',
        'employment.61_12.6',
        'employmentRules.101_47.1',
      )
    return result(
      'calculated',
      'この月の給付額は' + yen(benefit),
      shortWage >= baseMonth
        ? '時短前の基準額から賃金が下がっていません。'
        : shortWage >= 484121
          ? '賃金だけで支給限度額に達します。'
          : benefit === 0
            ? '給付が最低限度額以下です。'
            : limited < before
              ? '支給限度額により減額されます。'
              : '賃金に支給率を掛けた金額です。',
      { pct, rate, before, limited, benefit },
    )
  },
})
const taxCheck = gate(
  'この計算は雇用保険法上の給付に限定しています。会社の有給の休業手当や給与、独自の上乗せなどは区別してください。',
  'employment.12.1',
  'employment.61_6.5',
)
const benefitfree = rule({
  id: 'benefitfree',
  area: '所得税',
  name: '育児・介護休業給付の非課税',
  question: '育休中の給付金は配偶者控除の合計所得に含める？',
  primary: 'employment.12.1',
  reading: [g.tax, g.faq],
  scope:
    '雇用保険からの対象給付だけを確認します。給与・他の所得や、健康保険の扶養、住民税の納付は別に確認します。',
  fields: {
    kind: choice('受け取る給付', {
      child: '育児休業給付金',
      birth: '出生時育児休業給付金',
      support: '出生後休業支援給付金',
      short: '育児時短就業給付金',
      care: '介護休業給付金',
    }),
    benefit: integer('対象の給付額', '円', 0, 100_000_000, '給付金だけの金額。会社からの給与は含めません。'),
    applicability: scope('給付の種類', '雇用保険法の給付だけを集計', '会社の手当等が混在・給付の種類が不明'),
  },
  incompleteReview: taxCheck.hold,
  run({ kind, benefit, applicability }, step) {
    if (applicability === 'review') return taxCheck.stop(step)
    const refs =
      kind === 'care'
        ? ['employment.10.1', 'employment.10.6']
        : [
            'employment.61_6.1',
            'employment.61_6.2',
            'employment.61_6.3',
            'employment.61_6.4',
            'employment.61_6.5',
          ]
    step(
      '雇用保険法の公課禁止',
      yen(benefit) + 'の給付は所得税の課税対象から除きます。',
      'employment.12.1',
      ...refs,
    )
    return result(
      'calculated',
      'この給付から合計所得に入る額は0円',
      '対象給付は非課税です。配偶者控除の所得要件は他の所得を使って判定してください。',
      { excluded: benefit, included: 0 },
    )
  },
})

const deadlineCheck = gate(
  '初回以外の指定期間や分割、申請が遅れた事情、就業継続をハローワークに確認してください。',
  'employmentRules.101_30.1',
  'employmentRules.101_19.1',
  'employment.74.1',
)
function application(start: string, months: number, basis: string, step: StepFn) {
  if (!civilRange(start)) return review(badRange)
  const nominal = monthEnd(lastDay(start, months))
  step(
    '原則の期限',
    show(start) + 'を初日として' + months + 'か月が経過する月の末日、' + show(nominal) + 'です。',
    basis,
    'civil.143.1',
    'civil.143.2',
  )
  let deadline = nominal
  while (true) {
    const holiday = holidayOn(deadline)
    if (holiday === undefined) return review('期限の休日判定は2022〜2027年の範囲で確認できます。')
    const md = deadline.slice(-5)
    if (weekday(deadline) % 6 !== 0 && !holiday && md < '12-29' && md > '01-03') break
    deadline = dayAfter(deadline)
  }
  step(
    '行政機関の休日',
    nominal === deadline
      ? 'この日は休日に当たりません。'
      : '土日、祝日法上の休日、12月29日〜1月3日を避け、' + show(deadline) + 'まで繰り越します。',
    'adminHoliday.1.1',
    'adminHoliday.2.1',
    'holiday.2.1',
    'holiday.3.1',
    'holiday.3.2',
    'holiday.3.3',
  )
  step(
    '時効との区別',
    '通常の申請期限を過ぎても、2年の時効の完成前なら申請できる場合があります。',
    'employment.74.1',
  )
  return result(
    'calculated',
    '通常の申請期限は' + show(deadline),
    '過ぎていても直ちに請求できなくなるとは限りません。時効の起算点はハローワークへ確認してください。',
    { nominal, deadline },
  )
}
const leavefile = rule({
  id: 'leavefile',
  area,
  name: '初回の育児休業給付の申請期限',
  question: '育児休業給付金の初回申請はいつまで？',
  primary: 'employmentRules.101_30.1',
  reading: [g.file, g.faq, g.tardy],
  scope:
    '通常の育児休業給付金の初回支給申請。事業主への休業の申出、2回目以降の指定期間や出生時の給付を除きます。',
  fields: {
    fromDay: date('最初の支給単位期間の初日'),
    applicability: scope('申請の区分', '通常の育児休業給付金の初回申請', '分割・指定期間・他の給付など'),
  },
  incompleteReview: deadlineCheck.hold,
  run({ fromDay, applicability }, step) {
    if (applicability === 'review') return deadlineCheck.stop(step)
    return application(fromDay, 4, 'employmentRules.101_30.1', step)
  },
})
const carefile = rule({
  id: 'carefile',
  area,
  name: '介護休業給付の申請期限',
  question: '介護休業給付金は終了後いつまでに申請する？',
  primary: 'employmentRules.101_19.1',
  reading: [g.careFile, g.tardy],
  scope: '介護休業給付金の1回の休業ごとの支給申請。勤務先への介護休業の申出は別です。',
  fields: {
    endDay: date('介護休業の終了日'),
    applicability: scope(
      '介護休業の確認',
      '1回の介護休業が終了し雇用を継続',
      '期間途中の離職・終了日に疑問あり',
    ),
  },
  incompleteReview: deadlineCheck.hold,
  run({ endDay, applicability }, step) {
    if (applicability === 'review') return deadlineCheck.stop(step)
    if (!civilRange(endDay)) return review(badRange)
    return application(dayAfter(endDay), 2, 'employmentRules.101_19.1', step)
  },
})

const insurance = '社会保険'
const pensionRefs = ['employeePension.81_2.1', 'health.159.1'] as const
const splitRefs = [
  'employeePension.81_2.3',
  'health.159.2',
  'employeeRules.25_2.6',
  'healthRules.135.5',
] as const
const birthRefs = ['employeePension.81_2_2.1', 'health.159_3.1'] as const
const premiumCheck = gate(
  '被保険者の区分、事業主の申出、産休との重なり、分割取得や休業中に就業した日を確認してください。',
  ...pensionRefs,
  ...splitRefs,
)
const premiumFields = () => ({
  fromDay: date('育児休業の初日'),
  throughDay: date('育児休業の最終日'),
  applicability: scope(
    '保険料免除の前提',
    '会社員・事業主申出・連続1回で就業なし・産休と重複なし',
    '分割・休業中の就業・他の制度や申出未確認',
  ),
})
const single =
  '2022年10月以降開始の育児休業等で、健康保険と厚生年金の被保険者。事業主が申出をする場合。国保や雇用保険は含みません。'
const monthId = (d: string) => Number(d.slice(0, 4)) * 12 + Number(d.slice(5, 7))
const backwards = () => invalid('最終日は初日以降にしてください。', 'fromDay', 'throughDay')
function monthPremium(fromDay: string, throughDay: string, maternal: boolean, step: StepFn) {
  if (![fromDay, throughDay].every(civilRange)) return review(badRange)
  if (throughDay < fromDay) return backwards()
  if (!maternal && fromDay < '2022-10-01')
    return review('2022年10月1日より前に始まった育児休業等は旧制度を確認してください。')
  const calendarDays = distance(fromDay, throughDay) + 1
  const after = dayAfter(throughDay)
  const diff = monthId(after) - monthId(fromDay)
  const refs = maternal ? birthRefs : pensionRefs
  step(
    '休業の初日と終了の翌日',
    show(fromDay) + 'の月から' + show(after) + 'の前月までに月末を' + diff + '回含みます。',
    refs[0],
    refs[1],
  )
  const count = diff > 0 ? diff : !maternal && calendarDays >= 14 ? 1 : 0
  if (!maternal)
    step(
      '同じ月の14日要件',
      '開始と終了の翌日が同じ月なら14日以上の育休で月額が免除されます。今回の休業は' +
        calendarDays +
        '日です。',
      ...pensionRefs,
      'employeeRules.25_2.5',
      'healthRules.135.4',
      ...splitRefs,
    )
  const start = fromDay.slice(0, 7)
  const end = lastDay(first(fromDay), count).slice(0, 7)
  return result(
    'calculated',
    '免除対象は' + count + 'か月分',
    count
      ? start + (count > 1 ? '〜' + end : '') + '月分の健康保険・厚生年金保険料です。'
      : maternal
        ? '産前産後休業で月末を含む月がありません。'
        : '月末を含まず、同月内の14日にも届きません。',
    { count, calendarDays },
  )
}
const leavepremium = rule({
  id: 'leavepremium',
  area: insurance,
  name: '育休中の月額保険料の免除',
  question: '育児休業中の社会保険料は何か月免除？',
  primary: 'health.159.1',
  reading: [g.monthly],
  scope: single + '標準報酬月額の保険料だけを確認します。',
  fields: premiumFields(),
  incompleteReview: premiumCheck.hold,
  run({ fromDay, throughDay, applicability }, step) {
    if (applicability === 'review') return premiumCheck.stop(step)
    return monthPremium(fromDay, throughDay, false, step)
  },
})
const leavebonus = rule({
  id: 'leavebonus',
  area: insurance,
  name: '育休中の賞与保険料の免除',
  question: '育児休業を取るとボーナスの保険料も免除？',
  primary: 'employeePension.81_2.1',
  reading: [g.monthly],
  scope: single + '賞与を支払う月ごとに確認します。',
  fields: { ...premiumFields(), bonusDay: date('賞与の支払日') },
  incompleteReview: premiumCheck.hold,
  run({ fromDay, throughDay, bonusDay, applicability }, step) {
    if (applicability === 'review') return premiumCheck.stop(step)
    if (![fromDay, throughDay, bonusDay].every(civilRange)) return review(badRange)
    if (throughDay < fromDay) return backwards()
    if (fromDay < '2022-10-01') return review('旧制度の適用を確認してください。')
    const oneMonth = lastDay(fromDay, 1)
    const end = monthEnd(bonusDay)
    const covers = fromDay <= end && end <= throughDay
    const longer = throughDay > oneMonth
    step('賞与月の末日', show(end) + (covers ? 'は育休中です。' : 'は育休中ではありません。'), ...pensionRefs)
    step(
      '連続して1か月を超えるか',
      show(oneMonth) + 'までで暦の1か月。賞与の免除には、その日を超える育休が必要です。',
      ...pensionRefs,
      ...splitRefs,
      'civil.143.1',
      'civil.143.2',
    )
    const ok = covers && longer
    return result(
      ok ? 'met' : 'unmet',
      ok ? '賞与保険料は免除の対象です' : '賞与保険料は免除の対象外です',
      !covers
        ? '賞与月の末日を含みません。'
        : !longer
          ? '連続した期間が1か月以下です。'
          : '賞与月の末日を含み、連続して1か月を超えます。',
      { end, oneMonth },
    )
  },
})
const motherCheck = gate(
  '健康保険・厚生年金における産前産後休業の開始日と終了日、事業主の申出を確認してください。',
  ...birthRefs,
)
const motherpremium = rule({
  id: 'motherpremium',
  area: insurance,
  name: '産休中の保険料の免除',
  question: '産前産後休業の健康保険・厚生年金は何か月免除？',
  primary: 'health.159_3.1',
  reading: [g.birthPremium],
  scope:
    '会社員の産前産後休業。保険の対象期間として届出する初日と最終日で計算します。国民年金の産前産後免除は別制度です。',
  fields: {
    fromDay: date('産前産後休業の対象初日'),
    throughDay: date('産前産後休業の対象最終日'),
    applicability: scope(
      '産前産後休業の条件',
      '会社員・事業主申出・対象の産休期間を確認済み',
      '届出や休業期間が未確認・他の制度',
    ),
  },
  incompleteReview: motherCheck.hold,
  run({ fromDay, throughDay, applicability }, step) {
    if (applicability === 'review') return motherCheck.stop(step)
    return monthPremium(fromDay, throughDay, true, step)
  },
})

const pensionCheck = gate(
  '他の子の養育や産休・育休、被保険者資格の変更、基準月の報酬の扱いは年金事務所へ確認してください。',
  'employeePension.26.1',
)
const carepension = rule({
  id: 'carepension',
  area: insurance,
  name: '養育期間の年金特例を遡れる月',
  question: '子の養育で標準報酬月額が下がった特例は何か月遡れる？',
  primary: 'employeePension.26.1',
  reading: [g.special],
  scope:
    '出生月から継続して養育。申出月より前の対象になり得る月だけを確認します。標準報酬月額が従前を下回る月の年金額計算に使う特例です。保険料の還付はありません。',
  fields: {
    born: date('子の生年月日'),
    applied: date('養育特例の申出日'),
    applicability: scope(
      '養育特例の条件',
      '出生から養育・厚生年金加入継続・従前額を確認・他の終了事由なし',
      '他の子・育休や産休の開始・資格変更等あり、従前額が不明',
    ),
  },
  incompleteReview: pensionCheck.hold,
  run({ born, applied, applicability }, step) {
    if (applicability === 'review') return pensionCheck.stop(step)
    if (![born, applied].every(civilRange)) return review(badRange)
    if (born > applied) return invalid('申出日は出生後の日付にしてください。', 'born', 'applied')
    const reached = lastDay(born, 36)
    const lower = dayAfter(lastDay(first(applied), -24))
    const start = lower > first(born) ? lower : first(born)
    const stop = first(dayAfter(reached)) < first(applied) ? first(dayAfter(reached)) : first(applied)
    const count = Math.max(0, monthId(stop) - monthId(start))
    step(
      '養育する期間',
      '3歳に達する日は' + show(reached) + '。その翌日が属する月の前月までが原則です。',
      'employeePension.26.1',
      ...ageRefs,
    )
    step(
      '遡及の範囲',
      '申出より前の分は' + lower.slice(0, 7) + '月分から申出の前月までの2年が上限です。',
      'employeePension.26.1',
    )
    return result(
      'calculated',
      '遡れるのは最大' + count + 'か月分',
      count
        ? start.slice(0, 7) +
            '〜' +
            dayAfter(stop, -1).slice(0, 7) +
            '月分のうち従前の標準報酬月額を下回る月だけが対象です。'
        : '申出月より前で遡れる月はありません。申出月以後の対象は別に確認します。',
      { reached, count },
    )
  },
})
export const parentBenefitsRules = [
  benefitqual,
  benefitend,
  benefitdays,
  childwork,
  birthwork,
  carework,
  leavepay,
  birthpay,
  supportpay,
  carepay,
  shortpay,
  benefitfree,
  leavefile,
  carefile,
  leavepremium,
  leavebonus,
  motherpremium,
  carepension,
]
