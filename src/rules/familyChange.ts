import { choice, date, integer, result, review, rule, scope, type StepFn } from '../engine.ts'
import { asOf } from '../source.ts'
import { dayAfter, displayDate as display, lastDay } from './dates.ts'
import { yen } from './tax.ts'
import { gate } from './applicability.ts'

const area = '家族'
const reform = '2026-04-01'
const divorce = date('離婚成立日', '別居日や申立日と区別します。法律婚の離婚が成立した日です。')
const effective = '2026年4月1日'
export const familySources = {
  support: {
    title: '裁判所「養育費請求調停」',
    url: 'https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_07_07/index.html',
  },
  priority: {
    title: '裁判所「養育費に基づく差押え」',
    url: 'https://www.courts.go.jp/saiban/syurui/syurui_minzi/minzi_25_09/minzi_26_01/index.html',
  },
  assets: {
    title: '裁判所「財産分与請求調停」',
    url: 'https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_07_04/index.html',
  },
  pension: {
    title: '日本年金機構「離婚時の年金分割」',
    url: 'https://www.nenkin.go.jp/service/jukyu/seido/kyotsu/rikon/20140421-04.html',
  },
  care: {
    title: '裁判所「家事事件Q&A」親権の行使方法',
    url: 'https://www.courts.go.jp/saiban/qa/qa_kazi/index.html',
  },
}
function pause(detail: string, ...refs: [string, ...string[]]) {
  return { reason: 'この条件では通常の計算に進みません。', detail, refs }
}
function stop(step: StepFn, hold: ReturnType<typeof pause>) {
  step('適用条件', hold.reason, ...hold.refs)
  return review(hold.detail)
}
const range = 'この計算が扱うのは2008年4月1日から' + display(asOf) + 'までに成立した離婚です。'
function outOfRange(day?: string) {
  return day !== undefined && (day < '2008-04-01' || day > asOf)
}
const pre =
  '施行日前の離婚に法定養育費は適用されません。通常の養育費は別途、協議や家庭裁判所の調停などで取り決められます。'
const settled =
  '離婚時に分担の定めがあるため法定養育費の対象外です。取決めの内容と変更の要否は別に確認してください。'
function checkSupport({
  divorce: day,
  arrangement,
  care,
}: {
  divorce?: string
  arrangement?: string
  care?: string
}) {
  if (day && day > asOf)
    return pause('基準日までに成立した離婚が対象です。', 'civil.r6n33_3.2', 'civil.766_3.1')
  if (arrangement === 'review')
    return pause(
      '後日の合意・審判確定があると対象期間が変わります。定めの有無と日付を確認してください。',
      'civil.766_3.1',
      'civil.766_3.2',
    )
  if (care === 'review')
    return pause(
      '離婚時からの主な監護の継続と、相手が支払不能・著しい生活の窮迫を証明した場合の拒絶、家庭裁判所の免除・猶予などを確認してください。',
      'civil.766_3.1',
      'civil.766_3.3',
    )
}
const legalcare = rule({
  id: 'legalcare',
  area,
  name: '法定養育費の月額',
  question: '離婚時に養育費を決めていません。法定養育費は月いくら？',
  scope:
    '法律婚の離婚後、養育費の定めがない間の暫定的な月額です。離婚月・終了月の日割額や、通常の養育費の相場は計算しません。',
  primary: 'civil.766_3.1',
  reading: [familySources.support],
  fields: {
    divorce,
    arrangement: choice('養育費の取決め', {
      none: '離婚時から対象期間まで取決めも確定審判もない',
      already: '離婚時に既に決めていた',
      review: '後で決まった・有無が不明',
    }),
    care: scope(
      '監護の継続と支払の例外',
      '離婚時から主に監護し、支払の拒絶・免除・猶予なし',
      '主な監護の中断、支払困難などがある・不明',
    ),
    minors: integer(
      '対象となる未成年の子',
      '人',
      1,
      100,
      '離婚時から引き続き自分が主に監護している子だけを数えます。',
    ),
  },
  inputRefs: (key) =>
    key.divorce && key.divorce < reform
      ? ['civil.r6n33_3.2', 'civil.766_3.1']
      : ['civil.766_3.1', 'civil.766_3.3', 'childSupport.2.1', 'civil.r6n33_3.2'],
  excludeCoverage: ({ divorce, arrangement }) => {
    if (!divorce || divorce > asOf) return
    if (divorce < reform)
      return {
        headline: '施行日前の離婚です',
        detail: display(divorce) + 'に離婚。' + pre,
        refs: ['civil.r6n33_3.2', 'civil.766_3.1', 'civil.766.2', 'civil.771.1'],
      }
    if (arrangement === 'already')
      return {
        headline: '離婚時に取決めがあります',
        detail: settled,
        refs: ['civil.766_3.1', 'civil.766.3', 'civil.r6n33_3.2', 'civil.771.1'],
      }
  },
  incompleteReview: checkSupport,
  run(facts, step) {
    const { divorce, minors } = facts
    const h = checkSupport(facts)
    if (divorce > asOf && h) return stop(step, h)
    step(
      '離婚日と施行日',
      display(divorce) + '成立。' + effective + '以後に成立した離婚が対象です。',
      'civil.r6n33_3.2',
      'civil.771.1',
      'childSupport.2.3',
    )
    if (h) return stop(step, h)
    step(
      '請求できる期間',
      '取決めなし・主な監護を継続。離婚の日から、協議で定めた日・審判確定日・その子の成年到達日の最も早い日までが対象で、毎月末に請求できます。支払拒絶や免除・猶予なし。',
      'civil.766_3.1',
      'civil.766_3.3',
    )
    const monthly = minors * 20_000
    step('1か月分', `20,000円 × ${minors}人 ＝ ${yen(monthly)}`, 'childSupport.2.1')
    step(
      '初月と終了月',
      'その月の日数を基礎に日割りします。子ごとに対象期間が異なる場合もあります。',
      'civil.766_3.2',
      'childSupport.2.2',
    )
    return result(
      'calculated',
      '法定養育費は月' + yen(monthly),
      '丸1か月の暫定額です。離婚月と終了月は日割りです。通常の養育費の目安や最低額を示すものではありません。',
      { monthly, covers: 1 },
    )
  },
})

const priorityGate = gate(
  '確定期限のある定期金か、子の分の額と残額はいくらかを確認してください。婚姻費用や一部払い・複数月分などは別途確認が必要です。',
  'civil.308_2.1',
  'childSupport.1.1',
)
const previous =
  '施行日前に生じた分には新しい先取特権は適用されません。養育費を請求する権利の有無や他の執行手段は別の問題です。'
function dueDate(arose?: string) {
  if (arose && arose > asOf)
    return pause('基準日までに既に発生した未払分が対象です。', 'civil.308_2.1', 'civil.r6n33_3.1')
}
const carepriority = rule({
  id: 'carepriority',
  area,
  name: '養育費の先取特権の上限',
  question: '取り決めた養育費が未払い。先取特権の対象は月いくらまで？',
  scope:
    '定額で毎月支払う取決めのある養育費で、1か月分が全額未払いの場合です。差押えの可否や実際の回収額は判断しません。',
  primary: 'civil.308_2.1',
  reading: [familySources.priority],
  fields: {
    arose: date(
      'この月の養育費が生じた日',
      '離婚日や合意日とは別です。支払期日と発生日が同じとは限りません。',
    ),
    applicability: scope(
      '支払条件と未払いの範囲',
      '期限の決まった定額月払いで1か月分全額が未払い',
      '一部入金・婚姻費用・月払い以外・不明',
    ),
    beneficiaries: integer('この定期金で扶養を受ける子', '人', 1, 100),
    due: integer(
      '取り決めた養育費の月額合計',
      '円',
      1,
      99_999_999,
      '対象の子全員の1か月分です。滞納累計は入れません。',
    ),
  },
  inputRefs: () => ['civil.308_2.1', 'civil.r6n33_3.1', 'childSupport.1.1'],
  excludeCoverage: ({ arose }) => {
    if (!arose) return
    if (arose < reform)
      return {
        headline: '施行前に生じた分です',
        detail: display(arose) + '発生分。' + previous,
        refs: ['civil.r6n33_3.1', 'civil.306.1', 'civil.308_2.1'],
      }
  },
  incompleteReview: (f) => dueDate(f.arose) ?? priorityGate.hold(f),
  run({ arose, applicability, beneficiaries, due }, step) {
    const h = dueDate(arose)
    if (arose > asOf && h) return stop(step, h)
    step(
      '各月分の発生日',
      display(arose) +
        '発生分。離婚日や合意日にかかわらず、' +
        effective +
        '以後に生じた各期の定期金が対象です。',
      'civil.r6n33_3.1',
      'civil.306.1',
      'civil.308_2.1',
    )
    if (applicability === 'review') return priorityGate.stop(step)
    const cap = 80_000 * beneficiaries
    const secured = Math.min(due, cap)
    step('省令の上限', `80,000円 × ${beneficiaries}人 ＝ ${yen(cap)}`, 'childSupport.1.1')
    step(
      'この月の対象額',
      `確定期限のある定額月払い。全額未払いの${yen(due)}と上限の小さい方は${yen(secured)}です。`,
      'civil.308_2.1',
    )
    return result(
      'calculated',
      'この月の先取特権は' + yen(secured) + 'まで',
      '省令の上限は月' +
        yen(cap) +
        'です。上限を超えた分が消えるわけではありません。差押えには別途手続と資料が必要です。',
      { cap, secured, covers: 1 },
    )
  },
})

const property = gate(
  '協議が調わないか、協議ができない場合の家庭裁判所への申立てを扱います。既に分与の合意や裁判がある場合や起算日が争われる場合は別途確認してください。',
  'civil.768.2',
  'civil.771.1',
)
const pension = gate(
  '死亡、按分割合をめぐる審判・調停・裁判、情報の補正、事実婚や障害厚生年金などの事情を確認してください。期限が短くなる場合や特例があります。早めに年金事務所などに確認してください。',
  'employeePension.78_2.1',
  'employeePension.78_14.1',
  'employeeRules.78_3.1',
  'employeeRules.78_3.2',
  'employeeRules.78_3.3',
  'employeeRules.78_17.1',
  'employeeRules.78_17.2',
  'employeeRules.78_17.3',
)
function period(day: string, step: StepFn, split: boolean) {
  const years = day < reform ? 2 : 5
  const first = dayAfter(day)
  const end = lastDay(first, 12 * years)
  const basis = display(day) + 'に離婚。' + effective + 'より前は2年、同日以後は5年です。'
  if (split) {
    step(
      '合意分割の期間',
      basis,
      'employeePension.78_2.1',
      'employeePension.r7n74_10.1',
      'employeeRules.78_3.1',
    )
    step(
      '3号分割の期間',
      '離婚成立日の翌日から原則' + years + '年。合意分割とは対象期間や要件が異なります。',
      'employeePension.78_14.1',
      'employeeRules.78_17.1',
    )
  } else step('財産分与の期間', basis, 'civil.768.2', 'civil.r6n33_4.1', 'civil.771.1')
  step(
    '翌日から暦で計算',
    display(first) + 'から' + years + '年。休日調整前の末日は' + display(end) + 'です。',
    'civil.140.1',
    'civil.141.1',
    'civil.143.1',
    'civil.143.2',
  )
  return result(
    'calculated',
    `原則${years}年・暦上は${display(end)}まで`,
    (split
      ? '年金事務所などでの分割請求の期間です。裁判所で割合を決めても別途請求が必要です。'
      : '家庭裁判所への財産分与の申立期間です。') +
      '休日や特例を反映する前の末日です。受付日を窓口に確認してください。',
    { years, first, end },
  )
}
const assetlimit = rule({
  id: 'assetlimit',
  area,
  name: '財産分与の申立期間',
  question: '離婚後、財産分与はいつまでに申し立てる？',
  primary: 'civil.768.2',
  reading: [familySources.assets],
  scope:
    '法律婚の離婚後、協議が調わないか、協議ができない場合です。分与額・割合と休日等による末日の調整は扱いません。',
  fields: {
    divorce,
    applicability: scope(
      '分与の協議',
      '協議不成立か協議できず、既存の合意や裁判なし',
      '合意済み・裁判済み・離婚日などに争いがある・不明',
    ),
  },
  inputRefs: () => ['civil.768.2', 'civil.r6n33_4.1', 'civil.771.1'],
  incompleteReview: (f) =>
    outOfRange(f.divorce) ? pause(range, 'civil.768.2', 'civil.r6n33_4.1') : property.hold(f),
  run({ divorce, applicability }, step) {
    if (outOfRange(divorce)) return stop(step, pause(range, 'civil.768.2', 'civil.r6n33_4.1'))
    if (applicability === 'review') return property.stop(step)
    return period(divorce, step, false)
  },
})
const splitlimit = rule({
  id: 'splitlimit',
  area,
  name: '離婚時の年金分割請求期間',
  question: '離婚後、厚生年金の分割はいつまでに請求する？',
  primary: 'employeePension.78_2.1',
  reading: [familySources.pension],
  scope:
    '法律婚の離婚に伴う厚生年金の合意分割・3号分割の通常の請求期間です。請求資格や按分割合、特例・休日等による調整は扱いません。',
  fields: {
    divorce,
    applicability: scope(
      '分割の特別な事情',
      '当事者は存命で、按分割合の裁判・調停、情報補正などの例外なし',
      '死亡・審判・調停・訴訟・情報補正・障害厚生年金・不明',
    ),
  },
  inputRefs: () => [
    'employeePension.78_2.1',
    'employeePension.r7n74_10.1',
    'employeePension.78_14.1',
    'employeeRules.78_17.1',
  ],
  incompleteReview: (f) =>
    outOfRange(f.divorce) ? pause(range, 'employeePension.78_2.1', 'employeeRules.78_17.1') : pension.hold(f),
  run({ divorce, applicability }, step) {
    if (outOfRange(divorce))
      return stop(step, pause(range, 'employeePension.78_2.1', 'employeeRules.78_17.1'))
    if (applicability === 'review') return pension.stop(step)
    return period(divorce, step, true)
  },
})
function parentalCheck({ authority, act }: { authority?: string; act?: string }) {
  if (authority === 'review')
    return pause(
      '離婚で自動的に共同親権にはなりません。親権者、監護者の指定・分掌や裁判所の定めを確認してください。暴力などの危険がある場合は安全を優先してください。',
      'civil.819.1',
      'civil.819.2',
      'civil.819.7',
      'civil.824_3.1',
      'civil.824_3.2',
      'civil.824_2.3',
    )
  if (act === 'review')
    return pause(
      '子への影響、急迫性、他方が親権を行えるかにより異なります。単に意見が違うことだけで単独行使は決まりません。危険があれば安全の確保を優先してください。',
      'civil.824_2.1',
      'civil.824_2.2',
      'civil.824_2.3',
    )
}
const jointcare = rule({
  id: 'jointcare',
  area,
  name: '共同親権での単独行使',
  question: '共同親権でも片方の親だけで決められる？',
  primary: 'civil.824_2.1',
  reading: [familySources.care],
  scope:
    '父母双方が既に親権者で、別途の監護者指定・分掌や親権行使者の指定がない場合です。日常の行為・急迫の事情に当たるかは個別の事実によります。',
  fields: {
    authority: choice('現在の親権と監護の定め', {
      both: '父母双方が親権者で、監護者の指定・分掌などはない',
      review: '単独親権・個別の定めがある・不明',
    }),
    act: choice('今回の行為や事情', {
      daily: '子に重大な影響のない、監護・教育の日常の行為',
      urgent: '子の利益のため急迫の事情がある',
      unable: '他の親が親権を行えない',
      major: '日常の行為ではなく、急迫性も他の親の行使不能もない',
      review: 'どれに当たるか分からない・別の事情がある',
    }),
  },
  inputRefs: () => ['civil.824_2.1', 'civil.824_2.2', 'civil.824_2.3', 'civil.824_3.1'],
  incompleteReview: parentalCheck,
  run(f, step) {
    const h = parentalCheck(f)
    if (h) return stop(step, h)
    step(
      '親権者と個別の定め',
      '父母双方が親権者で、監護者の指定や個別の裁判等がないものとして確認します。',
      'civil.824_2.1',
      'civil.824_3.1',
    )
    if (f.act === 'major') {
      step('共同の原則', '単独で行える例外がないため共同で行います。', 'civil.824_2.1', 'civil.824_2.2')
      step(
        '特定の事項で協議が調わない場合',
        '子の利益のため必要があるときは、父又は母の請求で、家庭裁判所がその事項について一方の単独行使を定めることがあります。',
        'civil.824_2.3',
      )
      return result(
        'calculated',
        '原則、父母が共同で決めます',
        '特定の事項で合意できない場合は、親権行使者の指定を家庭裁判所に求める手続があります。',
        { single: 0 },
      )
    }
    const detail =
      f.act === 'daily'
        ? '監護・教育の日常の行為であれば、父母の一方が単独で行えます。'
        : f.act === 'urgent'
          ? '子の利益のため急迫の事情があるときは、一方が行います。'
          : '他方が親権を行うことができないときは、一方が行います。'
    step('単独で行える理由', detail, f.act === 'daily' ? 'civil.824_2.2' : 'civil.824_2.1')
    return result(
      'calculated',
      'この条件では一方で行えます',
      detail + 'ほかの事項の権限まで変わるわけではありません。',
      { single: 1 },
    )
  },
})
export const familyChangeRules = [legalcare, carepriority, assetlimit, splitlimit, jointcare]
