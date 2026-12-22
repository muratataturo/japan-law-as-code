import { choice, date, integer, invalid, result, review, rule, scope, type StepFn } from '../engine.ts'
import { gate } from './applicability.ts'
import { civilRange, dayAfter, displayDate as display, lastDay, weekday } from './dates.ts'
import { holidayOn } from './holidays.ts'

export const successionGuides = {
  abandon: {
    title: '裁判所「相続の放棄の申述」',
    url: 'https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_06_13/index.html',
  },
  extend: {
    title: '裁判所「相続の承認又は放棄の期間の伸長」',
    url: 'https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_06_25/index.html',
  },
  former: {
    title: '国税庁「納税者が死亡したときの確定申告（準確定申告）」',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2022.htm',
  },
  filing: {
    title: '国税庁「相続税の申告と納税」',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4205.htm',
  },
  giftfile: {
    title: '国税庁「贈与税の申告と納税」',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/zoyo/4429.htm',
  },
  legitime: {
    title: '裁判所「遺留分侵害額の請求調停」',
    url: 'https://www.courts.go.jp/saiban/syurui/syurui_kazi/lkazi_07_26/index.html',
  },
  real: {
    title: '大阪市「相続登記の申請義務化」',
    url: 'https://www.city.osaka.lg.jp/zaisei/page/0000621703.html',
  },
  lawaddr: {
    title: '室蘭市「住所等変更登記の義務化」',
    url: 'https://www.city.muroran.lg.jp/life/?content=9541',
  },
  tax: {
    title: '国税庁「国税通則法」税務大学校講本・期限の特例',
    url: 'https://www.nta.go.jp/about/organization/ntc/kohon/tuusoku/pdf/all.pdf#page=20',
  },
  move: {
    title: '横浜市「窓口での転入届」',
    url: 'https://www.city.yokohama.lg.jp/kurashi/koseki-zei-hoken/todokede/koseki-juminhyo/todokede-touroku/jyumin/tennyuu_shigai/mado.html',
  },
  within: {
    title: '大阪市「転居届」',
    url: 'https://www.city.osaka.lg.jp/shimin/page/0000369826.html',
  },
  family: {
    title: '大阪市「世帯変更届」',
    url: 'https://www.city.osaka.lg.jp/shimin/page/0000369828.html',
  },
  dead: {
    title: '横浜市「死亡届」',
    url: 'https://www.city.yokohama.lg.jp/kurashi/koseki-zei-hoken/todokede/koseki-juminhyo/todokede-touroku/koseki/shiboutodoke.html',
  },
  resident: {
    title: '広島市「住所変更などの届出期間」',
    url: 'https://www.city.hiroshima.lg.jp/faq/koseki/1001558/1001860.html',
  },
  out: {
    title: '広島市「転入・転出届を事前に出してもいいですか」',
    url: 'https://www.city.hiroshima.lg.jp/faq/koseki/1001558/1001857.html',
  },
}
const g = successionGuides
const range =
  '現行制度の通常の期間を計算します。制度改正前、起算時刻が午前0時、特別な延長などは別に確認してください。'
const unadjusted = '休日調整前の暦上の末日です。窓口の取扱いを早めに確認してください。'
const past = 'この日を現行制度で計算できません。適用当時の法令と期限を確認してください。'
const civilDate = (d: string) => civilRange(d) && d >= '2019-07-01'
const known = () =>
  date(
    '自分に相続が始まったと知った日',
    '死亡日と違うことがあります。自分が相続人となったことを知った日を確認してください。',
  )
const renounceScope = gate(
  '未成年者・成年被後見人の法定代理人、再転相続、財産の処分や後日見つかった債務、期間の伸長等が関係するときは家庭裁判所や専門家に確認してください。',
  'civil.915.1',
  'civil.916.1',
  'civil.917.1',
  'civil.921.1',
  'civil.938.1',
)
const renounce = rule({
  id: 'renounce',
  area: '相続',
  name: '相続放棄の熟慮期間',
  question: '相続を放棄するなら、いつまでに家庭裁判所へ？',
  primary: 'civil.915.1',
  scope: '成年の相続人の通常の3か月。放棄が受理されるかや単純承認の成否は判断しません。' + range,
  reading: [g.abandon, g.extend],
  fields: {
    known: known(),
    applicability: scope(
      '相続人と事情',
      '成人本人・財産処分や期間延長などなし',
      '未成年、財産処分、再転相続、後から判明した債務など',
    ),
  },
  incompleteReview: renounceScope.hold,
  run({ known, applicability }, step) {
    if (applicability === 'review') return renounceScope.stop(step)
    if (!civilDate(known)) return review(past)
    const first = dayAfter(known),
      end = lastDay(first, 3)
    step(
      'いつから数えるか',
      display(known) + 'に自分に相続が始まったと知り、その翌日から数えます。',
      'civil.915.1',
      'civil.140.1',
    )
    step(
      '暦で3か月',
      display(first) + 'から数え、' + display(end) + 'が調整前の末日です。',
      'civil.141.1',
      'civil.143.1',
      'civil.143.2',
    )
    step(
      '家庭裁判所へ',
      '放棄には申述が必要です。調査が間に合わなければ、期間内に伸長の申立てを検討してください。',
      'civil.938.1',
      'civil.915.1',
    )
    return result(
      'calculated',
      '3か月の目安は' + display(end),
      '家庭裁判所への申述を要します。調査が間に合わないときは期間内に伸長の申立てを。' + unadjusted,
      { first, end },
    )
  },
})
const legitimeScope = gate(
  '改正前の相続、侵害の認識、権利行使の有無や時効の完成猶予・更新などは専門家に確認してください。',
  'civil.1048.1',
)
const legitime = rule({
  id: 'legitime',
  area: '相続',
  name: '遺留分侵害額請求の期間',
  primary: 'civil.1048.1',
  question: '遺留分を侵害されたとき、1年と10年の目安は？',
  scope: '2019年7月1日以後に開始した相続の期間の比較。請求権や時効消滅の成否、侵害額は判定しません。' + range,
  reading: [g.legitime],
  fields: {
    opened: date('相続開始日', '通常は亡くなった日です。'),
    discovered: date(
      '相続の開始と侵害の両方を知った日',
      '遺留分を侵害する贈与または遺贈があったことも知った日です。',
    ),
    applicability: scope(
      '請求の状況',
      '未行使・認識日に争いなし・猶予や更新なし',
      '請求済み、認識日の争い、特別な事情あり',
    ),
  },
  incompleteReview: legitimeScope.hold,
  run({ opened, discovered, applicability }, step) {
    if (applicability === 'review') return legitimeScope.stop(step)
    if (discovered < opened)
      return invalid('相続開始を知った日は相続開始日以降です。', 'discovered', 'opened')
    if (!civilDate(opened) || !civilDate(discovered)) return review(past)
    const shortEnd = lastDay(dayAfter(discovered), 12),
      longEnd = lastDay(dayAfter(opened), 120)
    const end = shortEnd < longEnd ? shortEnd : longEnd
    step(
      '侵害を知ってから1年',
      display(discovered) + 'の翌日から1年を数えると' + display(shortEnd) + 'です。',
      'civil.1048.1',
      'civil.140.1',
      'civil.143.2',
    )
    step(
      '相続開始から10年',
      display(opened) + 'の翌日から10年を数えると' + display(longEnd) + 'です。',
      'civil.1048.1',
      'civil.143.1',
      'civil.143.2',
    )
    return result(
      'calculated',
      '先に来る目安は' + display(end),
      '相手方への意思表示が必要です。調停の申立てだけでは足りません。休日等は未調整で、権利消滅の判断は含みません。',
      { shortEnd, longEnd, end },
    )
  },
})

const taxGuides = [g.tax]
const nationalHolidayRefs = ['holiday.2.1', 'holiday.3.1', 'holiday.3.2', 'holiday.3.3']
export function taxPeriod(first: string, end: string, step: StepFn, caption: string) {
  let adjusted = end
  while (true) {
    const h = holidayOn(adjusted)
    if (h === undefined)
      return review('休日を確認できる末日は2022〜2027年です。税務署や国税庁で期限を確認してください。')
    const md = adjusted.slice(5)
    const reason =
      h?.name ??
      ([0, 6].includes(weekday(adjusted)) ? '土日' : md <= '01-03' || md >= '12-29' ? '年末年始' : '')
    if (!reason) break
    step(
      '国税の期限の特例',
      display(adjusted) + 'は' + reason + 'のため翌日に繰り延べます。',
      'tax.10.2',
      'taxOrder.2.2',
      ...(h ? nationalHolidayRefs : []),
    )
    adjusted = dayAfter(adjusted)
  }
  step('申告・納付の期限', display(adjusted) + 'は繰延べの対象外です。', 'tax.10.2', 'taxOrder.2.2')
  return result(
    'calculated',
    caption + 'は' + display(adjusted) + 'まで',
    '申告が必要な場合の通常の申告・納付期限です。' +
      (adjusted === end ? '繰延べはありません。' : '休日調整前は' + display(end) + 'です。'),
    { first, end, adjusted },
  )
}
const taxScope =
  '国内の通常の申告・納付期限。申告が必要かは別途確認してください。特別な延長、出国・住所移転に伴う期限、還付申告は扱いません。休日表は2022〜2027年。'
const filingContext = () =>
  scope('申告の前提', '国内で申告が必要・出国や特別な延長なし', '申告要否が不明、出国、還付、延長など')
function deathReturn(income: boolean) {
  const primary = income ? 'income.125.1' : 'estate.27.1'
  const filingScope = gate(
    '納税義務、所得や財産の範囲、出国や災害等の延長がある場合の期限は税務署などで確認してください。',
    primary,
    'tax.10.2',
    'taxOrder.2.1',
  )
  const months = income ? 4 : 10
  const title = income ? '準確定申告' : '相続税の申告'
  return rule({
    id: income ? 'lastreturn' : 'estatefile',
    area: '税金',
    name: title + '期限',
    question: income ? '亡くなった方の所得税の準確定申告はいつまで？' : '相続税の申告・納税はいつまで？',
    primary,
    scope:
      (income
        ? '居住者の死亡年分と、前年分の申告期限までに未申告で死亡した場合の前年分。'
        : '相続人本人が相続で取得した場合。') + taxScope,
    reading: [income ? g.former : g.filing, ...taxGuides],
    fields: { known: known(), applicability: filingContext() },
    incompleteReview: filingScope.hold,
    run({ known, applicability }, step) {
      if (applicability === 'review') return filingScope.stop(step)
      if (!civilDate(known)) return review(past)
      const first = dayAfter(known),
        end = lastDay(first, months)
      step(
        '相続を知った日の翌日',
        display(known) + 'に知り、' + display(first) + 'から数えます。',
        primary,
        ...(income ? ['income.124.1'] : []),
        'tax.10.1',
      )
      step(
        '暦で' + months + 'か月',
        display(end) + 'が通常の申告・納付期限です。ここから休日を確認します。',
        primary,
        income ? 'income.129.1' : 'estate.33.1',
        'tax.10.1',
      )
      return taxPeriod(first, end, step, title)
    },
  })
}
const giftScope = gate(
  '申告が必要な贈与か、国外への移転や特別な延長があるかを確認してください。',
  'estate.28.1',
  'estate.33.1',
)
const giftfile = rule({
  id: 'giftfile',
  area: '税金',
  name: '贈与税の申告期間',
  primary: 'estate.28.1',
  question: '贈与税はいつからいつまでに申告・納付する？',
  scope: '2021〜2026年に贈与を受けた人。' + taxScope,
  reading: [g.giftfile, ...taxGuides],
  fields: {
    givenYear: integer('贈与を受けた年', '年', 2021, 2026, '申告する年の前年を西暦で入力してください。'),
    applicability: filingContext(),
  },
  incompleteReview: giftScope.hold,
  run({ givenYear, applicability }, step) {
    if (applicability === 'review') return giftScope.stop(step)
    const next = givenYear + 1,
      first = next + '-02-01',
      end = next + '-03-15'
    step(
      '贈与の翌年',
      display(first) + 'から' + display(end) + 'までが原則の申告期間。納付も提出期限までです。',
      'estate.28.1',
      'estate.33.1',
    )
    return taxPeriod(first, end, step, '贈与税の申告')
  },
})

function registryTerm(kind: 'heir' | 'division' | 'address', day: string, step: StepFn, ref: string) {
  const address = kind === 'address'
  const effective = address ? '2026-04-01' : '2024-04-01'
  const years = address ? 2 : 3
  // When the triggering event predates commencement, the period starts
  // at midnight on the commencement date. On that date a new event
  // during the day is a distinct case. Do not round both to one deadline.
  const transition = day < effective
  const first = transition ? effective : dayAfter(day)
  const end = lastDay(first, years * 12)
  step(
    transition ? '施行前の変更・取得' : '起算日の確認',
    transition
      ? display(effective) + 'の施行時から数え、当日を含めます。'
      : display(day) + 'の日中に生じたため、翌日から数えます。',
    ref,
    'property.r3n24_1.1',
    address ? 'property.r3n24_5.7' : 'property.r3n24_5.6',
    'civil.140.1',
  )
  step(
    '暦で' + years + '年',
    display(first) + 'から数え、' + display(end) + 'が調整前の末日です。',
    ref,
    'civil.141.1',
    'civil.143.1',
    'civil.143.2',
  )
  return result(
    'calculated',
    '申請の目安は' + display(end),
    unadjusted +
      (kind === 'heir'
        ? '遺産分割後の登記や、相続人申告登記をした場合は別に確認が必要です。'
        : kind === 'address'
          ? '住民票の届出とは別の手続きです。'
          : '最初の相続登記の期限も別途確認してください。'),
    { first, end },
  )
}
const inheritanceGate = gate(
  '遺産分割後、遺贈、相続人申告登記、第三者の登記、数次相続、相続開始や取得の認識に争いがあるときは法務局等で確認してください。',
  'property.76_2.1',
  'property.76_2.3',
  'property.76_3.1',
  'property.76_3.2',
)
const landheir = rule({
  id: 'landheir',
  area: '相続',
  name: '相続登記の申請期限',
  primary: 'property.76_2.1',
  question: '土地や家を相続したら、いつまでに登記する？',
  scope:
    '相続により所有権を取得した相続人の基本の申請義務。義務化前の取得にも対応します。午前0時の取得・特例や過料の判断を除きます。',
  reading: [g.real],
  fields: {
    known: known(),
    acquired: date(
      'その不動産の取得を知った日',
      '対象の土地や建物の所有権を自分が取得したと知った日です。亡くなった日とは限りません。',
    ),
    applicability: scope(
      '不動産の状況',
      '相続で取得・登記や申出なし・特別な事情なし',
      '遺贈・遺産分割後・登記や申出済みなど',
    ),
  },
  incompleteReview: inheritanceGate.hold,
  run({ known, acquired, applicability }, step) {
    if (applicability === 'review') return inheritanceGate.stop(step)
    if (!civilRange(known) || !civilRange(acquired)) return review(past)
    const both = known > acquired ? known : acquired
    step(
      '2つの事実を知った日',
      '自分への相続開始は' +
        display(known) +
        '、所有権の取得は' +
        display(acquired) +
        'に認識。両方がそろうのは' +
        display(both) +
        'です。',
      'property.76_2.1',
    )
    return registryTerm('heir', both, step, 'property.76_2.1')
  },
})
const divisionGate = gate(
  '最初の登記の内容、相続人申告登記の申出、分割による持分の変化、第三者の申請の有無を法務局等で確認してください。',
  'property.76_2.2',
  'property.76_2.3',
  'property.76_3.4',
  'property.76_3.5',
)
const landdivide = rule({
  id: 'landdivide',
  area: '相続',
  name: '遺産分割後の追加登記',
  primary: 'property.76_2.2',
  question: '相続登記や申告の後に遺産分割が成立したら、いつまでに登記する？',
  scope:
    '法定相続分で登記した後にその持分を超えて取得、または相続人申告登記の申出の後に取得した場合の追加義務。通常の日中に成立した分割に限ります。',
  reading: [g.real],
  fields: {
    divided: date('遺産分割の成立日'),
    applicability: choice('分割前の手続きと取得内容', {
      share: '法定相続分の登記後に持分を超えて取得・未登記',
      notice: '申告登記の申出後に取得・法定相続分等の登記なし',
      review: 'ほかの登記・申出なし・不明な点あり',
    }),
  },
  inputRefs: ({ applicability }) =>
    applicability === 'notice'
      ? ['property.76_3.4']
      : applicability === 'share'
        ? ['property.76_2.2']
        : ['property.76_2.2', 'property.76_3.4'],
  incompleteReview: divisionGate.hold,
  run({ divided, applicability }, step) {
    if (applicability === 'review') return divisionGate.stop(step)
    if (!civilRange(divided)) return review(past)
    const reported = applicability === 'notice'
    const ref = reported ? 'property.76_3.4' : 'property.76_2.2'
    step(
      '先行する手続き',
      reported
        ? '相続人申告登記の申出後に所有権を取得しました。'
        : '法定相続分で登記後、その分を超えて取得しました。',
      ref,
    )
    if (reported && divided < '2024-04-01')
      return invalid(
        '相続人申告登記の制度開始前の日付です。分割日と申出の有無を確認してください。',
        'divided',
        'applicability',
      )
    return registryTerm('division', divided, step, ref)
  },
})
const nameGate = gate(
  '現在の登記名義人、職権による変更登記、既に手続済みか、相続の有無を法務局等で確認してください。',
  'property.76_5.1',
  'property.r3n24_5.7',
)
const landname = rule({
  id: 'landname',
  area: '暮らし',
  name: '住所・氏名の変更登記',
  primary: 'property.76_5.1',
  question: '引っ越しや改姓で不動産の登記名義人の住所や氏名が変わったら？',
  scope:
    '所有権の登記名義人の住所・氏名等の変更登記。義務化前の変更も含みます。午前0時の変更・特例や過料の判断を除きます。',
  reading: [g.lawaddr],
  fields: {
    changed: date('住所・氏名などの変更日', '届出をした日ではなく、実際に変わった日です。'),
    applicability: scope(
      '名義と登記の状態',
      '所有権の登記名義人・変更登記はまだ',
      '職権登記・申請済み・名義や変更日に不明点あり',
    ),
  },
  incompleteReview: nameGate.hold,
  run({ changed, applicability }, step) {
    if (applicability === 'review') return nameGate.stop(step)
    if (!civilRange(changed)) return review(past)
    return registryTerm('address', changed, step, 'property.76_5.1')
  },
})

const residents = {
  movein: {
    name: '転入届',
    ref: 'resident.22.1',
    guide: g.move,
    event: '新住所に住み始めた日',
    standard: '国内の別の市区町村から転入・通常の届出',
    other: '海外・出生・特別な事情あり',
  },
  movewithin: {
    name: '転居届',
    ref: 'resident.23.1',
    guide: g.within,
    event: '同じ市区町村内で新住所に住み始めた日',
    standard: '同じ市区町村内で転居・通常の届出',
    other: '区をまたぐ移動・特別な事情あり',
  },
  household: {
    name: '世帯変更届',
    ref: 'resident.25.1',
    guide: g.family,
    event: '世帯または世帯主が変わった日',
    standard: '住所は同じ・届出が必要な世帯や世帯主の変更',
    other: '転入・転居を伴う、届出が必要か不明',
  },
}
function residentDeadline(id: keyof typeof residents) {
  const item = residents[id]
  const check = gate('届出が必要な人、変更の種類や例外、閉庁日の扱いを市区町村に確認してください。', item.ref)
  return rule({
    id,
    area: '暮らし',
    name: item.name + 'の期限',
    question: item.name + 'は何日以内に届ける？',
    primary: item.ref,
    scope:
      item.standard +
      'の場合。現在の制度で日中に生じた変更に限ります。閉庁日・転入の特例・過料は扱いません。',
    reading: [g.resident, item.guide],
    fields: {
      occurred: date(item.event, '手続きの日や転出予定日とは異なります。'),
      applicability: scope('変更の内容', item.standard, item.other),
    },
    incompleteReview: check.hold,
    run({ occurred, applicability }, step) {
      if (applicability === 'review') return check.stop(step)
      if (!civilDate(occurred)) return review(past)
      const first = dayAfter(occurred),
        end = dayAfter(first, 13)
      step('初日を除外', display(occurred) + 'の翌日が1日目です。', item.ref, 'civil.138.1', 'civil.140.1')
      step(
        '14日以内',
        display(first) + 'の13日後、' + display(end) + 'が14日目です。',
        item.ref,
        'civil.141.1',
      )
      return result(
        'calculated',
        item.name + 'の14日目は' + display(end),
        unadjusted + '過ぎていても放置せず自治体に相談してください。',
        { first, end },
      )
    },
  })
}
const leaveScope = gate(
  '国外への転出、住民登録のある住所、実際の転出日や特例を市区町村に確認してください。',
  'resident.24.1',
)
const moveout = rule({
  id: 'moveout',
  area: '暮らし',
  name: '転出届の事前届出',
  primary: 'resident.24.1',
  question: 'この日程なら、転出の前に届け出られる？',
  scope: '国内の市区町村間での転出日と届出日の前後関係。窓口の受付開始日や実際の受理の可否は含みません。',
  reading: [g.out],
  fields: {
    leaving: date('旧住所からの転出日', '予定日でも確認できます。'),
    submitted: date('転出届を出す日', '窓口などでの届出日。予定日でも確認できます。'),
    applicability: scope('転出の内容', '国内で別の市区町村へ転出', '国外への転出・特別な事情あり'),
  },
  incompleteReview: leaveScope.hold,
  run({ leaving, submitted, applicability }, step) {
    if (applicability === 'review') return leaveScope.stop(step)
    if (!civilDate(leaving) || !civilDate(submitted)) return review(past)
    step(
      '転出前の届出',
      '転出は' + display(leaving) + '、届出は' + display(submitted) + '。転入先の14日とは別の規定です。',
      'resident.24.1',
    )
    if (submitted === leaving) return review('同じ日なので、転出する前に届け出たか時刻まで確認してください。')
    const early = submitted < leaving
    return result(
      early ? 'met' : 'unmet',
      early ? '転出より前の日付です' : '届出が転出より後です',
      early
        ? '原則はあらかじめ届け出ます。受付開始日は自治体で確認してください。'
        : '転出の届出は原則として事前です。過ぎていても早めに元の自治体に相談してください。',
      { advance: early ? 1 : 0 },
    )
  },
})
export const successionRules = [
  renounce,
  legitime,
  deathReturn(true),
  deathReturn(false),
  giftfile,
  landheir,
  landdivide,
  landname,
  residentDeadline('movein'),
  residentDeadline('movewithin'),
  moveout,
  residentDeadline('household'),
]
