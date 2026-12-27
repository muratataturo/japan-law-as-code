import type { Facts } from '../../engine.ts'
import type { Plan } from './index.ts'

// Only these fields can be offered for explicit reuse. Same spelling alone (applicability,
// taxable, kind, period, months, rate, ...) never means the same thing.
const shared: [string, string, string[], string][] = [
  [
    'termnotice',
    'termletter',
    ['termPrior', 'termCount', 'termService'],
    '同じ勤務先で、同じ有期労働契約の満了と更新履歴を確認する場合',
  ],
  ['parkamount', 'parkuse', ['vehicle'], '放置違反金の額と使用制限の期間上限を、同じ車について確認する場合'],
  [
    'fundend',
    'funditem',
    ['left'],
    '同じ人の同じ退職が基準退職日に当たる場合。申立日と請求日は別に確認します。',
  ],
  ['fireamount', 'notice', ['notice', 'applicability'], '同じ人の同じ解雇について予告の期間を確認する場合'],
  [
    'avgwage',
    'offamount',
    ['payKind', 'check', 'spanDays', 'fixedPay', 'earnedPay', 'workDays'],
    '同じ人、同じ算定期間で休業手当を計算する場合',
  ],
  [
    'avgwage',
    'fireamount',
    ['payKind', 'check', 'spanDays', 'fixedPay', 'earnedPay', 'workDays'],
    '同じ人、同じ算定期間で解雇予告手当を計算する場合',
  ],
  [
    'offamount',
    'fireamount',
    ['payKind', 'check', 'spanDays', 'fixedPay', 'earnedPay', 'workDays', 'dailyYen', 'dailySen'],
    '休業初日と解雇の通告日について、同じ人で算定期間と賃金が同じ場合',
  ],
  ['lessonready', 'lessontime', ['group'], '同じ人の同じ免許更新で、通知書の講習区分が同じ場合'],
  ['lessonready', 'lessonfee', ['group'], '同じ人の同じ免許更新で、通知書の講習区分が同じ場合'],
  ['lessontime', 'lessonfee', ['group'], '同じ人の同じ免許更新で、通知書の講習区分が同じ場合'],
  ['liccarry', 'licshow', ['vehicle'], '同じ人が同じ車両を運転した場合'],
  ['licagain', 'lictemp', ['bar'], '同じ人の同じ失効で、試験免除の除外事由が同じ場合'],
  ['renewsenior', 'renewmind', ['deadlineAge'], '同じ人の同じ免許更新で満了日の年齢が同じ場合'],
  ['renewsenior', 'renewskill', ['deadlineAge'], '同じ人の同じ免許更新で満了日の年齢が同じ場合'],
  ['renewmind', 'renewskill', ['deadlineAge'], '同じ人の同じ免許更新で満了日の年齢が同じ場合'],
  [
    'svcqual',
    'svcfee',
    ['service'],
    '同じ契約のサービスの種類だけを引き継ぎます。関連商品等を含む契約総額と役務の対価は別々に確認します。',
  ],
  ['coolnotice', 'coolcost', ['saleKind'], '同じ取引のクーリング・オフを確認するとき'],
  [
    'resbill',
    'respay',
    ['annual'],
    '両方から徴収される場合や年収は使えません。同じ年税額で二つの納め方を比べるとき',
  ],
  ['legalcare', 'assetlimit', ['divorce'], '同じ離婚について確認する場合。監護や協議の条件は別に伺います。'],
  ['legalcare', 'splitlimit', ['divorce'], '同じ離婚について確認する場合。分割の特別な事情は別に伺います。'],
  [
    'assetlimit',
    'splitlimit',
    ['divorce'],
    '同じ離婚について確認する場合。二つの申立て・請求の条件は別に伺います。',
  ],
  [
    'leavepremium',
    'leavebonus',
    ['fromDay', 'throughDay'],
    '同じ子の同じ1回の育児休業について月額と賞与を比べる場合',
  ],
  ['birthpay', 'birthwork', ['birthDays'], '分割がない同じ子の同じ産後パパ育休を確認する場合'],
  [
    'birthpay',
    'supportpay',
    ['wageDay'],
    '同じ子、同じ休業で支援給付の日額も同じ場合。対象日数は別途確認します。',
  ],
  [
    'leavepay',
    'supportpay',
    ['wageDay'],
    '同じ子に対し同じ休業開始時賃金日額を使える場合。対象日数は別途確認します。',
  ],
  ['voluntary', 'nhi', ['retired'], '同じ人の同じ退職日で、退職後の選択肢を別々に検討する場合'],
  ['seniorcover', 'carecover', ['age'], '同じ人の同じ時点の年齢を確認する場合'],
  ['appeal', 'suit', ['made', 'learned'], '同じ処分について確認する場合'],
  [
    'inheritance',
    'estate',
    ['spouse', 'children', 'grandchildren', 'ancestors', 'full', 'half'],
    '相続人の範囲と人数が同じ場合',
  ],
  ['minorcredit', 'disabilitycredit', ['age'], '同じ相続で、同じ人が財産を取得したときの満年齢を使う場合'],
  ['estateprice', 'spousecap', ['net'], '同じ相続で、全員の課税価格の合計額が同じ場合'],
  ['interest', 'damages', ['principal'], '同じ貸付の元本を比べる場合'],
  ['pensionbase', 'pensionwork', ['age', 'qualified'], '同じ人の同じ年金記録で、受給資格期間が共通する場合'],
  ['adult', 'election', ['born'], '同じ人について確認する場合'],
  ['quorum', 'repass', ['seats', 'present'], '同じ衆議院の会議について確認する場合'],
]

export function sharing(from: string, dest: string, target?: Readonly<Facts>) {
  if (from === 'visitdocs' && dest === 'visitperiod')
    return {
      kind: 'result' as const,
      keys: ['termPaper'],
      condition:
        '同じ人が同じ証書を使う場合だけ、確認済みの証書の種類を使います。発給日や有効期限は原本で確認します。',
    }
  if (from === 'jobdaily' && dest === 'rejob' && target?.applicability === 'standard')
    return {
      kind: 'result' as const,
      keys: ['jobDaily'],
      condition:
        '同じ人・同じ受給資格の分で、受給資格者証19欄の基本手当日額と試算が一致する場合だけ使います。',
    }
  if (from === 'mednet' && dest === 'medcost' && target?.applicability === 'standard')
    return {
      kind: 'result' as const,
      keys: ['netMedical'],
      condition:
        '同じ人・2026年分で、ほかの対象医療費も全て含めた補てん後の年計として確認できた場合だけ使います。',
    }
  if (from === 'volend' && dest === 'nhistart' && target?.applicability === 'standard')
    return {
      kind: 'result' as const,
      keys: ['lostOn'],
      condition: '任意継続の資格喪失日を通知書で確認し、同じ人がその日から市町村国保に入る場合だけ使います。',
    }
  if (from === 'resprior' && dest === 'respension' && target?.applicability === 'standard')
    return {
      kind: 'result' as const,
      keys: ['provisional'],
      condition:
        '同じ年度・自治体の年金分で、4月・6月・8月に実際に天引きされた合計がこの試算と一致すると確認した場合だけ使います。違う場合は明細の金額を入力してください。',
    }
  if (
    from === 'fundsum' &&
    dest === 'fundtax' &&
    target?.payment === 'fund' &&
    target.declaration === 'absent'
  )
    return {
      kind: 'result' as const,
      keys: ['paymentYen'],
      condition:
        '同じ立替払の試算を使い、受給申告書を提出しない場合。機構の支給決定額が異なる場合は実額を入力してください。',
    }
  if (dest === 'funditem' && target?.wageType !== 'salary' && target?.wageType !== 'exit') return
  if (from === 'avgspan' && ['avgwage', 'fireamount', 'offamount'].includes(dest))
    return {
      kind: 'result' as const,
      keys: ['spanDays'],
      condition: '基準日と締め日が同じで、除外期間のない同じ人の給与に使う場合',
    }
  const child = [
    'schoolstart',
    'nurseage',
    'childage',
    'childmore',
    'parentend',
    'parentplus',
    'benefitend',
    'carepension',
  ]
  if (from !== dest && child.includes(from) && child.includes(dest))
    return { kind: 'answer' as const, keys: ['born'], condition: '同じ子について確認する場合' }
  const limit = ['familyexempt', 'familyhours', 'familynight']
  if (from !== dest && limit.includes(from) && limit.includes(dest))
    return {
      kind: 'answer' as const,
      keys: ['support'],
      condition: '同じ目的で、制度別に条件を比較する場合。制限の期間は別に確認します。',
    }
  const counted = ['estateprice', 'lifeallowance', 'deathpay']
  if (counted.includes(dest) && from !== dest && (from === 'allowance' || counted.includes(from)))
    return {
      kind: from === 'allowance' ? ('result' as const) : ('answer' as const),
      keys: ['count'],
      condition: '同じ相続で、放棄・養子の扱いを反映した税法上の人数が共通の場合',
    }
  if (from === 'estateprice' && dest === 'estate')
    return {
      kind: 'result' as const,
      keys: ['taxable'],
      condition: '同じ相続で、基礎控除を引いた後の金額を税額の計算に使う場合',
    }
  const opened = ['legitime', 'giftperiod', 'giftadd']
  if (from !== dest && opened.includes(from) && opened.includes(dest))
    return {
      kind: 'answer' as const,
      keys: ['opened'],
      condition: '同じ人が亡くなった日を相続開始日とする場合',
    }
  const deathDates = ['renounce', 'lastreturn', 'estatefile', 'landheir']
  if (from !== dest && deathDates.includes(from) && deathDates.includes(dest))
    return {
      kind: 'answer' as const,
      keys: ['known'],
      condition: '同じ相続で、同じ相続人が自分に相続が始まったと知った日を使う場合',
    }
  if (from === 'leave' && dest === 'designation') {
    return {
      kind: 'result' as const,
      keys: ['grant'],
      condition: '同じ基準日に新たに付与された日数を使う場合',
    }
  }
  const mapping = shared.find(([a, b]) => (a === from && b === dest) || (b === from && a === dest))
  if (mapping) return { kind: 'answer' as const, keys: mapping[2], condition: mapping[3] }
}

export function unlink(plan: Plan, from: string): Plan {
  // A result can depend on an imported answer with a different name. Find
  // all dependent topics before removing any edges, regardless of their order.
  const affected = new Set([from])
  for (const id of affected) {
    for (const item of plan.items)
      if (Object.values(item.origins).some((link) => link.from === id)) affected.add(item.session.rule.id)
  }
  const items = plan.items.map((item) => {
    const paths = Object.entries(item.origins).filter(([, link]) => affected.has(link.from))
    if (!paths.length) return item
    const facts = { ...item.session.facts }
    const origins = { ...item.origins }
    for (const [key] of paths) {
      delete facts[key]
      delete origins[key]
    }
    return {
      session: { ...item.session, facts, last: undefined, editing: undefined },
      origins,
      confirmed: false,
    }
  })
  return { ...plan, items }
}
