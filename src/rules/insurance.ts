import { choice, date, integer, invalid, result, review, rule, scope, type StepFn } from '../engine.ts'
import { civilRange, dayAfter, displayDate, lastDay, weekday } from './dates.ts'
import { holidayOn } from './holidays.ts'

export const insuranceGuides = {
  future: {
    title: '日本年金機構「国民年金保険料の2年前納制度」年度別の月額',
    url: 'https://www.nenkin.go.jp/service/kokunen/hokenryo/ninenzenno.html',
  },
  cat: {
    title: '日本年金機構「国民年金に加入するための手続き」',
    url: 'https://www.nenkin.go.jp/service/kokunen/kanyu/20140710-04.html',
  },
  m70: {
    title: '日本年金機構「適用事業所と被保険者」',
    url: 'https://www.nenkin.go.jp/service/kounen/tekiyo/jigyosho/20150518.html',
  },
  nen: {
    title: '日本年金機構「老齢基礎年金の受給要件・支給開始時期・年金額」',
    url: 'https://www.nenkin.go.jp/service/jukyu/seido/roureinenkin/jukyu-yoken/20150401-02.html',
  },
  employee: {
    title: '日本年金機構「老齢厚生年金の受給要件・支給開始時期・年金額」',
    url: 'https://www.nenkin.go.jp/service/jukyu/seido/roureinenkin/jukyu-yoken/20140421-01.html',
  },
  start: {
    title: '日本年金機構「老齢年金の請求手続きの流れ」',
    url: 'https://www.nenkin.go.jp/service/jukyu/tetsuduki/rourei/seikyu/gaiyou.html',
  },
  day: {
    title: '日本年金機構「年金はいつ支払われますか」',
    url: 'https://www.nenkin.go.jp/section/faq/jukyu/uketori/uketori/shiharaiduki/20140421-01.html',
  },
  payment: {
    title: '日本年金機構「国民年金保険料」',
    url: 'https://www.nenkin.go.jp/service/kokunen/hokenryo/hokenryo.html',
  },
  em: {
    title: '徳島労働局「雇用保険の加入手続き」',
    url: 'https://jsite.mhlw.go.jp/tokushima-roudoukyoku/newpage_02059.html',
  },
  basis: {
    title: 'ハローワーク「基本手当について」',
    url: 'https://www.hellowork.mhlw.go.jp/insurance/insurance_basicbenefit.html',
  },
  days: {
    title: 'ハローワーク「基本手当の所定給付日数」',
    url: 'https://www.hellowork.mhlw.go.jp/insurance/insurance_benefitdays.html',
  },
  wait: {
    title: 'ハローワーク「雇用保険についてのよくあるご質問」',
    url: 'https://www.hellowork.mhlw.go.jp/help/question05.html',
  },
  senior: {
    title: '大分労働局「高年齢求職者給付金のご案内」',
    url: 'https://jsite.mhlw.go.jp/oita-roudoukyoku/content/contents/001051200.pdf#page=2',
  },
}
const g = insuranceGuides
const pension = '年金'
const job = '雇用保険'
const age = integer(
  '現在の満年齢',
  '歳',
  0,
  130,
  '年齢到達日の境界では、年齢を公的な記録で確認してください。',
)
function gate(detail: string, ...refs: [string, ...string[]]) {
  const reason = '標準の適用条件を確認できません。'
  return {
    hold: ({ applicability }: { applicability?: string }) =>
      applicability === 'review' ? { reason, detail, refs } : undefined,
    stop(step: StepFn) {
      step('適用範囲', reason, ...refs)
      return review(detail)
    },
  }
}
const domestic = gate(
  '厚生年金加入者の区分、海外居住、任意加入、扶養認定や適用除外は年金事務所に確認してください。',
  'pension.7.1',
  'pension.7.2',
)
const national = rule({
  id: 'national',
  area: pension,
  name: '国民年金の加入区分',
  question: '国内で国民年金の第1号・第3号になる年齢と区分は？',
  primary: 'pension.7.1',
  reading: [g.cat],
  scope:
    '日本に住所があり、厚生年金に加入せず、法定の除外もない方の第1号・第3号への強制加入だけを確認します。扶養認定は別に必要です。',
  fields: {
    age,
    applicability: choice('厚生年金の加入と扶養', {
      own: '国内で本人は厚生年金未加入・第3号の扶養なし',
      spouse: '国内で第2号の被扶養配偶者と確認済み',
      review: '厚生年金加入・海外・適用除外・不明',
    }),
  },
  incompleteReview: domestic.hold,
  run({ age, applicability }, step) {
    if (applicability === 'review') return domestic.stop(step)
    const included = age >= 20 && age < 60
    const category = included ? (applicability === 'spouse' ? 3 : 1) : 0
    step(
      '20歳から60歳未満',
      `満${age}歳は第1号・第3号の年齢範囲${included ? '内' : '外'}です。`,
      'pension.7.1',
    )
    if (included)
      step(
        '加入区分',
        category === 3 ? '第2号被保険者の被扶養配偶者です。' : '第2号・第3号のどちらにも該当しません。',
        'pension.7.1',
        'pension.7.2',
      )
    return result(
      'calculated',
      included ? `国民年金の第${category}号に該当します` : '第1号・第3号の強制加入年齢の範囲外です',
      category === 1
        ? '第1号は原則、自分で保険料を納めます。学生納付特例や免除の可否は別に確認してください。'
        : category === 3
          ? '第3号の届出は配偶者の勤務先を通して行います。'
          : '厚生年金の加入や60歳以降の任意加入は別に判定します。',
      { category },
    )
  },
})
const permanent = gate(
  '短時間労働者の所定時間・日数や事業所の適用、期間の定めなどを確認してください。70歳以上の高齢任意加入も別の取扱いです。',
  'employeePension.9.1',
  'employeePension.12.1',
)
const kosei = rule({
  id: 'kosei',
  area: pension,
  name: '厚生年金の加入年齢',
  question: '常用の従業員が厚生年金に加入するのは何歳まで？',
  primary: 'employeePension.9.1',
  reading: [g.m70],
  scope:
    '厚生年金の適用事業所で常用される通常の従業員で、法定の適用除外がない場合の70歳未満の要件です。健康保険は別制度です。',
  fields: {
    age,
    applicability: scope('勤務と事業所', '適用事業所の通常の常用従業員', '短時間・臨時・任意加入・不明'),
  },
  incompleteReview: permanent.hold,
  run({ age, applicability }, step) {
    if (applicability === 'review') return permanent.stop(step)
    const member = age < 70
    step(
      '年齢の上限',
      `満${age}歳は70歳${member ? '未満' : '以上'}です。`,
      'employeePension.9.1',
      'employeePension.12.1',
    )
    return result(
      'calculated',
      member ? '原則、厚生年金の加入対象です' : '70歳未満の強制加入の範囲外です',
      member
        ? '20歳未満でも年齢の要件を満たします。'
        : '70歳以上の届出や高齢任意加入は年金事務所で確認してください。',
      { member: Number(member) },
    )
  },
})
const qualified = integer(
  '確認済みの受給資格期間',
  'か月',
  0,
  1440,
  '年金記録の通算月数です。未納の月は足しません。',
)
const normalPension = gate(
  '繰上げ・繰下げ、特別支給、合算対象期間、旧制度や海外期間などがある場合は年金事務所で記録を確認してください。',
  'pension.5.1',
  'pension.5.2',
  'pension.26.1',
)
function eligibility(years: number, months: number, step: StepFn, covered?: number) {
  const extra = covered !== undefined
  const ref = extra ? 'employeePension.42.1' : 'pension.26.1'
  const oldEnough = years >= 65
  const longEnough = months >= 120
  const employee = covered === undefined || covered >= 1
  step('原則の年齢', `${years}歳は65歳${oldEnough ? '以上' : '未満'}です。`, ref)
  step(
    '受給資格期間',
    `10年は120か月です。確認した${months}か月は${longEnough ? '要件を満たします。' : '期間が足りません。'}`,
    ref,
    'pension.5.1',
    'pension.5.2',
  )
  if (extra) step('厚生年金の期間', `被保険者期間は${covered}か月です。`, 'employeePension.42.1')
  const ok = oldEnough && longEnough && employee
  const gaps = [
    !oldEnough ? '65歳' : null,
    !longEnough ? '受給資格期間10年' : null,
    !employee ? '厚生年金の加入期間' : null,
  ].filter(Boolean)
  const benefits = extra ? '老齢厚生年金' : '老齢基礎年金'
  return result(
    ok ? 'met' : 'unmet',
    ok ? benefits + 'の年齢・期間の要件を満たします' : gaps.join('・') + 'の要件に届きません',
    '原則の開始年齢と期間だけの確認です。年金額、支給停止、請求の状況は別に確認してください。',
    {
      remainingYears: Math.max(0, 65 - years),
      remainingMonths: Math.max(0, 120 - months),
      ...(extra ? { employeePeriod: Number(employee) } : {}),
    },
  )
}
const record = scope(
  '年金記録と受給方法',
  '納付済み・免除の記録あり、原則の65歳開始',
  '繰上げ・特別支給・期間の特例・不明',
)
const pensionbase = rule({
  id: 'pensionbase',
  area: pension,
  name: '老齢基礎年金の受給要件',
  question: '老齢基礎年金を受ける年齢と期間の条件は？',
  primary: 'pension.26.1',
  reading: [g.nen],
  scope:
    '国民年金法26条の対象となる納付済み又は免除期間があり、通常の受給資格期間を確認済みとした場合の原則です。年金額は計算しません。',
  fields: { age, qualified, applicability: record },
  incompleteReview: normalPension.hold,
  run({ age, qualified, applicability }, step) {
    if (applicability === 'review') return normalPension.stop(step)
    if (qualified === 0)
      return invalid('期間ありと0か月は同時に指定できません。', 'qualified', 'applicability')
    if (qualified > age * 12 + 11) return invalid('受給資格期間が年齢を超えています。', 'qualified', 'age')
    return eligibility(age, qualified, step)
  },
})
const employeeMonths = integer(
  '厚生年金の被保険者期間',
  'か月',
  0,
  1440,
  '合算済みの受給資格期間と重なる月を、二重に足すことはありません。',
)
const pensionwork = rule({
  id: 'pensionwork',
  area: pension,
  name: '老齢厚生年金の受給要件',
  question: '老齢厚生年金は何歳でどのくらいの加入期間が必要？',
  primary: 'employeePension.42.1',
  reading: [g.employee, g.nen],
  scope:
    '原則65歳からの老齢厚生年金について、年齢、確認済みの受給資格期間と厚生年金に加入した期間の有無を確かめます。特別支給、在職中の支給停止は対象外です。',
  fields: { age, qualified, employeeMonths, applicability: record },
  incompleteReview: normalPension.hold,
  run({ age, qualified, employeeMonths, applicability }, step) {
    if (applicability === 'review') return normalPension.stop(step)
    if (qualified === 0)
      return invalid('期間ありと0か月は同時に指定できません。', 'qualified', 'applicability')
    if (Math.max(qualified, employeeMonths) > age * 12 + 11)
      return invalid('年金記録の期間が年齢を超えています。', 'age', 'qualified', 'employeeMonths')
    return eligibility(age, qualified, step, employeeMonths)
  },
})
const first = (date: string) => date.slice(0, 7) + '-01'
const monthAfter = (date: string, months = 1) => dayAfter(lastDay(first(date), months))
const onset = gate(
  '繰上げ・繰下げや65歳以後に受給資格を満たす場合は開始月が変わります。年金事務所で受給権の発生日を確認してください。',
  'pension.18.1',
  'pension.26.1',
)
const pensionstart = rule({
  id: 'pensionstart',
  area: pension,
  name: '年金の最初の対象月',
  question: '65歳になると老齢基礎年金は何月分から始まる？',
  primary: 'pension.18.1',
  reading: [g.start, g.nen],
  scope:
    '65歳到達時に受給資格を満たし、その時点から受け取る場合です。将来は基準日の規定を当てはめた試算です。実際の初回入金は審査の時期で変わります。',
  fields: {
    born: date('生年月日'),
    applicability: scope(
      '受給開始の前提',
      '65歳到達時に要件を満たし、そのまま受給',
      '繰上げ・繰下げ・資格未確認',
    ),
  },
  incompleteReview: onset.hold,
  run({ born, applicability }, step) {
    if (applicability === 'review') return onset.stop(step)
    if (!civilRange(born) || born < '1953-01-02' || born > '2135-12-31')
      return review('65歳到達が2018年から2200年までの範囲を扱います。')
    const reached = lastDay(born, 65 * 12)
    const start = monthAfter(reached)
    step(
      '65歳に達する日',
      displayDate(born) + '生まれの場合、' + displayDate(reached) + 'の終了時に65歳に達します。',
      'age.body.1',
      'age.body.2',
      'civil.143.1',
      'civil.143.2',
      'pension.26.1',
    )
    step('最初に支給対象となる月', '受給権が生じる月の翌月分からです。', 'pension.18.1')
    return result(
      'calculated',
      displayDate(start).replace(/1日$/, '') + '分から対象です',
      '1日生まれでは年齢到達日が前月の末日になります。最初の振込日はこの計算だけでは決まりません。',
      { reached, startMonth: start.slice(0, 7) },
    )
  },
})
const coveredDay = date('対象月に含まれる日', 'その月の日付を1日選びます。日付のうち年と月だけを使います。')
function shiftOpen(value: string, dir: 1 | -1) {
  for (let date = value; ; date = dayAfter(date, dir)) {
    const h = holidayOn(date)
    if (h === undefined) return
    if (weekday(date) % 6 !== 0 && !h && !/-(12-31|01-0[123])$/.test(date)) return date
  }
}
const timeLimit = '土日・祝日と年末年始を調整できる2022〜2027年の範囲で確認してください。'
const regular = gate(
  '初回、変更後、権利消滅時や支給停止分は通常の入金予定と異なることがあります。',
  'pension.18.2',
  'pension.18.3',
)
const pensionpay = rule({
  id: 'pensionpay',
  area: pension,
  name: '年金の定期振込日',
  question: 'この月の分の年金はいつ振り込まれる？',
  primary: 'pension.18.3',
  reading: [g.day, g.start],
  scope:
    '老齢基礎年金の通常の支払。対象月以後の最初の支払期の15日を土日・祝日で調整します。初回入金や金融機関独自の休業は対象外です。',
  fields: {
    coveredDay,
    applicability: scope('支払いの種類', '受給中の通常の定期払い', '初回・変更・支給停止など'),
  },
  incompleteReview: regular.hold,
  run({ coveredDay, applicability }, step) {
    if (applicability === 'review') return regular.stop(step)
    if (!civilRange(coveredDay)) return review(timeLimit)
    const month = Number(coveredDay.slice(5, 7))
    const nominal = dayAfter(monthAfter(coveredDay, month % 2 === 1 ? 1 : 2), 14)
    const paidOn = shiftOpen(nominal, -1)
    if (!paidOn) return review(timeLimit)
    step('前月までの分を偶数月に支払い', `${month}月分は${displayDate(nominal)}が原則です。`, 'pension.18.3')
    step(
      '前の営業日に繰上げ',
      paidOn === nominal ? '15日は平日です。' : '金融機関の休業日に当たり、直前の平日に繰り上げます。',
      'pension.18.3',
      'holiday.2.1',
      'holiday.3.1',
      'holiday.3.2',
      'holiday.3.3',
    )
    return result(
      'calculated',
      displayDate(paidOn) + 'が通常の振込予定日です',
      '日本年金機構の定期払いの案内に従い、原則15日を調整しています。初回振込は個別に確認してください。',
      { nominal, paidOn },
    )
  },
})
const deadline = gate('前納・口座振替の振替日、追納や免除中の手続期限はそれぞれ異なります。', 'pension.91.1')
const pensiondue = rule({
  id: 'pensiondue',
  area: pension,
  name: '国民年金の納付期限',
  question: 'この月の国民年金保険料はいつまでに納める？',
  primary: 'pension.91.1',
  reading: [g.payment],
  scope:
    '第1号の通常の毎月納付。対象月の翌月末が土日・祝日、年末年始なら次の金融機関の営業日に調整します。特例や臨時休業は扱いません。',
  fields: {
    coveredDay,
    applicability: scope('納付方法', '第1号の通常の毎月納付', '前納・口座振替の振替日・追納・不明'),
  },
  incompleteReview: deadline.hold,
  run({ coveredDay, applicability }, step) {
    if (applicability === 'review') return deadline.stop(step)
    if (!civilRange(coveredDay)) return review(timeLimit)
    const nominal = lastDay(first(coveredDay), 2)
    const due = shiftOpen(nominal, 1)
    if (!due) return review(timeLimit)
    step(
      '対象月の翌月末',
      coveredDay.slice(0, 7) + '月分の原則の期限は' + displayDate(nominal) + 'です。',
      'pension.91.1',
    )
    step(
      '金融機関の営業日',
      nominal === due
        ? '翌月末は営業日です。'
        : '日本年金機構の案内に従い、金融機関の休業日を飛ばして次の営業日に送ります。',
      'pension.91.1',
      'holiday.2.1',
      'holiday.3.1',
      'holiday.3.2',
      'holiday.3.3',
    )
    return result(
      'calculated',
      displayDate(due) + 'が納付期限です',
      '時効や過年度分の追納期限とは異なります。',
      { nominal, due },
    )
  },
})
const feeScope = gate(
  '免除、納付猶予、基金への加入、前納、割引や別年度の保険料は別に確認してください。',
  'pension.87.3',
  'pension.87_2.1',
)
const pensionfee = rule({
  id: 'pensionfee',
  area: pension,
  name: '国民年金の保険料',
  question: '国民年金の月額と1年分の保険料はいくら？',
  primary: 'pension.87.3',
  reading: [g.payment, g.future],
  scope:
    '2026・2027年度に第1号が全額を毎月納める場合です。12か月分は同じ条件で1年納めた場合の合計です。前納割引は含めません。',
  fields: {
    fiscal: choice('対象年度', { fy26: '2026年度（令和8年度）', fy27: '2027年度（令和9年度）' }),
    applicability: choice('第1号の納付条件', {
      standard: '全額納付・付加保険料なし',
      extra: '全額納付・付加保険料を申出済み',
      review: '免除・前納・対象年度外・不明',
    }),
  },
  incompleteReview: feeScope.hold,
  run({ fiscal, applicability }, step) {
    if (applicability === 'review') return feeScope.stop(step)
    const rate = fiscal === 'fy26' ? 1054 : 1076
    const before = (17000 * rate) / 1000
    const base = Math.floor((before + 5) / 10) * 10
    const add = applicability === 'extra' ? 400 : 0
    const monthly = base + add
    step(
      '年度別の改定',
      `17,000円 × ${rate / 1000} = ${before.toLocaleString('ja-JP')}円。`,
      'pension.87.3',
      fiscal === 'fy26' ? 'pensionRate.2.1' : 'pensionRate.2.2',
    )
    step(
      '10円単位の丸め',
      `5円未満は切り捨て、5円以上は切り上げて${base.toLocaleString('ja-JP')}円です。`,
      'pension.87.3',
    )
    step(
      '付加保険料',
      add ? '申出済みとして月400円を加えます。' : '付加保険料は加えません。',
      'pension.87_2.1',
    )
    return result(
      'calculated',
      `月額${monthly.toLocaleString('ja-JP')}円です`,
      `同じ条件で12か月納めると${(monthly * 12).toLocaleString('ja-JP')}円です。前納額とは区別してください。`,
      { base, add, monthly, annual: monthly * 12 },
    )
  },
})
const covered = gate(
  '学生、季節雇用、日雇い、複数事業所の合算申出などの適用は、契約と雇用実態をハローワークで確認してください。',
  'employment.5.1',
  'employment.6.1',
)
const jobcover = rule({
  id: 'jobcover',
  area: job,
  name: '雇用保険の加入条件',
  question: '雇用保険に入る労働時間と雇用見込みの条件は？',
  primary: 'employment.6.1',
  reading: [g.em],
  scope:
    '基準日現在、適用事業で働く通常の労働者の2条件を確認します。学生、日雇い、季節、過去の雇用実績による例外、複数事業所の特例は別です。',
  fields: {
    weekly: integer('週の所定労働時間', '分', 0, 10080, '実績や残業を除く所定時間。20時間なら1,200分です。'),
    prospect: integer(
      '継続雇用の見込み',
      '日',
      0,
      36500,
      '同じ事業主のもとで、更新の見込みも含めます。無期など31日以上が確実なら31日で判定できます。',
    ),
    applicability: scope('働き方', '適用事業の通常の労働者・特例なし', '学生・日雇い・複数事業所・不明'),
  },
  incompleteReview: covered.hold,
  run({ weekly, prospect, applicability }, step) {
    if (applicability === 'review') return covered.stop(step)
    const enough = weekly >= 1200
    const continuing = prospect >= 31
    step('週20時間の基準', `週${weekly}分は1,200分${enough ? '以上' : '未満'}です。`, 'employment.6.1')
    step('31日の継続見込み', `${prospect}日は31日${continuing ? '以上' : '未満'}です。`, 'employment.6.1')
    return result(
      enough && continuing ? 'met' : 'unmet',
      enough && continuing ? '雇用保険の加入の2条件を満たします' : '雇用保険の加入の2条件がそろいません',
      '週の所定労働時間と雇用見込みを同じ勤務先で確認します。',
      { hoursMet: Number(enough), daysMet: Number(continuing) },
    )
  },
})
const unit = gate(
  '離職日から区切った1か月ごとに確認します。端数期間や除外期間、80時間基準を使えるか不明の場合は個別に確認してください。',
  'employment.14.1',
  'employment.14.2',
  'employment.14.3',
)
const jobmonth = rule({
  id: 'jobmonth',
  area: job,
  name: '被保険者期間の1か月',
  question: '雇用保険の被保険者期間に1か月として数えられる？',
  primary: 'employment.14.1',
  reading: [g.basis],
  scope:
    '離職日から遡って区切った完全な1か月で、賃金支払基礎日数・時間が確定している場合です。80時間の基準は11日基準で必要な月数に足りないときだけ使います。',
  fields: {
    paidDays: integer('賃金支払基礎日数', '日', 0, 31),
    paidMinutes: integer('賃金支払基礎時間', '分', 0, 44640, '80時間は4,800分です。'),
    applicability: choice('月数の算定方法', {
      ordinary: '完全な1か月・まず11日で集計',
      fallback: '11日基準で必要月数に不足し再計算',
      review: '端数期間・対象期間に例外・不明',
    }),
  },
  incompleteReview: unit.hold,
  run({ paidDays, paidMinutes, applicability }, step) {
    if (applicability === 'review') return unit.stop(step)
    if (paidMinutes > paidDays * 1440)
      return invalid('申告した日数に対して基礎時間が長すぎます。', 'paidDays', 'paidMinutes')
    const days = paidDays >= 11
    const hours = applicability === 'fallback' && paidMinutes >= 4800
    step(
      '11日基準',
      `賃金支払基礎日数は${paidDays}日で、11日${days ? '以上' : '未満'}です。`,
      'employment.14.1',
    )
    step(
      '必要月数が不足する場合の再計算',
      applicability === 'fallback'
        ? `${paidMinutes}分は80時間${hours ? '以上' : '未満'}です。`
        : '通常集計では80時間の基準をまだ使いません。',
      'employment.14.3',
    )
    return result(
      days || hours ? 'met' : 'unmet',
      days || hours ? '1か月に数えます' : 'この集計では1か月に数えません',
      '離職日から区切った完全な1か月の判定です。半月の取扱いや受給資格全体は別に確認します。',
      { months: Number(days || hours) },
    )
  },
})
const unemployed = gate(
  '離職理由、求職の意思と能力、65歳以上、算定期間の延長、月数の数え方に疑問がある場合はハローワークで確認してください。',
  'employment.4.3',
  'employment.13.1',
  'employment.13.2',
  'employment.14.1',
)
const jobqual = rule({
  id: 'jobqual',
  area: job,
  name: '失業給付の受給資格期間',
  question: '失業保険の基本手当には雇用保険が何か月必要？',
  primary: 'employment.13.1',
  reading: [g.basis],
  scope:
    '65歳未満で失業の要件を満たし、算定対象期間の延長や除外を処理した場合の月数だけを確認します。離職理由の認定と実際の給付は別です。',
  fields: {
    recentTwo: integer(
      '離職前2年の被保険者期間',
      'か月',
      0,
      24,
      '雇用期間そのものではありません。算定済み月数に0.5か月の端数があれば、合算後に切り捨てた月数です。',
    ),
    recentOne: integer('うち離職前1年の被保険者期間', 'か月', 0, 12, '直近1年分も、合算後の満月数です。'),
    applicability: choice('確認済みの離職区分', {
      ordinary: '失業の要件を満たす一般の離職',
      special: '特定受給資格者・特定理由離職者に該当',
      review: '離職理由の認定前・65歳以上・不明',
    }),
  },
  incompleteReview: unemployed.hold,
  run({ recentTwo, recentOne, applicability }, step) {
    if (applicability === 'review') return unemployed.stop(step)
    if (recentOne > recentTwo || recentTwo - recentOne > 12)
      return invalid('直近1年分を含む2年間の内訳を確認してください。', 'recentOne', 'recentTwo')
    const full = recentTwo >= 12
    const reduced = applicability === 'special' && recentOne >= 6
    step(
      '原則は2年で12か月',
      `離職前2年間で${recentTwo}か月です。`,
      'employment.13.1',
      'employment.14.1',
      'employment.14.3',
    )
    if (applicability === 'special' && !full)
      step(
        '特定の離職者の要件',
        `離職前1年間で${recentOne}か月を6か月と比べます。`,
        'employment.13.2',
        'employment.13.3',
      )
    return result(
      full || reduced ? 'met' : 'unmet',
      full || reduced ? '基本手当の月数要件を満たします' : '基本手当の月数要件に届きません',
      '働く意思と能力、離職理由、求職申込みや待期の確認が別に必要です。',
      {
        required: full || applicability === 'ordinary' ? 12 : 6,
        months: full || applicability === 'ordinary' ? recentTwo : recentOne,
      },
    )
  },
})
const jobwait = rule({
  id: 'jobwait',
  area: job,
  name: '基本手当の待期',
  question: '失業保険の7日間の待期は終わった？',
  primary: 'employment.21.1',
  reading: [g.wait],
  scope:
    '離職後、最初にハローワークで求職を申し込んだ日から通算した失業日数を使い、各日の終了時に確認します。給付制限期間や振込日は別です。',
  fields: {
    idle: integer(
      '求職申込日以降の失業日数',
      '日',
      0,
      1461,
      '求職申込日も対象なら数えます。就職していた日は含めません。',
    ),
  },
  run({ idle }, step) {
    const remaining = Math.max(0, 7 - idle)
    step('待期の日数', `申込み以後の通算${idle}日を7日と比較します。`, 'employment.21.1')
    return result(
      remaining === 0 ? 'met' : 'unmet',
      remaining === 0 ? '7日間の待期を満了しています' : `待期の満了まであと${remaining}日です`,
      '待期中の7日分には基本手当が出ません。自己都合などの給付制限、失業認定や振込日は別に確認してください。',
      { remaining },
    )
  },
})
const duration = gate(
  '受給資格や離職区分、特定理由離職者への特例、算定基礎期間についてハローワークで確認してください。65歳以上の離職は別の給付です。',
  'employment.22.1',
  'employment.22.2',
  'employment.23.1',
  'employment.37_2.1',
)
const separation = integer('離職時の年齢', '歳', 0, 130, '離職日における法令上の満年齢です。')
const jobdays = rule({
  id: 'jobdays',
  area: job,
  name: '基本手当の所定給付日数',
  question: '失業保険の基本手当は最大何日分？',
  primary: 'employment.22.1',
  reading: [g.days],
  scope:
    '65歳未満の受給資格者の離職時年齢と算定基礎期間の満年数を使います。離職理由・就職困難者の認定、延長給付、実際に受給できる期間は扱いません。',
  fields: {
    separation,
    earnedYears: integer('算定基礎期間の満年数', '年', 0, 65, '1年未満は0年、9年11か月は9年です。'),
    applicability: choice('受給資格と給付日数の区分', {
      ordinary: '受給資格あり・一般の区分',
      special: '特定受給資格者で就職困難者には該当しない',
      difficulty: '就職困難者と確認済み',
      review: '離職区分未確認・特例あり・65歳以上',
    }),
  },
  inputRefs({ applicability }) {
    if (applicability === 'difficulty') return ['employment.22.2', 'employment.22.3']
    if (applicability === 'special') return ['employment.23.1', 'employment.22.1', 'employment.22.3']
    if (applicability === 'ordinary') return ['employment.22.1', 'employment.22.3']
    return ['employment.22.1', 'employment.22.2', 'employment.23.1', 'employment.22.3']
  },
  incompleteReview: duration.hold,
  run({ separation, earnedYears, applicability }, step) {
    if (applicability === 'review' || separation >= 65) return duration.stop(step)
    if (earnedYears > separation)
      return invalid('算定基礎期間が離職時年齢を超えています。', 'earnedYears', 'separation')
    if (separation < 15 || separation - earnedYears < 14)
      return review('通常の就業年齢を下回る期間があるため、算定基礎期間を確認してください。')
    const column = earnedYears < 1 ? 0 : earnedYears < 5 ? 1 : earnedYears < 10 ? 2 : earnedYears < 20 ? 3 : 4
    const row = separation < 30 ? 0 : separation < 35 ? 1 : separation < 45 ? 2 : separation < 60 ? 3 : 4
    step(
      '年齢と通算期間',
      `離職時は${separation}歳、算定基礎期間は満${earnedYears}年です。`,
      'employment.22.3',
    )
    let days: number
    if (applicability === 'difficulty') {
      days = earnedYears < 1 ? 150 : separation < 45 ? 300 : 360
      step('就職困難者の区分', `1年の区切りと45歳の境界で${days}日です。`, 'employment.22.2')
    } else if (applicability === 'special') {
      const table = [
        [90, 90, 120, 180, 180],
        [90, 120, 180, 210, 240],
        [90, 150, 180, 240, 270],
        [90, 180, 240, 270, 330],
        [90, 150, 180, 210, 240],
      ]
      days = table[row][column]
      step(
        '特定受給資格者',
        `年齢と期間に対応する給付日数は${days}日です。`,
        'employment.23.1',
        'employment.22.1',
      )
    } else {
      days = earnedYears >= 20 ? 150 : earnedYears >= 10 ? 120 : 90
      step('一般の区分', `10年と20年の区切りで${days}日です。`, 'employment.22.1')
    }
    return result(
      'calculated',
      `所定給付日数は${days}日です`,
      '受給期間内で失業認定を受けた場合の上限です。この日数の支給を保証するものではありません。',
      { days },
    )
  },
})
const senior = gate(
  '65歳以上の離職で失業・受給資格が確認でき、給付の期限までの日数が分かる場合に扱います。',
  'employment.37_2.1',
  'employment.37_3.1',
  'employment.37_4.1',
)
const jobsenior = rule({
  id: 'jobsenior',
  area: job,
  name: '高年齢求職者給付金',
  question: '65歳以上で離職したときの一時金は基本手当の何日分？',
  primary: 'employment.37_4.1',
  reading: [g.senior],
  scope:
    '高年齢被保険者で離職前1年に通算6か月以上などの受給資格を確認済みの方について、一時金の算定日数を確認します。日額の決定は対象外です。',
  fields: {
    seniorMonths: integer('算定基礎期間の満月数', 'か月', 6, 1200),
    daysLeft: integer('認定日から受給期限までの日数', '日', 1, 366, '認定日と受給期限の両方を含めます。'),
    applicability: scope(
      '受給資格',
      '65歳以上で離職・受給資格と認定を確認済み',
      '65歳未満・求職前・期間や資格が不明',
    ),
  },
  incompleteReview: senior.hold,
  run({ seniorMonths, daysLeft, applicability }, step) {
    if (applicability === 'review') return senior.stop(step)
    const maximum = seniorMonths >= 12 ? 50 : 30
    const days = Math.min(maximum, daysLeft)
    step(
      '算定基礎期間の区分',
      `${seniorMonths}か月は1年${seniorMonths >= 12 ? '以上' : '未満'}で、原則${maximum}日分です。`,
      'employment.37_2.1',
      'employment.37_3.1',
      'employment.37_4.1',
    )
    step(
      '受給期限による上限',
      `認定日から期限までの${daysLeft}日を超えられません。`,
      'employment.37_4.1',
      'employment.37_4.5',
    )
    return result(
      'calculated',
      `基本手当日額の${days}日分です`,
      '高年齢求職者給付金として一時金で支給されます。基本手当の日額は別に計算します。',
      { maximum, days },
    )
  },
})
export const insuranceRules = [
  national,
  kosei,
  pensionbase,
  pensionwork,
  pensionstart,
  pensionpay,
  pensiondue,
  pensionfee,
  jobcover,
  jobmonth,
  jobqual,
  jobwait,
  jobdays,
  jobsenior,
]
