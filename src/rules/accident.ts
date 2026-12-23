import { choice, integer, rule, conditionalRule, result, review, type StepFn } from '../engine.ts'
import { yen } from './tax.ts'

export const accidentSources = {
  noticeRoute: {
    title: '鳥取労働局　会社に届け出た経路・方法と異なる場合',
    url: 'https://jsite.mhlw.go.jp/tottori-roudoukyoku/oyakudachi/yokuaru_soudanjirei/22situmon_rodohoken.html',
  },
  delivery: {
    title: '厚生労働省　アルバイトの配達中に転倒した例',
    url: 'https://www.check-roudou.mhlw.go.jp/qa/roudousya/sonota/q7.html',
  },
  business: {
    title: '東京労働局　業務上の負傷と事業場の施設',
    url: 'https://jsite.mhlw.go.jp/tokyo-roudoukyoku/hourei_seido_tetsuzuki/rousai_hoken/ro-gyoum.html',
  },
  operation: {
    title: '厚生労働省　強制適用事業と任意加入',
    url: 'https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/roudoukijun/hoken/tokusetusaito/operation.html',
  },
  ontheway: {
    title: '石川労働局　通勤災害の休業給付から控除される額',
    url: 'https://jsite.mhlw.go.jp/ishikawa-roudoukyoku/hourei_seido_tetsuzuki/rousai_hoken/hourei_seido/kyufu/kyufu02.html',
  },
  allow: {
    title: '厚生労働省　休業給付と特別支給金の日額の計算例',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000154476.html',
  },
  wait: {
    title: '厚生労働省　待期期間と会社の休業補償',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000154475.html',
  },
  claim: {
    title: '厚生労働省　労災保険給付の請求時効',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000154480.html',
  },
  route: {
    title: '東京労働局　通勤災害の経路・方法と逸脱・中断',
    url: 'https://jsite.mhlw.go.jp/tokyo-roudoukyoku/hourei_seido_tetsuzuki/rousai_hoken/tuukin.html',
  },
  commute: {
    title: '厚生労働省　アルバイト先に向かう途中で転倒した例',
    url: 'https://www.check-roudou.mhlw.go.jp/qa/roudousya/sonota/q10.html',
  },
  report: {
    title: '厚生労働省　労働者死傷病報告の電子申請と様式',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/denshishinsei_00002.html',
  },
  cover: {
    title: '厚生労働省　労災保険で請求できる保険給付等',
    url: 'https://www.mhlw.go.jp/content/11200000/001743836.pdf',
  },
  charge: {
    title: '厚生労働省　労災保険請求のためのガイドブック 第一編',
    url: 'https://www.mhlw.go.jp/content/11200000/001628619.pdf',
  },
  uninsured: {
    title: '厚生労働省　会社が加入手続をしなかった場合',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000154445.html',
  },
  refuse: {
    title: '厚生労働省　会社の証明を得られない場合',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000154453.html',
  },
  switch: {
    title: '厚生労働省　健康保険から労災保険への切り替え',
    url: 'https://www.mhlw.go.jp/file/06-Seisakujouhou-11200000-Roudoukijunkyoku/PDF_7.pdf',
  },
  forms: {
    title: '厚生労働省　労災保険の請求書様式',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/rousaihoken.html',
  },
  minimum: {
    title: '厚生労働省告示第271号　令和8年8月からの自動変更対象額',
    url: 'https://www.mhlw.go.jp/web/t_doc?dataId=75ac1190&dataType=0&pageNo=1',
  },
  slide: {
    title: '厚生労働省　給付基礎日額の最低保障額とスライド率',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/rousai/topics/rousainenkin-slideinfo.html',
  },
}
const g = accidentSources
const area = '労働'
const unsure = 'ほかの事情・分からない'
const workDay = 'workAccident.14.1',
  commuteDay = 'workAccident.22_2.2',
  special = 'accidentBenefit.3.1'
const workCare = 'workAccident.13.1',
  commuteCare = 'workAccident.22.2',
  charge = 'workAccident.22_2.3'
const applicability = 'workAccident.3.1',
  workWait = 'labor.76.1'
const route = 'workAccident.7.2',
  deviation = 'workAccident.7.3',
  exceptions = 'accidentRules.8.1'
const incident = choice(
  '災害の区分',
  { work: '仕事が原因の業務災害', commute: '通勤災害', unsure },
  '民間の労災保険が適用される労働者のケースです。認定前は仮定として確認できます。',
)
const unknownIncident =
  '勤務の状況や通勤経路などを整理し、事業場を管轄する労働基準監督署に相談してください。業務災害と通勤災害では手続や待期中の扱いが違います。'
const commuteway = conditionalRule({
  id: 'commuteway',
  area,
  name: '通勤災害の経路と寄り道',
  question: '自転車通勤で転倒したら、労災の通勤経路に当たる？',
  primary: route,
  scope:
    '就業に伴う移動で、事故の時点が労災保険法の通勤に含まれるかを整理します。住居・就業場所の特定、労働者性、通勤との因果関係、実際の給付認定は別に確認します。',
  reading: [g.route, g.commute, g.noticeRoute],
  fields: {
    journey: choice(
      '就業と移動の関係',
      {
        ordinary: '自宅と職場の間を合理的な経路・方法で移動',
        business: '移動自体が業務',
        other: '就業とは無関係の外出',
        unsure: '就業先間の移動・経路の合理性が不明など',
      },
      '就業のため、業務とは独立した通常の往復を確認します。会社への届出と違う経路や方法でも、通常用いられるものかを確認します。普段は電車でも、通常の用法での自転車や自動車も対象になり得ます。社内規程や手当の扱いは別です。',
    ),
    stop: choice(
      '事故時点の寄り道の状況',
      {
        direct: '寄り道をしていない',
        minor: '経路上の飲み物購入など、ごくささいな行為',
        returning: 'やむを得ず日用品の購入などを最小限で済ませ、経路に復帰後',
        during: 'その買い物などで経路を離れている間・中断中',
        private: '娯楽などの私用で逸脱・中断した間かその後',
        unsure,
      },
      '例外は省令で定める日用品の購入、受診、選挙権の行使、一定の教育訓練や介護などを、やむを得ず最小限で行う場合です。',
    ),
  },
  inactive: (f) => (f.journey === 'ordinary' ? [] : ['stop']),
  run({ journey, stop }, step) {
    step(
      '移動の目的',
      '就業に関係し、合理的な経路・方法を使う移動かを確認します。業務そのものの移動は別です。',
      route,
    )
    if (journey === 'unsure')
      return review(
        '複数の勤務先の間、単身赴任先への移動、住居の境界、経路の合理性などは、具体的な行程と目的を確認してください。',
      )
    if (journey !== 'ordinary')
      return result(
        'unmet',
        'この移動は通勤の定義から外れます',
        journey === 'business'
          ? '出張や業務命令での移動は業務災害の可能性を別に確認してください。'
          : '就業との関連がない私的な外出は含みません。',
        { onRoute: 0 },
      )
    step(
      '逸脱や中断の時点',
      'ごくささいな行為と、日常生活上やむを得ず行う最小限の逸脱・中断を分けます。',
      deviation,
      exceptions,
    )
    if (!stop || stop === 'unsure')
      return review(
        '目的、所要時間、事故地点、経路に戻った時刻を整理してください。どの買い物でも例外になるとは限りません。',
      )
    const inside = stop === 'during'
    if (inside || stop === 'private')
      return result(
        'unmet',
        'この時点は通勤に含まれません',
        inside
          ? '日常生活に必要な場合でも、逸脱や中断をしている間は除かれます。'
          : '例外に当たらない私的な逸脱・中断は、その間とその後の移動も除かれます。',
        { onRoute: 0 },
      )
    const reason =
      stop === 'minor'
        ? '経路上のごくささいな行為は逸脱・中断に当たりません。'
        : stop === 'returning'
          ? '省令の例外に当たり、既に経路へ戻っている場合です。'
          : '就業に伴う合理的な往復に当たる前提です。'
    return result(
      'met',
      '通勤に当たる経路の条件を満たします',
      reason + '事故と通勤との因果関係や給付の認定は所轄の労働基準監督署で確認します。',
      { onRoute: 1 },
    )
  },
})
const accmed = rule({
  id: 'accmed',
  area,
  name: '労災の治療費と病院への手続',
  question: '労災で受診したら治療費の請求書はどこへ出す？',
  primary: workCare,
  scope:
    '業務・通勤災害によるけがで病院や診療所に初めてかかる場合です。転医、薬局、施術所、訪問看護、交通費、第三者との精算は別に確認します。',
  reading: [g.forms, g.cover, g.switch],
  fields: {
    incident,
    careSite: choice('初回の受診と支払い', {
      designated: '労災病院・労災指定の病院や診療所',
      other: '指定外の病院や診療所にやむを得ず受診',
      mistaken: 'すでに健康保険を使った',
      unsure,
    }),
  },
  run({ incident, careSite }, step) {
    step(
      '適用する給付',
      '同じけがの労災給付と健康保険の重複を避けます。',
      workCare,
      commuteCare,
      'health.55.1',
    )
    if (careSite === 'mistaken')
      return review(
        'まず受診した病院に労災保険へ切り替えられるか確認してください。難しければ健康保険の保険者と所轄の労働基準監督署に相談します。全額の立替えが難しい場合も先に相談できます。',
      )
    if (incident === 'unsure') return review(unknownIncident)
    if (careSite === 'unsure')
      return review(
        '病院に労災指定の有無と支払い状況を確認してください。健康保険を使った場合や転医・薬局の手続は異なります。',
      )
    const direct = careSite === 'designated',
      commute = incident === 'commute'
    const form = direct ? (commute ? '第16号の3' : '第5号') : commute ? '第16号の5（1）' : '第7号（1）'
    const destination = direct ? '受診した病院に提出' : '労基署に直接提出'
    step(
      '療養の給付と費用の支給',
      `様式${form}を${destination}。最終の提出先は所轄の労働基準監督署長です。`,
      direct ? 'accidentRules.11.1' : 'workAccident.13.3',
      direct
        ? commute
          ? 'accidentRules.18_5.1'
          : 'accidentRules.12.1'
        : commute
          ? 'accidentRules.18_6.1'
          : 'accidentRules.12_2.1',
    )
    if (commute)
      step(
        '通勤災害の一部負担金',
        '休業給付からの一度の控除は、病院での支払いと分けます。',
        charge,
        'accidentRules.44_2.1',
      )
    const method = direct
      ? '必要な療養は原則として窓口での治療費負担がありません。請求書を受診した病院に提出します。'
      : 'いったん治療費を支払い、領収書や医師の証明などをそろえて、所轄の労働基準監督署長へ費用を請求します。'
    return result(
      'calculated',
      `様式${form}を${destination}`,
      method + (commute ? ' 通勤では休業給付から一部負担金が差し引かれる場合があります。' : ''),
      { form, direct: direct ? 1 : 0 },
    )
  },
})

export const protectionFloor = 4350
export const waitingDays = 3
const dailyBasis = integer(
  '休業給付基礎日額',
  '円',
  protectionFloor,
  10000000,
  '算定済みの日額です。2026年8月以降の通常の支給を想定しています。日給・月給・年収は入力できません。',
)
const fullOnly =
  '療養のため丸一日働けず、賃金を受けない日が対象です。複数就業、部分就労、有給、年金との調整、支給制限等がある場合は個別に確認します。'
const specialReview =
  '部分就労や賃金の支払いがある日、複数の勤務先、年金との併給や支給制限等は、この計算では扱いません。日ごとの出勤と支給状況を確認してください。'
const beforeCharge = '通勤災害の一部負担金や他の給付との調整前です。'
function daily(basis: number, step: StepFn) {
  const benefit = Math.floor((basis * 60) / 100),
    addition = Math.floor((basis * 20) / 100)
  step(
    '1日ごとの内訳',
    `${yen(basis)} × 60％ ＝ ${yen(benefit)}。特別支給金は20％で${yen(addition)}。それぞれ1円未満を切り捨てます。`,
    workDay,
    commuteDay,
    special,
    'publicRound.2.1',
    'workAccident.8_2.1',
  )
  return { benefit, addition, perDay: benefit + addition }
}
const accdays = conditionalRule({
  id: 'accdays',
  area,
  name: '労災の待期と休業日数',
  question: '労災で5日休んだら休業給付は何日分？ 最初の3日は誰が補償する？',
  primary: workDay,
  scope: '一つの災害で最初の休業日から数えます。' + fullOnly + '給付額は全日同じ日額の試算です。',
  reading: [g.wait, g.cover, g.allow, g.forms],
  fields: {
    incident,
    absence: choice(
      '期間内の働き方と賃金',
      {
        full: '全日、療養で働けず賃金なし',
        part: '一部就労・賃金あり・有休を含む',
        unsure: '複数就業・他の給付との調整・不明など',
      },
      '初日を含め全日休業で、就業先は1か所、他の給付との調整や支給制限もない場合を計算します。',
    ),
    lostDays: integer(
      '初日からの対象休業日数',
      '日',
      1,
      365,
      '同じ災害で働けず賃金を受けない日を初回から通算。入院日数や実際に欠勤した所定労働日数とは異なることがあります。',
    ),
    payment: choice('金額の試算', {
      count: 'まず日数を知りたい',
      amount: '確定した同じ基礎日額で金額も試算',
    }),
    dailyBasis,
  },
  inactive: (f) =>
    f.incident === 'unsure'
      ? ['absence', 'lostDays', 'payment', 'dailyBasis']
      : f.absence === 'part' || f.absence === 'unsure'
        ? ['lostDays', 'payment', 'dailyBasis']
        : !f.lostDays || f.lostDays <= waitingDays
          ? ['payment', 'dailyBasis']
          : f.payment !== 'amount'
            ? ['dailyBasis']
            : [],
  run({ incident, absence, lostDays, payment, dailyBasis }, step) {
    step(
      '休業の要件',
      '療養のため働けず、賃金を受けない日を確認します。',
      workDay,
      'workAccident.22_2.1',
      commuteDay,
      'workAccident.14_2.1',
    )
    if (incident === 'unsure') return review(unknownIncident)
    if (absence !== 'full' || !lostDays) return review(specialReview)
    const waiting = Math.min(waitingDays, lostDays),
      paid = lostDays - waiting,
      company = incident === 'work' ? waiting : 0
    const waitDetail = company
      ? `最初の${waiting}日は会社が平均賃金の60％を休業補償します。`
      : '通勤災害の待期中は、労基法上の会社の休業補償義務はありません。'
    step('待期中の扱い', waitDetail, 'labor.75.1', workWait, 'labor.84.1', workDay, commuteDay)
    const period = { waiting, paid, company }
    if (!paid)
      return result(
        'calculated',
        '労災保険からの休業給付はまだ0日分',
        waitDetail + ' 治療に関する給付は別に確認できます。',
        period,
      )
    const commute = incident === 'commute',
      form = commute ? '第16号の6' : '第8号'
    step(
      '4日目からの請求',
      `${lostDays}日 − ${waiting}日 ＝ ${paid}日分。様式${form}を所轄の労働基準監督署長へ。`,
      commute ? 'accidentRules.18_7.1' : 'accidentRules.13.1',
      commute ? commuteDay : workDay,
      special,
    )
    const heading = `${commute ? '休業給付' : '休業補償給付'}は${paid}日分`
    if (payment !== 'amount' || !dailyBasis)
      return result(
        'calculated',
        heading,
        waitDetail + ' 4日目からは保険給付60％と休業特別支給金20％です。',
        period,
      )
    const amounts = daily(dailyBasis, step),
      subtotal = amounts.perDay * paid
    step(
      '支給対象分の試算',
      `${yen(amounts.perDay)} × ${paid}日。待期中の会社の補償は加算しません。`,
      workDay,
      commuteDay,
      special,
      charge,
    )
    return result(
      'calculated',
      `${heading}、計${yen(subtotal)}の見込み`,
      waitDetail + ' 合計には休業特別支給金を含みます。' + beforeCharge,
      { ...period, ...amounts, subtotal },
    )
  },
})
const accpay = conditionalRule({
  id: 'accpay',
  area,
  name: '労災の休業給付と特別支給金の日額',
  question: '労災の休業補償給付と休業特別支給金は1日いくら？',
  primary: workDay,
  scope: '2026年8月以降の業務・通勤災害の休業1日当たり。' + fullOnly,
  reading: [g.allow, g.wait, g.slide],
  fields: {
    benefitDay: choice(
      '金額を確認する日',
      {
        eligible: '4日目以降の全休・賃金なしの日',
        waiting: '最初の3日間の全休・賃金なしの日',
        special: '部分就労・有休・賃金の支払いあり',
        unsure: '併給・複数就業・不明など',
      },
      fullOnly,
    ),
    dailyBasis,
  },
  inactive: (f) => (f.benefitDay === 'eligible' ? [] : ['dailyBasis']),
  run({ benefitDay, dailyBasis }, step) {
    step(
      '給付の始まり',
      '同じ災害の4日目から。最初の3日は待期です。',
      workDay,
      commuteDay,
      special,
      'accidentBenefit.3.2',
    )
    if (benefitDay === 'waiting') {
      step('待期中の会社の補償', '業務災害では会社による補償の確認が必要です。', workWait, 'labor.75.1')
      return result(
        'calculated',
        '待期中の保険給付と特別支給金は0円',
        '業務災害では会社が平均賃金の60％を休業補償します。通勤災害はこの義務の対象外です。',
        { benefit: 0, addition: 0, perDay: 0 },
      )
    }
    if (benefitDay !== 'eligible' || !dailyBasis) return review(specialReview)
    const amounts = daily(dailyBasis, step)
    return result(
      'calculated',
      `特別支給金を含めて1日${yen(amounts.perDay)}`,
      `保険給付${yen(amounts.benefit)}と休業特別支給金${yen(amounts.addition)}の合計です。` + beforeCharge,
      amounts,
    )
  },
})
const accbase = conditionalRule({
  id: 'accbase',
  area,
  name: '月末締めの労災給付基礎日額',
  question: '月末締めの月給制で労災の給付基礎日額を計算すると？',
  primary: 'workAccident.8.1',
  scope:
    '2026年8月1日から基準日までに起きた業務・通勤事故で、直前3か月を通じ月給制・月末締めの1社勤務。除外期間、休業歴、賃金の特例、スライドや年齢別調整等は対象外です。',
  reading: [g.allow, g.minimum, g.slide],
  fields: {
    wageCase: choice(
      '事故と賃金計算の前提',
      {
        standard: '2026年8月以降、月末締めの月給制で通常の3か月',
        other: '別の締日・日給・時給・期間不足など',
        unsure,
      },
      '勤務先は1か所、除外期間や休業がなく、月給のみで特例やスライドを使わない場合です。',
    ),
    injuryMonth: integer('事故が起きた月（2026年）', '月', 8, 12, '2026年8月から基準日までを扱います。'),
    priorWages: integer(
      '事故前3か月の対象賃金総額',
      '円',
      1,
      900000000,
      '事故月の前月末までの3か月分の合計額。臨時の賃金や3か月を超える期間ごとの賞与などを除いてください。',
    ),
  },
  inactive: (f) => (f.wageCase === 'standard' ? [] : ['injuryMonth', 'priorWages']),
  run({ wageCase, injuryMonth, priorWages }, step) {
    step(
      '平均賃金に基づく計算',
      '直前の締日を起点に3か月の賃金を暦日数で割ります。',
      'labor.12.1',
      'labor.12.2',
      'labor.12.3',
      'labor.12.4',
      'workAccident.8.1',
      'workAccident.8.3',
    )
    if (wageCase !== 'standard' || !priorWages || !injuryMonth)
      return review('日給や時給の最低保障、除外期間、複数の勤務先、別の締日や事故日などを確認してください。')
    // The month-end windows available here run from May–July through September–November 2026.
    const calendarDays = injuryMonth === 12 ? 91 : 92
    const rounded = Math.ceil(priorWages / calendarDays)
    step(
      '平均賃金相当額の端数',
      `${injuryMonth - 3}月から${injuryMonth - 1}月の${yen(priorWages)} ÷ ${calendarDays}日。1円未満を切り上げると${yen(rounded)}。`,
      'workAccident.8_5.1',
    )
    const basis = Math.max(rounded, protectionFloor)
    step(
      '最低保障の確認',
      `スライド等のない範囲で、2026年8月以降の自動変更対象額${yen(protectionFloor)}と比べます。`,
      'workAccident.8.2',
      'accidentRules.9.1',
      'accidentRules.9.2',
      'accidentRules.9.3',
      'accidentRules.9.4',
      'workAccident.8_2.1',
    )
    return result(
      'calculated',
      `給付基礎日額の目安は${yen(basis)}`,
      (rounded < protectionFloor ? '最低保障額を適用しています。' : '') +
        '休業給付などの計算に使う基準額です。実際に支給される額は別に計算します。',
      { calendarDays, rounded, basis },
    )
  },
})

const acccharge = conditionalRule({
  id: 'acccharge',
  area,
  name: '通勤災害の一部負担金',
  question: '通勤災害で最初の休業給付からいくら引かれる？',
  primary: charge,
  scope:
    '同一の通勤災害による療養給付についての一部負担金です。治療費の窓口精算、第三者との示談、損害賠償や休業給付全体の額とは分けて確認します。',
  reading: [g.charge, g.ontheway],
  fields: {
    firstPayment: choice('同じ通勤災害での給付と事故の状況', {
      both: '第三者行為でなく、療養給付と初回の休業給付あり',
      outside: '療養給付・休業給付の片方または両方なし',
      third: '第三者の行為による事故',
      settled: '同一の通勤災害ですでに負担済み',
      unsure,
    }),
    workerHealth: choice(
      '被保険者の区分',
      { regular: '日雇特例被保険者に当たらない', special: '健康保険法の日雇特例被保険者', unsure },
      '雇用期間の短さや日払いだけでは決められません。',
    ),
    careTotal: integer(
      'この療養に要した費用の総額',
      '円',
      1,
      1000000000,
      '一部負担の上限と比べるため、実際の療養費総額を入力します。窓口へ払った一部の額とは異なります。',
    ),
  },
  inactive: (f) =>
    f.firstPayment !== 'both'
      ? ['workerHealth', 'careTotal']
      : f.workerHealth === 'unsure'
        ? ['careTotal']
        : [],
  run({ firstPayment, workerHealth, careTotal }, step) {
    step(
      '対象と除外',
      '同じ通勤災害で一度だけ確認します。第三者行為による事故、休業給付なし、納付済みなどは除きます。',
      charge,
      'workAccident.31.2',
      'accidentRules.44_2.1',
    )
    if (firstPayment === 'unsure')
      return review('療養給付と休業給付の有無、第三者による事故か、すでに負担済みかを確認してください。')
    if (firstPayment !== 'both')
      return result(
        'calculated',
        '今回の一部負担金は0円',
        'この通勤災害について新たに一部負担金はかかりません。治療費や損害賠償の精算は別です。',
        { deduction: 0 },
      )
    step(
      '負担の上限',
      '原則200円。日雇特例被保険者は100円で、実費が下回るときは実費までです。',
      'accidentRules.44_2.2',
      'health.3.2',
    )
    if (!workerHealth || workerHealth === 'unsure' || !careTotal)
      return review('健康保険法の日雇特例被保険者に当たるかを確認してください。')
    const limit = workerHealth === 'special' ? 100 : 200
    const deduction = Math.min(limit, careTotal)
    step(
      '休業給付からの控除',
      `${yen(limit)}と療養費${yen(careTotal)}の低い方です。`,
      charge,
      'workAccident.31.3',
      'accidentRules.44_2.3',
    )
    return result(
      'calculated',
      `初回の休業給付から${yen(deduction)}を控除`,
      '同じ通勤災害では一度だけです。通院回数や休業日数を掛けません。',
      { deduction, limit },
    )
  },
})

export const claimOptions = {
  care: ['療養費の立替分', '療養費を支出した日ごとの翌日', 2],
  absence: ['休業（補償）給付', '賃金を受けない日ごとの翌日', 2],
  disability: ['障害（補償）給付', '傷病が治った日（症状固定を含む）の翌日', 5],
  survivors: ['遺族（補償）給付', '被災労働者が亡くなった日の翌日', 5],
  funeral: ['葬祭料・葬祭給付', '被災労働者が亡くなった日の翌日', 2],
  nursing: ['介護（補償）給付', '介護を受けた月の翌月1日', 2],
} as const
const accclaim = rule({
  id: 'accclaim',
  area,
  name: '労災給付の請求時効',
  question: '労災の休業補償給付はいつから何年で時効？',
  primary: 'workAccident.42.1',
  reading: [g.claim, g.charge, g.cover],
  scope:
    '請求権の種類ごとの一般的な期間と起算点です。請求済み、時効の完成猶予・更新、給付間の関係、期間末日の特例や個別の請求可否は扱いません。',
  fields: {
    claimType: choice('請求する給付', {
      care: '立て替えた療養費',
      absence: '休業給付・休業補償給付',
      disability: '障害給付・障害補償給付',
      survivors: '遺族給付・遺族補償給付',
      funeral: '葬祭料・葬祭給付',
      nursing: '介護給付・介護補償給付',
      unsure,
      death: '葬祭料と遺族給付を比較',
      treatment: '療養費と休業給付を比較',
      all: '6種類の時効を一覧で確認',
    }),
  },
  run({ claimType }, step) {
    step(
      '給付別の消滅時効',
      '権利を行使できる時点が給付ごとに異なります。事故日から一律に数えません。',
      'workAccident.42.1',
    )
    if (claimType === 'unsure')
      return review(
        'どの給付を請求するか確認してください。指定病院で直接受けた療養と、費用の立替分の請求も区別します。',
      )
    if (claimType === 'death' || claimType === 'treatment' || claimType === 'all') {
      const groups = {
        death: ['funeral', 'survivors'],
        treatment: ['care', 'absence'],
        all: ['care', 'absence', 'disability', 'survivors', 'funeral', 'nursing'],
      } as const
      const values: Record<string, number> = {}
      for (const kind of groups[claimType]) {
        const [name, from, years] = claimOptions[kind]
        step(name, `${from}から${years}年です。`, 'workAccident.42.1')
        values[kind] = years
      }
      const headline =
        claimType === 'death'
          ? '葬祭料は2年、遺族給付は5年'
          : claimType === 'treatment'
            ? '立替分と休業給付は原則どちらも2年'
            : '労災の請求時効は給付別に2年または5年'
      const detail =
        claimType === 'death'
          ? 'ともに被災労働者が亡くなった日の翌日から数えます。'
          : claimType === 'treatment'
            ? '支出日と賃金を受けなかった日を区別し、それぞれの日の翌日から数えます。'
            : '給付により期間と起算点が違います。療養は立替費用の請求です。'
      return result(
        'calculated',
        headline,
        detail + ' 期限が近い場合は早めに所轄の労働基準監督署へ確認してください。',
        values,
      )
    }
    const [name, from, years] = claimOptions[claimType]
    step(name, `${from}から${years}年です。`, 'workAccident.42.1')
    return result(
      'calculated',
      `${name}は原則${years}年`,
      `${from}から数えます。個別の期限が迫っている場合は、早めに所轄の労働基準監督署へ確認してください。`,
      { from, years },
    )
  },
})
const accassist = rule({
  id: 'accassist',
  area,
  name: '労災申請と事業主の協力',
  question: '会社が労災の証明を拒否しても本人が請求できる？',
  primary: 'accidentRules.23.2',
  inputRefs: () => [
    'accidentRules.23.2',
    'accidentRules.23.1',
    applicability,
    'workPremium.3.1',
    'workAccident.12_5.1',
  ],
  scope:
    '強制適用事業で働く民間の労働者の手続です。労働者性、任意適用、特別加入、通勤や業務との因果関係、給付決定は別に確認します。',
  reading: [g.refuse, g.uninsured, g.charge],
  fields: {
    difficulty: choice('申請で困っていること', {
      refused: '労災の請求に必要な証明を会社から得られない',
      unregistered: '強制適用だが会社が未手続',
      retired: '事故後に退職した',
      assistance: '事故のため本人が手続をするのが困難',
      unsure,
    }),
  },
  run({ difficulty }, step) {
    step('適用関係', '労災保険が強制適用される事業の労働者を想定します。', applicability, 'workPremium.3.1')
    if (difficulty === 'unsure')
      return review(
        '働き方と契約、勤務先の適用関係、申請できない理由を整理して、所轄の労働基準監督署に確認してください。',
      )
    if (difficulty === 'assistance') {
      step(
        '手続の助力',
        '事故のため本人が請求などを行うことが困難なら、事業主は助力しなければなりません。',
        'accidentRules.23.1',
      )
      return result(
        'calculated',
        '事業主に手続を助ける義務があります',
        '必要な証明や手続の支援を求め、進まない場合は所轄の労働基準監督署へ相談してください。',
        { support: 1 },
      )
    }
    let reason: string
    if (difficulty === 'refused') {
      reason =
        '必要な証明を求められた事業主には速やかに証明する義務があります。証明を得られない事情を伝えてください。'
      step('事業主の証明', reason, 'accidentRules.23.2')
    } else if (difficulty === 'retired') {
      reason = '退職しても、それだけで保険給付を受ける権利は変わりません。'
      step('退職後の権利', reason, 'workAccident.12_5.1')
    } else {
      reason = '強制適用なら会社が届出をしていなくても、適用事業を開始した日に保険関係が成立します。'
      step('未手続と保険関係', reason, 'workPremium.3.1', 'workPremium.4_2.1', 'workAccident.31.1')
    }
    return result(
      'calculated',
      'この事情があっても請求できます',
      reason +
        ' 会社に支給の決定権はありません。請求と認定は別です。事業場を管轄する労働基準監督署へ相談してください。',
      { claim: 1 },
    )
  },
})

const immediate = 'safetyRules.97.1',
  quarter = 'safetyRules.97.2'
const injuryreport = conditionalRule({
  id: 'injuryreport',
  area,
  name: '労働者死傷病報告の時期',
  question: '仕事中のけがで休業3日。会社の労働者死傷病報告はいつまで？',
  primary: immediate,
  reading: [g.report],
  scope:
    '事業者が労働安全衛生規則97条に基づき行う報告です。就業中のけがなど対象に該当し、休業日数が確定している場合。通常の通勤中の事故、別の事故報告・労災申請、遅れての休業、休業の見込みが変わる場合は別に確認します。',
  fields: {
    reportCase: choice('報告の対象となる状況', {
      death: '対象となる労働災害等で死亡',
      injury: '就業中のけがなど対象となる労働災害等で生存',
      unsure: '通勤中の事故・対象か不明など',
    }),
    awayDays: integer(
      '死傷病報告上の休業日数',
      '日',
      0,
      3650,
      '労災保険の待期3日を差し引かず、所定の数え方で確認した日数です。',
    ),
    occurredMonth: integer('労働災害等が発生した月', '月', 1, 12, '発生後すぐに休業したケースです。'),
  },
  inactive: (f) =>
    f.reportCase !== 'injury'
      ? ['awayDays', 'occurredMonth']
      : f.awayDays && f.awayDays < 4
        ? []
        : ['occurredMonth'],
  run({ reportCase, awayDays, occurredMonth }, step) {
    step('報告対象', '対象の労働災害等による死亡または休業の有無を確認します。', 'safety.100.1', immediate)
    if (reportCase === 'unsure')
      return review(
        '発生場所と就業状況、死亡や休業の事実を確認してください。通勤災害に当たることだけではこの報告の対象か決まりません。',
      )
    if (reportCase === 'injury' && awayDays === 0)
      return result(
        'calculated',
        '死亡も休業もなければ、この報告は不要',
        '事故の種類に応じた別の報告や、労災保険での治療費請求は別に確認してください。',
        { timing: 'none' },
      )
    const where =
      '所轄の労働基準監督署長へ原則電子申請します。電子申請が困難な場合は当分の間、書面も可能です。'
    if (reportCase === 'death' || (awayDays ?? 0) >= 4) {
      step('遅滞なく報告', '死亡または休業4日以上は、四半期のまとめ報告を待ちません。', immediate, quarter)
      return result('calculated', '会社は遅滞なく報告します', where, { timing: 'prompt' })
    }
    if (!occurredMonth) return review('労働災害等の発生月を確認してください。')
    const end = 3 * Math.ceil(occurredMonth / 3),
      next = end === 12
    const month = next ? 1 : end + 1
    step('休業1〜3日', `${end - 2}月から${end}月の分をまとめ、その翌月末日までに報告します。`, quarter)
    return result(
      'calculated',
      `${next ? '翌年' : ''}${month}月末日までに報告`,
      where + ' 休日による具体的な期限の扱いは別に確認してください。',
      { timing: 'quarter', month, nextYear: next ? 1 : 0 },
    )
  },
})
const acccover = conditionalRule({
  id: 'acccover',
  area,
  name: '仕事中のけがと労災の適用',
  question: 'アルバイトの仕事中にけがをしたら労災の対象になる？',
  primary: 'workAccident.7.1',
  reading: [g.delivery, g.business, g.operation],
  scope:
    '労災保険が適用される民間の事業で働く労働者の負傷について、業務との関係を確認します。疾病、複数業務要因、特別加入、公務災害、任意適用事業や損害賠償は個別に確認します。',
  fields: {
    workerCase: choice(
      '事業と働き方',
      {
        employee: '適用事業で雇われて働く労働者',
        part: '適用事業で雇われたパート・アルバイト',
        unsure: '自営・業務委託・公務員・適用関係不明など',
      },
      '使用され賃金が支払われる実態を確認します。雇用契約の名称だけでは決まりません。',
    ),
    injuryCause: choice(
      'けがの原因と仕事の関係',
      {
        task: '指示された業務や作業が原因',
        site: '休憩中などで事業場の設備や管理状況が原因',
        private: '業務や設備と無関係な私的行為のみが原因',
        unsure: '通勤中・災害・暴行・故意・原因不明など',
      },
      '単に仕事中に起きたというだけでは、業務との因果関係を確認できません。特殊な事情がある場合は個別確認を選んでください。',
    ),
  },
  inactive: (f) => (f.workerCase === 'unsure' ? ['injuryCause'] : []),
  run({ workerCase, injuryCause }, step) {
    step(
      '保険が適用される働き方',
      '労災保険が適用される事業の労働者なら、パート・アルバイトも含まれます。',
      'labor.9.1',
      applicability,
      'workAccident.3.2',
    )
    if (workerCase === 'unsure')
      return review(
        '契約と実際の指揮命令、報酬の性質、適用事業かを確認してください。自営や業務委託でも実態や特別加入によって扱いが変わり得ます。',
      )
    step(
      '業務との因果関係',
      '業務や事業場の設備などと、負傷の原因とのつながりが必要です。',
      'workAccident.7.1',
      'workAccident.12_8.1',
      'labor.75.1',
    )
    if (injuryCause === 'unsure' || !injuryCause)
      return review(
        '発生時刻、場所、作業内容、指示や設備の状況を整理して労働基準監督署へ。通勤中のけがは別に経路と方法も確認します。',
      )
    if (injuryCause === 'private')
      return result(
        'unmet',
        'この前提では業務上の負傷に当たりません',
        '業務や設備との関係が全くない私的行為だけが原因の場合です。事実や原因に争いがあるときは労基署で確認してください。',
        { related: 0 },
      )
    const reason =
      injuryCause === 'site'
        ? '休憩中でも事業場の設備や管理状況が原因なら、業務との関係が認められ得ます。'
        : '会社の指示に基づく業務が原因の負傷は、原則として業務災害の対象です。'
    return result(
      'met',
      '業務災害に当たる可能性があります',
      reason +
        ' 病院で仕事中のけがであることを伝え、請求先の労働基準監督署へ相談してください。実際の認定は監督署長が行います。',
      { related: 1 },
    )
  },
})
export const accidentRules = [
  acccover,
  commuteway,
  accmed,
  accdays,
  accpay,
  accbase,
  acccharge,
  accclaim,
  accassist,
  injuryreport,
]
