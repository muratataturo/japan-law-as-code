import { choice, date, integer, invalid, result, review, rule, scope, type StepFn } from '../engine.ts'
import { gate } from './applicability.ts'
import { dayAfter, displayDate, lastDay, weekday, civilRange } from './dates.ts'
import { holidayOn } from './holidays.ts'
import { yen } from './tax.ts'
export const medicalGuides = {
  sick: {
    title: '協会けんぽ「傷病手当金」',
    url: 'https://www.kyoukaikenpo.or.jp/benefit/injury_and_sickness_allowance/index.html',
  },
  maternity: {
    title: '協会けんぽ「出産手当金」',
    url: 'https://www.kyoukaikenpo.or.jp/benefit/childbirth/001/',
  },
  birth: {
    title: '協会けんぽ「出産育児一時金」',
    url: 'https://www.kyoukaikenpo.or.jp/benefit/childbirth/002/index.html',
  },
  extend: {
    title: '協会けんぽ「任意継続」',
    url: 'https://www.kyoukaikenpo.or.jp/benefit/voluntary_continuation/index.html',
  },
  nhi: {
    title: '厚生労働省「国民健康保険制度」加入・脱退の手続き',
    url: 'https://www.mhlw.go.jp/stf/newpage_21539.html',
  },
  nurse: {
    title: 'さいたま市「介護保険の第1号被保険者と第2号被保険者」',
    url: 'https://www.city.saitama.lg.jp/faq/001/002/003/p110223.html',
  },
  child: {
    title: 'こども家庭庁「児童手当制度のご案内」',
    url: 'https://www.cfa.go.jp/policies/kokoseido/jidouteate/annai/',
  },
  childFAQ: {
    title: 'こども家庭庁「児童手当Q&A」',
    url: 'https://www.cfa.go.jp/policies/kokoseido/jidouteate/faq/ippan/',
  },
  late: {
    title: '厚生労働省「後期高齢者の窓口負担割合の変更等」',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryouhoken/newpage_21060.html',
  },
  med: {
    title: '厚生労働省「医療費の窓口負担」',
    url: 'https://www.mhlw.go.jp/content/12400000/001416337.pdf#page=2',
  },
  local: {
    title: '横浜市「会社を退職して国民健康保険に加入したい」',
    url: 'https://www.city.yokohama.lg.jp/faq/kukyoku/kenko/hoken-nenkin/20211014092646834.html',
  },
  lateAge: {
    title: '世田谷区「後期高齢者医療の被保険者」',
    url: 'https://www.city.setagaya.lg.jp/02060/334.html',
  },
  grade: {
    title: '日本年金機構「標準報酬月額を確認しましょう」',
    url: 'https://www.nenkin.go.jp/service/learn/seidosetsumei.files/shinshakai2026.pdf#page=8',
  },
  rate: {
    title: '印西市「一部負担金の自己負担割合について」',
    url: 'https://www.city.inzai.lg.jp/0000019939.html',
  },
  limit: {
    title: '協会けんぽ「健康保険給付について」消滅時効の起算日',
    url: 'https://www.kyoukaikenpo.or.jp/faq/benefit/001/index.html',
  },
  closed: {
    title: '協会けんぽ滋賀支部「年末年始の業務について」令和8年12月',
    url: 'https://www.kyoukaikenpo.or.jp/shibu/shiga/news/r08_dec/1600.html',
  },
  childAge: {
    title: '世田谷区「児童手当のご案内」年齢別の手当額',
    url: 'https://www.city.setagaya.lg.jp/02413/18187.html',
  },
}
const g = medicalGuides
const health = '医療・介護'
const child = '子育て'
const month = (d: string) => d.slice(0, 7) + '-01'
const afterMonth = (d: string, n = 1) => dayAfter(lastDay(month(d), n))
const ym = (d: string) => d.slice(0, 4) + '年' + Number(d.slice(5, 7)) + '月'
const fiscalEnd = (d: string) => Number(d.slice(0, 4)) + (d.slice(5) > '03-31' ? 1 : 0) + '-03-31'
const years = integer('基準日の満年齢', '歳', 0, 130, '年齢の境界は公的な記録で確認してください。')
const firstMonth = date('対象月に含まれる日', '対象の月から1日選びます。年と月だけを使います。')
function yearsOutside(...dates: string[]) {
  return dates.some((d) => !civilRange(d))
}
const calendarHold = 'この計算の日付は1800〜2200年で確認します。対象期間は窓口にご確認ください。'

// Lower bound (inclusive) and the corresponding standard monthly amount, in yen.
// No social insurance premium is inferred. These are the Health Insurance Act bands.
const grades = [
  [0, 58000],
  [63000, 68000],
  [73000, 78000],
  [83000, 88000],
  [93000, 98000],
  [101000, 104000],
  [107000, 110000],
  [114000, 118000],
  [122000, 126000],
  [130000, 134000],
  [138000, 142000],
  [146000, 150000],
  [155000, 160000],
  [165000, 170000],
  [175000, 180000],
  [185000, 190000],
  [195000, 200000],
  [210000, 220000],
  [230000, 240000],
  [250000, 260000],
  [270000, 280000],
  [290000, 300000],
  [310000, 320000],
  [330000, 340000],
  [350000, 360000],
  [370000, 380000],
  [395000, 410000],
  [425000, 440000],
  [455000, 470000],
  [485000, 500000],
  [515000, 530000],
  [545000, 560000],
  [575000, 590000],
  [605000, 620000],
  [635000, 650000],
  [665000, 680000],
  [695000, 710000],
  [730000, 750000],
  [770000, 790000],
  [810000, 830000],
  [855000, 880000],
  [905000, 930000],
  [955000, 980000],
  [1005000, 1030000],
  [1055000, 1090000],
  [1115000, 1150000],
  [1175000, 1210000],
  [1235000, 1270000],
  [1295000, 1330000],
  [1355000, 1390000],
] as const
const gradeScope = gate(
  '現物給与などを含めた算定対象の報酬月額を勤務先に確認してください。厚生年金の等級表とは異なります。',
  'health.40.1',
)
const standardpay = rule({
  id: 'standardpay',
  area: health,
  name: '健康保険の標準報酬月額',
  question: '算定した報酬月額は健康保険の何等級？',
  primary: 'health.40.1',
  reading: [g.grade],
  scope:
    '健康保険の算定対象の報酬月額を等級表に当てはめます。給与明細からの算定、定時決定・随時改定の可否や厚生年金は含めません。',
  fields: {
    remuneration: integer(
      '算定した報酬月額',
      '円',
      0,
      1_000_000_000,
      '手取り額や基本給だけでなく、報酬月額として確認した値です。',
    ),
    applicability: scope(
      '対象の保険・金額',
      '健康保険の報酬月額を算定済み',
      '厚生年金・基本給しか分からない・未確認',
    ),
  },
  incompleteReview: gradeScope.hold,
  run({ remuneration, applicability }, step) {
    if (applicability === 'review') return gradeScope.stop(step)
    const i = grades.findLastIndex(([lower]) => remuneration >= lower)
    const [lower, standard] = grades[i]
    const next = grades[i + 1]?.[0]
    const range = (lower ? yen(lower) + '以上' : '') + (next ? yen(next) + '未満' : '')
    step('健康保険の等級表', yen(remuneration) + 'は' + range + 'の第' + (i + 1) + '級です。', 'health.40.1')
    return result(
      'calculated',
      `第${i + 1}級・標準報酬月額は${yen(standard)}です`,
      range + 'の区分です。保険料の額は加入先や地域等で異なります。',
      { grade: i + 1, standard },
    )
  },
})
const average = integer(
  '12か月の標準報酬月額の平均',
  '円',
  58_000,
  1_390_000,
  '支給開始月を含む直近の継続した12か月分。手取り・額面とは異なります。1円未満の端数が残る平均額は保険者にご確認ください。',
)
function allowance(avg: number, step: StepFn, forBirth = false) {
  const dailyBase = Math.floor((avg + 150) / 300) * 10
  const daily = Math.floor((2 * dailyBase + 1) / 3)
  const refs = forBirth ? ['health.102.2'] : []
  step(
    '標準報酬日額',
    yen(avg) + 'を30で割り、10円単位に四捨五入すると' + yen(dailyBase) + 'です。',
    'health.99.2',
    ...refs,
  )
  step(
    '1日分の手当金',
    yen(dailyBase) + 'の3分の2を1円単位に四捨五入し、' + yen(daily) + 'です。',
    'health.99.2',
    ...refs,
  )
  return { dailyBase, daily }
}
const sickScope = gate(
  '業務・通勤災害、途中の出勤、報酬との調整、加入12か月未満、資格喪失後や年金等との併給は保険者に確認してください。',
  'health.99.1',
  'health.99.2',
  'health.108.1',
  'health.103.1',
  'health.104.1',
)
const sick = rule({
  id: 'sick',
  area: health,
  name: '傷病手当金の待期と金額',
  question: '病気で続けて休んだ場合の傷病手当金は何日分、いくら？',
  primary: 'health.99.1',
  reading: [g.sick],
  scope:
    '健康保険本人の初回の連続休業。業務外の傷病による労務不能、同じ保険者で12か月以上、支給対象日は無報酬。中断、退職後、年金・出産手当金等との併給や通算上限にかかる場合を除きます。',
  fields: {
    absent: integer(
      '連続して働けなかった日数',
      '日',
      1,
      365,
      '初めの待期3日には有休や公休日も含めます。初回の連続休業1年分までを試算します。',
    ),
    average,
    applicability: scope(
      '健康保険本人の初回の休業',
      '業務外・連続休業・12か月以上加入・待期後の給与と併給なし',
      '労災・加入期間不足・給与あり・退職後・不明',
    ),
  },
  incompleteReview: sickScope.hold,
  run({ absent, average, applicability }, step) {
    if (applicability === 'review') return sickScope.stop(step)
    const days = Math.max(0, absent - 3)
    step(
      '連続3日の待期',
      `連続${absent}日から初めの3日を除くと、支給対象は${days}日です。`,
      'health.99.1',
      'health.99.4',
    )
    if (!days)
      return result(
        'unmet',
        '待期中のため支給対象日はありません',
        '4日目からが対象です。待期には公休日や有休も含められます。',
        { days, total: 0 },
      )
    const rate = allowance(average, step)
    const total = days * rate.daily
    step(
      '無報酬の期間',
      `${yen(rate.daily)} × ${days}日。給与等の調整がない前提です。`,
      'health.108.1',
      'health.103.1',
    )
    return result(
      'calculated',
      `傷病手当金は${days}日分で${yen(total)}です`,
      `1日${yen(rate.daily)}の試算です。同じ傷病では支給開始から通算1年6か月が限度です。`,
      { days, ...rate, total },
    )
  },
})

const matScope = gate(
  '実際に休んだ日、給与の支給、退職後の継続給付、加入12か月未満や傷病手当金との調整は保険者に確認してください。',
  'health.102.1',
  'health.102.2',
  'health.108.2',
  'health.103.1',
)
const maternity = rule({
  id: 'maternity',
  area: health,
  name: '出産手当金の期間と金額',
  question: '出産で仕事を休む場合、出産手当金は何日分、いくら？',
  primary: 'health.102.1',
  reading: [g.maternity],
  scope:
    '健康保険本人で支給要件を満たす出産。支給開始月まで12か月以上継続加入し、法定の全期間を出産のために無給で休んだ例です。出産日は産前に含めます。休業が一部のみ、退職後や他給付との調整は別途確認します。',
  fields: {
    expectedBirth: date('出産予定日'),
    actualBirth: date('実際の出産日'),
    average,
    applicability: choice('出産と休業の条件', {
      single: '単胎・全期間無給で休業・12か月以上加入',
      multiple: '多胎・全期間無給で休業・12か月以上加入',
      review: '一部のみ休業・給与あり・本人以外・不明',
    }),
  },
  incompleteReview: matScope.hold,
  run({ expectedBirth, actualBirth, average, applicability }, step) {
    if (applicability === 'review') return matScope.stop(step)
    if (yearsOutside(expectedBirth, actualBirth)) return review(calendarHold)
    const distance = (Date.parse(actualBirth) - Date.parse(expectedBirth)) / 86_400_000
    if (Math.abs(distance) > 280)
      return invalid(
        '予定日と出産日が280日を超えて離れています。年・月・日を見直してください。',
        'actualBirth',
        'expectedBirth',
      )
    const prior = applicability === 'multiple' ? 98 : 42
    const base = actualBirth > expectedBirth ? expectedBirth : actualBirth
    const start = dayAfter(base, 1 - prior)
    const end = dayAfter(actualBirth, 56)
    const delay = Math.max(0, distance)
    const days = prior + delay + 56
    step(
      '出産前の始期',
      `出産日と予定日の早い方、${displayDate(base)}を含めて${prior}日間さかのぼります。`,
      'health.102.1',
    )
    step(
      '出産後の終期',
      `実際の出産日の翌日から56日間です。出産までの${prior}日、予定日超過${delay}日、出産後56日を合計します。`,
      'health.102.1',
    )
    const rate = allowance(average, step, true)
    const total = days * rate.daily
    step(
      '全期間の休業と報酬',
      `無給で${days}日間休んだとき、${yen(rate.daily)} × ${days}日です。`,
      'health.108.2',
      'health.103.1',
    )
    return result(
      'calculated',
      `出産手当金は${days}日分で${yen(total)}です`,
      `${displayDate(start)}から${displayDate(end)}まで全日休業し、1日${yen(rate.daily)}とした試算です。`,
      { start, end, delay, days, ...rate, total },
    )
  },
})
const babyScope = gate(
  '妊娠期間・出産した施設・加入保険者で支給の可否や加算が変わります。資格喪失後や出産ごとに条件の異なる場合も加入先に確認してください。',
  'health.101.1',
  'health.114.1',
  'healthOrder.36.1',
)
const baby = rule({
  id: 'baby',
  area: health,
  name: '出産育児一時金',
  question: '協会けんぽの出産育児一時金は子ども何人でいくら？',
  primary: 'health.101.1',
  reading: [g.birth],
  scope:
    '協会けんぽの本人・被扶養者で妊娠85日以降の出産。2023年4月以降の額で、全員が同じ支給区分の例です。多胎では胎児数分。実際の窓口負担、直接支払後の差額や他の保険者独自の給付は含めません。',
  fields: {
    infants: integer('出産した児の数', '人', 1, 10, '多胎のときはその人数を入力します。'),
    applicability: choice('協会けんぽの支給区分', {
      included: '産科医療補償制度加入施設・妊娠22週以降',
      basic: '妊娠85日以降で、22週未満または制度未加入施設',
      review: '妊娠85日未満・他の保険者・条件が混在・不明',
    }),
  },
  incompleteReview: babyScope.hold,
  run({ infants, applicability }, step) {
    if (applicability === 'review') return babyScope.stop(step)
    const additional = applicability === 'included' ? 12000 : 0
    const each = 488000 + additional
    const total = each * infants
    step(
      '一時金の基本額',
      '政令で定める基本額は1児につき488,000円です。被扶養者の出産には家族出産育児一時金が対応します。',
      'health.101.1',
      'health.114.1',
      'healthOrder.36.1',
    )
    step(
      '協会けんぽの加算',
      additional
        ? '協会けんぽの公表額に従い、補償制度加入施設で妊娠22週以降なら1児12,000円を加えます。'
        : '今回は加算しない区分です。',
      'healthOrder.36.1',
    )
    return result(
      'calculated',
      `出産育児一時金は${infants}人分で${yen(total)}です`,
      `1児につき${yen(each)}です。直接支払制度を使う場合は医療機関での精算を確認してください。`,
      { additional, each, total },
    )
  },
})

const claimScope = gate(
  '更新・完成猶予や支払日と診療月のずれなどがある場合、時効は保険者に確認してください。',
  'health.193.1',
)
const benefitlimit = rule({
  id: 'benefitlimit',
  area: health,
  name: '健康保険給付の請求時効',
  question: '傷病手当金や出産育児一時金、高額療養費の請求はいつまで？',
  primary: 'health.193.1',
  reading: [g.limit],
  scope:
    '協会けんぽの通常の時効について2年の暦上の末日を示します。傷病手当金・出産手当金は日ごとに確認します。末日の休日・到達時刻、やむを得ない事情・時効の更新などの最終判断は保険者にご確認ください。',
  fields: {
    trigger: date(
      '対象日',
      '休業は該当する1日。一時金は出産日、高額療養費は診療月のいずれかの日を選びます。',
    ),
    applicability: choice('給付と起算の条件', {
      sick: '傷病手当金・労務不能だった1日',
      maternity: '出産手当金・出産のために休んだ1日',
      birth: '出産育児一時金・出産日',
      high: '高額療養費・診療月と支払月が同じ',
      review: '別の給付・月をまたぐ支払い・時効の更新など',
    }),
  },
  incompleteReview: claimScope.hold,
  run({ trigger, applicability }, step) {
    if (applicability === 'review') return claimScope.stop(step)
    if (yearsOutside(trigger)) return review(calendarHold)
    const start = applicability === 'high' ? afterMonth(trigger) : dayAfter(trigger)
    const end = lastDay(start, 24)
    const labels = {
      sick: '働けなかった日ごとの翌日',
      maternity: '出産のため仕事を休んだ日ごとの翌日',
      birth: '出産日の翌日',
      high: '診療月の翌月1日',
    }
    step(
      '時効の起算日',
      labels[applicability] + 'から数えます。協会けんぽの給付別の案内を参照します。',
      'health.193.1',
    )
    step(
      '暦で2年を計算',
      `${displayDate(start)}を初日として、2年の暦上の末日は${displayDate(end)}です。`,
      'health.193.1',
      'civil.140.1',
      'civil.143.2',
    )
    return result(
      'calculated',
      `2年の暦上の末日は${displayDate(end)}です`,
      '休日などによる満了日の調整は含めていません。早めに申請し、期限間際は必ず保険者に確認してください。',
      { start, end },
    )
  },
})

const retired = date('退職日', '在職の最終日です。資格を失った日や届出日とは異なります。')
const volScope = gate(
  '退職日と資格喪失日が通常と異なる場合や別の保険に加入する場合、期限を過ぎた申出は保険者にご確認ください。',
  'health.3.4',
  'health.37.1',
)
const voluntary = rule({
  id: 'voluntary',
  area: health,
  name: '健康保険の任意継続',
  question: '会社の健康保険を退職後も任意継続できる？申出期限は？',
  primary: 'health.37.1',
  inputRefs: () => ['health.3.4', 'health.37.1'],
  reading: [g.extend, g.closed],
  scope:
    '協会けんぽを退職日の翌日から任意継続する場合の加入歴と申出期限です。船員保険・後期高齢者医療等を除きます。休日は土日祝と確認済みの2026年末〜2027年始を考慮し、臨時休業は含めません。',
  fields: {
    retired,
    continuous: integer(
      '退職日まで継続した被保険者期間',
      'か月',
      0,
      900,
      '月に満たない期間は切り捨てて数えます。任意継続や日雇特例等の期間は除きます。',
    ),
    applicability: scope(
      '退職後の条件',
      '協会けんぽ・通常の退職・他の保険に加入せず',
      '再就職・後期高齢者医療・期限後・不明',
    ),
  },
  incompleteReview: volScope.hold,
  run({ retired, continuous, applicability }, step) {
    if (applicability === 'review') return volScope.stop(step)
    const qualified = continuous >= 2
    step(
      '退職前の加入歴',
      `継続${continuous}か月は2か月の要件を${qualified ? '満たします' : '満たしません'}。`,
      'health.3.4',
    )
    if (!qualified)
      return result(
        'unmet',
        '継続2か月の要件を満たしません',
        '被保険者期間と他の健康保険への加入を確認してください。',
        { qualified: 0 },
      )
    if (yearsOutside(retired)) return review(calendarHold)
    const start = dayAfter(retired),
      nominal = dayAfter(retired, 20)
    step(
      '資格喪失日を含めて20日間',
      `退職日の翌日${displayDate(start)}が初日で、20日目は${displayDate(nominal)}です。`,
      'health.36.1',
      'health.37.1',
      'civil.140.1',
    )
    let end = nominal
    for (;;) {
      const holiday = holidayOn(end)
      if (holiday === undefined) return review('期限の休日を判定できるのは2022〜2027年です。')
      const winter = /-(?:12-(?:29|30|31)|01-0[123])$/.test(end)
      if (winter && (end < '2026-12-29' || end > '2027-01-03'))
        return review('この年末年始の休業日は収録していません。20日目と支部の営業日をご確認ください。')
      if (!winter && !holiday && weekday(end) % 6 !== 0) break
      end = dayAfter(end)
    }
    step(
      '協会けんぽの受付日',
      nominal === end
        ? '通常の営業日に当たります。'
        : '20日目が休業日なので、協会けんぽの案内に従い翌営業日に移します。',
      'health.37.1',
      'holiday.2.1',
      'holiday.3.2',
      'holiday.3.3',
    )
    step(
      '加入後の注意',
      '初回保険料の納付期限と、就職などの事由がなければ原則2年間で終了することも確認してください。',
      'health.37.2',
      'health.38.1',
    )
    return result(
      'calculated',
      `申出は${displayDate(end)}までです`,
      '継続2か月以上の要件を満たす例です。郵送は期限必着。資格の最終確認と初回の保険料納付が必要です。',
      { qualified: 1, start, nominal, end },
    )
  },
})
const nhiScope = gate(
  '任意継続、再就職、家族の被扶養者になる場合や後期高齢者医療、適用除外がある場合、国保の加入が必要かは自治体に確認してください。',
  'nationalHealth.5.1',
  'nationalHealth.6.1',
)
const nhi = rule({
  id: 'nhi',
  area: health,
  name: '退職後の国保加入の届出',
  question: '退職して国民健康保険に切り替える届出は何日以内？',
  primary: 'nationalHealthRules.3.1',
  reading: [g.nhi, g.local],
  scope:
    '退職翌日に勤務先の資格を失い、市町村国保に入る居住者。世帯主の届出の14日目を数えます。国保組合、転居、自治体独自の受付や閉庁日の扱いは別に確認します。',
  fields: {
    retired,
    applicability: scope(
      '国保に加入する条件',
      '他の健康保険に入らず、退職翌日に市町村国保の対象',
      '任意継続・再就職・扶養・適用除外・不明',
    ),
  },
  incompleteReview: nhiScope.hold,
  run({ retired, applicability }, step) {
    if (applicability === 'review') return nhiScope.stop(step)
    if (yearsOutside(retired)) return review(calendarHold)
    const start = dayAfter(retired)
    const day14 = dayAfter(start, 13)
    step(
      '勤務先の資格を失い国保に加入',
      `退職日の翌日、${displayDate(start)}からです。`,
      'health.36.1',
      'nationalHealth.5.1',
      'nationalHealth.6.1',
      'nationalHealth.7.1',
    )
    step(
      '世帯主から住所地の市町村へ',
      '午前0時に資格を取得した日を含めて14日以内です。',
      'nationalHealth.9.1',
      'nationalHealthRules.3.1',
      'nationalHealthRules.2.1',
      'civil.140.1',
    )
    return result(
      'calculated',
      `国保加入の届出の14日目は${displayDate(day14)}です`,
      `資格取得日は${displayDate(start)}です。休庁日などで受付が変わるため、早めに自治体の窓口で確認してください。`,
      { start, day14 },
    )
  },
})
const coScope = gate(
  '保険の種類、所得区分、障害認定、自治体の助成や医療費の軽減制度は保険者や市町村に確認してください。',
  'nationalHealth.42.1',
  'health.74.1',
  'health.110.2',
)
const copay = rule({
  id: 'copay',
  area: health,
  name: '75歳未満の医療費の負担割合',
  question: '病院で保険診療を受けるときの自己負担は何割？',
  primary: 'nationalHealth.42.1',
  reading: [g.med, g.rate],
  scope:
    '市町村国保と健康保険の通常の保険診療の割合。75歳未満で後期高齢者医療の対象ではない場合です。所得区分は既に判定されたものを使い、子ども医療費助成・公費・高額療養費・端数処理を含めません。',
  fields: {
    born: date('生年月日'),
    serviceDay: date('診療日'),
    applicability: choice('公的医療保険と所得区分', {
      normal: '国保・健保本人・被扶養者で通常の区分',
      active: '70歳到達の翌月以降・現役並み所得と確認済み',
      review: '後期高齢者医療・特例あり・所得区分が不明',
    }),
  },
  incompleteReview: coScope.hold,
  run({ born, serviceDay, applicability }, step) {
    if (applicability === 'review') return coScope.stop(step)
    if (yearsOutside(born, serviceDay)) return review(calendarHold)
    if (born > serviceDay) return invalid('診療日が生年月日より前です。', 'serviceDay', 'born')
    const schoolEnd = fiscalEnd(lastDay(born, 72))
    const older = afterMonth(lastDay(born, 70 * 12))
    const seniorStart = dayAfter(lastDay(born, 75 * 12))
    if (serviceDay >= seniorStart) {
      step(
        '後期高齢者医療の確認',
        `通常は${displayDate(seniorStart)}から後期高齢者医療の対象です。`,
        'seniorHealth.50.1',
        'seniorHealth.52.1',
      )
      return review('75歳以降は「後期高齢者医療の窓口負担」で所得区分を確認してください。')
    }
    if (serviceDay < older && applicability === 'active')
      return invalid(
        '現役並み所得の区分は70歳に達した月の翌月からです。診療日と区分を確認してください。',
        'applicability',
        'serviceDay',
      )
    step(
      '年齢による切替日',
      `6歳到達後の最初の年度末は${displayDate(schoolEnd)}、70歳到達の翌月初日は${displayDate(older)}です。`,
      'age.body.1',
      'age.body.2',
      'civil.143.2',
      'nationalHealth.42.1',
    )
    const percent = serviceDay <= schoolEnd ? 20 : serviceDay >= older && applicability !== 'active' ? 20 : 30
    step(
      '保険診療の原則',
      serviceDay <= schoolEnd
        ? '就学前の国保加入者または健康保険の被扶養者の区分です。'
        : serviceDay < older
          ? '就学後から70歳到達月までです。'
          : applicability === 'active'
            ? '現役並み所得の区分です。'
            : '70歳到達月の翌月以降で通常の区分です。',
      'nationalHealth.42.1',
      'health.74.1',
      'health.110.2',
    )
    return result(
      'calculated',
      `保険診療の自己負担は原則${percent / 10}割です`,
      '自治体の助成や高額療養費で、実際の窓口負担は変わることがあります。',
      { percent, schoolEnd, older },
    )
  },
})

const seniorScope = gate(
  '住所地特例、生活保護、障害の認定申請中などは広域連合に確認してください。',
  'seniorHealth.50.1',
  'seniorHealth.51.1',
  'seniorHealth.52.1',
)
const seniorcover = rule({
  id: 'seniorcover',
  area: health,
  name: '後期高齢者医療の加入年齢',
  question: '何歳から後期高齢者医療の対象？',
  primary: 'seniorHealth.50.1',
  reading: [g.lateAge],
  scope:
    '広域連合の区域内に住所があり適用除外がない例。65〜74歳の障害による加入は広域連合の認定が必要です。障害の程度は判定しません。',
  fields: {
    age: years,
    applicability: choice('住所・広域連合の認定', {
      ordinary: '区域内の通常の居住者・障害認定なし',
      recognized: '区域内居住・広域連合が障害を認定済み',
      review: '適用除外・認定申請中・住所地特例・不明',
    }),
  },
  incompleteReview: seniorScope.hold,
  run({ age, applicability }, step) {
    if (applicability === 'review') return seniorScope.stop(step)
    if (age < 65 && applicability === 'recognized')
      return invalid('65歳未満です。広域連合の障害認定と年齢を確認してください。', 'age', 'applicability')
    const included = age >= 75 || (age >= 65 && applicability === 'recognized')
    step(
      '年齢と障害認定',
      `満${age}歳で、${applicability === 'recognized' ? '広域連合の認定があります。' : '障害による認定はありません。'}`,
      'seniorHealth.50.1',
      'seniorHealth.51.1',
      'seniorHealth.52.1',
    )
    return result(
      included ? 'met' : 'unmet',
      included ? '後期高齢者医療の加入要件に該当します' : 'この条件では加入要件に該当しません',
      '通常は75歳の誕生日からです。65〜74歳は一定の障害について広域連合の認定を受けた場合に対象となります。',
      { included: Number(included) },
    )
  },
})
const seniorRateScope = gate(
  '年収だけでは窓口負担割合を決められません。世帯の所得や住民税の課税状況などに基づく区分を広域連合に確認してください。',
  'seniorHealth.67.1',
)
const seniorrate = rule({
  id: 'seniorrate',
  area: health,
  name: '後期高齢者医療の窓口負担',
  question: '後期高齢者医療の被保険者は医療費を何割負担する？',
  primary: 'seniorHealth.67.1',
  reading: [g.late, g.med],
  scope:
    '後期高齢者医療に加入済みで広域連合が判定した所得区分から、保険診療の原則割合だけを示します。所得区分の推定、入院時の食事代、上限や公費負担を含めません。',
  fields: {
    applicability: choice('確認済みの所得区分', {
      ordinary: '一般Ⅰ・低所得など、ほかの2区分に当たらない',
      middle: '一般Ⅱ・一定以上の所得（現役並み以外）',
      active: '現役並み所得',
      review: '所得区分が分からない・加入を未確認',
    }),
  },
  incompleteReview: seniorRateScope.hold,
  run({ applicability }, step) {
    if (applicability === 'review') return seniorRateScope.stop(step)
    const percent = applicability === 'active' ? 30 : applicability === 'middle' ? 20 : 10
    step('確認した所得区分', `一部負担金は保険診療費の${percent}%です。`, 'seniorHealth.67.1')
    return result(
      'calculated',
      `後期高齢者医療の自己負担は原則${percent / 10}割です`,
      '負担割合は資格確認書やマイナポータルなどでも確認してください。',
      { percent },
    )
  },
})
const careScope = gate(
  '適用除外施設や住所地特例、医療保険の加入が分からない場合は市区町村で確認してください。',
  'nursingInsurance.9.1',
)
const carecover = rule({
  id: 'carecover',
  area: health,
  name: '介護保険の加入区分',
  question: '介護保険は何歳から第1号・第2号になる？',
  primary: 'nursingInsurance.9.1',
  reading: [g.nurse],
  scope:
    '市区町村に住所がある人の通常の被保険者区分を扱います。保険料の徴収開始月、要介護認定やサービスの利用条件は別です。',
  fields: {
    age: years,
    applicability: choice('住所と医療保険の加入', {
      insured: '市区町村内に住所があり医療保険に加入',
      none: '市区町村内に住所があり医療保険に未加入',
      review: '適用除外・住所地特例・不明',
    }),
  },
  incompleteReview: careScope.hold,
  run({ age, applicability }, step) {
    if (applicability === 'review') return careScope.stop(step)
    const category = age >= 65 ? 1 : age >= 40 && applicability === 'insured' ? 2 : 0
    step(
      '40歳・65歳の区分',
      `満${age}歳で医療保険${applicability === 'insured' ? '加入' : '未加入'}の例です。`,
      'nursingInsurance.9.1',
    )
    return result(
      'calculated',
      category ? `介護保険の第${category}号被保険者です` : 'この条件では介護保険の加入対象外です',
      '原則65歳以上は第1号。40歳以上65歳未満の医療保険加入者は第2号です。',
      { category },
    )
  },
})
const childScope = gate(
  '監護、生計費の負担、施設入所や国外居住などの要件を支給元に確認してください。人数だけでは特例の可否を判定できません。',
  'childPay.3.1',
  'childPay.4.1',
  'childPay.6.2',
)
const ordinaryChild = scope(
  '認定済みの児童ときょうだい',
  '個人受給・年齢区分と多子加算の認定人数を確認済み',
  '施設入所・国外・人数や生計関係が未確認',
)
const childamount = rule({
  id: 'childamount',
  area: child,
  name: '児童手当の月額',
  question: '児童手当は子どもの人数や年齢で月いくら？第3子の加算は？',
  primary: 'childPay.6.1',
  reading: [g.child, g.childFAQ, g.childAge],
  scope:
    '2024年10月分以降の通常の個人受給。出生順で数え、認定された年長のきょうだいも多子加算の順位に含めます。支給額が変わる月は認定済みの区分で入力してください。',
  fields: {
    underThree: integer(
      '3歳の誕生月までの人数',
      '人',
      0,
      30,
      '支給対象で、3歳の誕生月までの区分に入る人数です。',
    ),
    older: integer(
      '3歳の誕生月を過ぎた支給人数',
      '人',
      0,
      30,
      '3歳の誕生月の翌月から、18歳に達した後の最初の年度末まで。',
    ),
    siblings: integer(
      '多子加算で数える年長のきょうだい',
      '人',
      0,
      30,
      '支給対象年齢を過ぎて22歳到達後の最初の年度末までで、監護相当・生計費負担等を確認した人数だけです。',
    ),
    applicability: ordinaryChild,
  },
  incompleteReview: childScope.hold,
  run({ underThree, older, siblings, applicability }, step) {
    if (applicability === 'review') return childScope.stop(step)
    const places = Math.max(0, 2 - siblings)
    const regularOlder = Math.min(places, older)
    const regularYoung = Math.min(places - regularOlder, underThree)
    const added = underThree + older - regularYoung - regularOlder
    const amount = regularOlder * 10000 + regularYoung * 15000 + added * 30000
    step(
      '上の子から順位を数える',
      `年長のきょうだい${siblings}人も順位に含めます。手当を受けるのは${underThree + older}人、そのうち第3子以降は${added}人です。`,
      'childPay.6.1',
      'childPay.6.2',
      'childPay.3.1',
    )
    step(
      '月額を合算',
      `10,000円 × ${regularOlder}人 ＋ 15,000円 × ${regularYoung}人 ＋ 30,000円 × ${added}人。`,
      'childPay.6.3',
      'childPay.6.1',
    )
    return result(
      'calculated',
      `児童手当は月${yen(amount)}です`,
      '第3子以降は年齢区分にかかわらず1人30,000円の計算です。支給対象年齢を過ぎたきょうだいには手当は付きません。',
      { regularOlder, regularYoung, added, amount },
    )
  },
})

const childage = rule({
  id: 'childage',
  area: child,
  name: '児童手当の年齢の区切り',
  question: '何歳まで児童手当の対象で、いつ金額の区分が変わる？',
  primary: 'childPay.3.1',
  reading: [g.child, g.childAge],
  scope:
    '通常の個人受給について、現行法で生年月日から年齢の区切りだけを示します。将来の制度や受給資格を保証しません。第3子以降の額は3歳で変わりません。',
  fields: {
    born: date('子どもの生年月日'),
    applicability: scope(
      '児童の条件',
      '国内に住む通常の児童・年齢の区切りのみ',
      '国外・施設入所・監護関係が不明など',
    ),
  },
  incompleteReview: childScope.hold,
  run({ born, applicability }, step) {
    if (applicability === 'review') return childScope.stop(step)
    if (yearsOutside(born)) return review(calendarHold)
    // For a birth on the first, the child allowance has its own 3-year definition.
    const third = lastDay(born, 36)
    const revised = afterMonth(born.endsWith('-01') ? dayAfter(third) : third)
    const last = fiscalEnd(lastDay(born, 18 * 12))
    const siblingEnd = fiscalEnd(lastDay(born, 22 * 12))
    step(
      '3歳の誕生月まで',
      `第1子と第2子は${ym(revised)}分から3歳以上の区分です。月の初日生まれにも児童手当法の特則を使います。`,
      'childPay.6.2',
      'childPay.9.3',
    )
    step(
      '18歳に達した日以後の最初の3月31日',
      `年齢上の支給対象は${displayDate(last)}までです。`,
      'childPay.3.1',
      'age.body.1',
      'age.body.2',
      'civil.143.2',
    )
    step(
      '多子加算での年長者の扱い',
      `監護相当・生計費負担等の条件を満たせば${displayDate(siblingEnd)}まで人数に含められます。`,
      'childPay.6.2',
    )
    return result(
      'calculated',
      `年齢上は${ym(last)}分までが支給対象です`,
      `第1子・第2子の月額区分は${ym(revised)}から変わります。多子加算で数える年齢の上限は${ym(siblingEnd)}です。`,
      { revised, last, siblingEnd },
    )
  },
})
const requestScope = gate(
  '公務員、施設入所、監護関係の変更、災害や休庁日等の取扱い、申請日の扱いが不明な場合は支給元に相談してください。',
  'childPay.7.1',
  'childPay.8.2',
  'childPay.8.3',
)
const childrequest = rule({
  id: 'childrequest',
  area: child,
  name: '児童手当の申請と開始月',
  question: '出生や転入で児童手当の申請が翌月になったら何月分から受け取れる？',
  primary: 'childPay.8.2',
  reading: [g.child, g.childAge],
  scope:
    '出生や転入に伴う通常の新規認定請求。出生日または前住所地の転出予定日と受理日を使います。現行制度で、やむを得ない事情や窓口の休日調整がなく、継続して資格がある場合の開始月です。',
  fields: {
    eventDay: date('出生日または転出予定日', '出生は出生日、転入は前の住所地で届け出た転出予定日です。'),
    applied: date('認定請求の受理日'),
    applicability: choice('申請の理由と条件', {
      birth: '出生で新規認定・通常の市区町村申請',
      move: '転入で新規認定・前住所地の転出予定日を確認済み',
      review: '増額請求・公務員・休庁日調整・ほかの事情あり',
    }),
  },
  incompleteReview: requestScope.hold,
  run({ eventDay, applied, applicability }, step) {
    if (applicability === 'review') return requestScope.stop(step)
    if (yearsOutside(eventDay, applied)) return review(calendarHold)
    if (applied < eventDay)
      return invalid(
        '申請日が出生日または転出予定日より前です。事前申請は市区町村にご確認ください。',
        'applied',
        'eventDay',
      )
    if (eventDay < '2024-10-01')
      return review('2024年10月より前の事由や制度改正に伴う特別な期限は個別にご確認ください。')
    const fifteenth = dayAfter(eventDay, 15)
    const crossing = month(eventDay) !== month(applied)
    const exception = crossing && applied <= fifteenth
    const first = exception ? month(applied) : afterMonth(applied)
    step(
      '認定請求による原則',
      '原則は申請月の翌月、' + ym(afterMonth(applied)) + '分からです。',
      'childPay.7.1',
      'childPay.8.2',
    )
    step(
      '15日特例の確認',
      `こども家庭庁の案内に従い、${applicability === 'birth' ? '出生日' : '転出予定日'}の翌日から数えた15日目は${displayDate(fifteenth)}です。${exception ? '翌月に入ってから起算15日目までの申請なので申請月分からです。' : '今回は通常の開始月です。'}`,
      'childPay.8.2',
      'childPay.8.3',
    )
    return result(
      'calculated',
      `児童手当は${ym(first)}分からの見込みです`,
      `${exception ? '15日特例を使う例です。' : '申請月の翌月分からです。'}実際の振込は審査・支払期により異なります。`,
      { fifteenth, exception: Number(exception), first },
    )
  },
})
const regular = gate(
  '認定直後の初回、変更、資格消滅時や未払い分、具体的な振込日は市区町村等に確認してください。',
  'childPay.8.4',
)
const childmonth = rule({
  id: 'childmonth',
  area: child,
  name: '児童手当の支払月',
  question: 'この月の児童手当は何月に支払われる？',
  primary: 'childPay.8.4',
  reading: [g.child],
  scope:
    '2024年10月分以降の通常の定期払い。未払分、初回、資格消滅等の例外を除きます。各自治体の具体的な振込日は含めません。',
  fields: {
    coveredDay: firstMonth,
    applicability: scope('支払いの種類', '受給中の通常の定期払い', '初回・未払分・変更や消滅など'),
  },
  incompleteReview: regular.hold,
  run({ coveredDay, applicability }, step) {
    if (applicability === 'review') return regular.stop(step)
    if (yearsOutside(coveredDay) || coveredDay < '2024-10-01')
      return review('2024年10月分より前や対象期間外の支払いは別に確認してください。')
    const payment = afterMonth(coveredDay, Number(coveredDay.slice(5, 7)) % 2 === 1 ? 1 : 2)
    const earlier = afterMonth(payment, -2),
      later = afterMonth(payment, -1)
    step('直後の偶数月', ym(coveredDay) + '分は、翌月以降で最初の偶数月に支払われます。', 'childPay.8.4')
    return result(
      'calculated',
      `定期払いは${ym(payment)}です`,
      `${ym(earlier)}分と${ym(later)}分を合わせた支払期です。実際の振込日は支給元に確認してください。`,
      { payment: payment.slice(0, 7), earlier: earlier.slice(0, 7), later: later.slice(0, 7) },
    )
  },
})
export const medicalRules = [
  standardpay,
  sick,
  maternity,
  baby,
  benefitlimit,
  voluntary,
  nhi,
  copay,
  seniorcover,
  seniorrate,
  carecover,
  childamount,
  childage,
  childrequest,
  childmonth,
]
