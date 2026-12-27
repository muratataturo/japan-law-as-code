import { offences } from '../src/rules/offences.ts'
import { payFigure } from '../src/rules/month-premium.ts'

// A field name is local to a rule. For example, required can be a duration,
// a number of qualifying months, or a decision about an obligation. This
// catalogue also drives the printed report and before/after comparisons.
const classes = {
  specific: '特定受給資格者の対象コード',
  justified: '特定理由離職者の対象コード',
  lossNone: '雇用保険の受給資格なし',
  lossExcluded: '対象外の受給資格',
  lossOld: '離職日に65歳以上',
  lossOutside: '対象外の離職理由',
  lossWork: '職場の健康保険等に加入中',
  driver: '運転者本人',
  rider: '同乗者を乗せる運転者',
  guardian: '保護責任者',
  national: '国民の祝日',
  substitute: '振替休日',
  bridge: '祝日に挟まれた休日',
  ordinary: '該当なし',
  quarter: '四半期の翌月末日まで',
  prompt: '遅滞なく',
  return: '返納',
  submit: '提出',
  idp: 'ジュネーブ条約の附属書10',
  annex9: 'ジュネーブ条約の附属書9',
  local: '現地免許と日本語訳',
  naraOctober: '奈良市の10月末納期分',
  household: '同じ世帯の国保加入者を照合',
  reconcile: '加入期間と精算額を照合',
  fileExit: '脱退の届出を確認',
  job: '職場の健康保険へ切替え',
  senior: '後期高齢者医療へ移行',
  foreignPermit: '現地の免許',
  correspondingClass: '希望する免許の種類',
  provenResidence: '発給国での滞在期間',
  claim: '返還請求',
  none: '報告不要',
} as Record<string, string>
type Unit =
  | '割'
  | '円'
  | '銭'
  | '人'
  | '歳'
  | '年'
  | 'か月'
  | '週'
  | '日'
  | '問'
  | '点'
  | '日分'
  | '回'
  | '分'
  | '秒'
  | '十分の一秒'
  | '十分の一m'
  | '%'
  | '枚'
  | '個'
  | 'km/h'
  | '項'
  | '条'
  | '項目'
  | 'm'
  | 'cm'
  | 'mm'
  | 'g'
  | '条件'
  | '区分'
  | '分類'
  | '等級'
  | '付与'
  | '百分率'
  | '年率'
  | '超過率'
  | '十分の一円'
  | '一万分の一円'
  | '端数処理前'
  | '時間額'
  | '日付'
  | '月'
  | '月分'
  | '文字'
  | '持分'
type Row = Record<string, [string, Unit]>
const conversion: Row = {
  hourlyExact: ['換算した時間額', '時間額'],
  requiredRate: ['比較した最低賃金', '円'],
}
const proceedings: Row = {
  byKnowledge: ['知った日から', '日付'],
  byAction: ['処分の日から', '日付'],
  end: ['末日', '日付'],
}
const rate: Row = { cap: ['上限年率', '年率'], excess: ['超過分', '超過率'] }
const ageLimit: Row = { minimum: ['必要年齢', '歳'], ageEligible: ['年齢条件を満たす', '条件'] }
const daysOff: Row = { limit: ['上限日数', '日'], remaining: ['残り日数', '日'] }
const splitLeave: Row = {
  maxDays: ['通算の上限', '日'],
  maxTimes: ['分割の上限', '回'],
  daysOk: ['日数は上限内', '条件'],
  timesOk: ['回数は上限内', '条件'],
}
const basicPension: Row = {
  remainingYears: ['年齢の不足', '年'],
  remainingMonths: ['受給資格期間の不足', 'か月'],
}
const grant: Row = {
  days: ['支給対象', '日'],
  dailyBase: ['標準報酬日額', '円'],
  daily: ['1日分の手当金', '円'],
  total: ['手当金の合計', '円'],
}
const coRate: Row = { percent: ['窓口負担率', '%'] }
const entitlement: Row = { met: ['要件充足', '条件'] }
const income: Row = { base: ['端数処理後', '円'], tax: ['算出額', '円'] }
const periodBeforeAdjustment: Row = { first: ['起算日', '日付'], end: ['休日調整前の末日', '日付'] }
const filingPeriod: Row = { ...periodBeforeAdjustment, adjusted: ['申告・納付期限', '日付'] }
const offenceAmounts: Record<string, Row> = {}
for (const o of offences) {
  const labels: Row = { rateYen: ['反則金', '円'], ratePoints: ['基礎点数', '点'] }
  if (o.rows.length > 1)
    for (const r of o.rows) {
      labels[r.key + 'Yen'] = [r.title + 'の反則金', '円']
      labels[r.key + 'Points'] = [r.title + 'の基礎点数', '点']
    }
  offenceAmounts[o.id] = labels
}

const amounts: Record<string, Row> = {
  ...offenceAmounts,
  renounce: periodBeforeAdjustment,
  legitime: {
    shortEnd: ['認識から1年', '日付'],
    longEnd: ['相続開始から10年', '日付'],
    end: ['先に来る日', '日付'],
  },
  lastreturn: filingPeriod,
  estatefile: filingPeriod,
  giftfile: { ...filingPeriod, first: ['申告開始日', '日付'] },
  landheir: periodBeforeAdjustment,
  landdivide: periodBeforeAdjustment,
  landname: periodBeforeAdjustment,
  movein: periodBeforeAdjustment,
  movewithin: periodBeforeAdjustment,
  household: periodBeforeAdjustment,
  resplace: {
    cutoff: ['課税の基準日', '日付'],
    incomeYear: ['対象所得の年', '年'],
    current: ['転居先が課税', '条件'],
  },
  resbill: {
    first: ['第1期', '円'],
    later: ['第2〜4期の各期', '円'],
    periods: ['納期の数', '回'],
    total: ['普通徴収の合計', '円'],
  },
  respay: {
    first: ['6月', '円'],
    later: ['7月〜翌5月の各月', '円'],
    periods: ['徴収回数', '回'],
    total: ['給与天引きの合計', '円'],
  },
  respension: {
    first: ['10月', '円'],
    later: ['12月・翌2月の各回', '円'],
    periods: ['本徴収の回数', '回'],
    total: ['本徴収の合計', '円'],
  },
  resexit: {
    covers: ['一括徴収義務の対象', '条件'],
    required: ['一括徴収義務あり', '条件'],
    lump: ['一括徴収が必要な額', '円'],
  },
  moveout: { advance: ['転出前の届出', '条件'] },
  break: { required: ['必要な休憩', '分'], shortfall: ['不足時間', '分'] },
  leave: { grant: ['付与日数', '日'], band: ['付与区分', '付与'] },
  designation: { remaining: ['残りの指定', '日'] },
  notice: { days: ['平均賃金', '日分'] },
  conversion: { eligible: ['要件充足', '条件'] },
  postpartum: { restricted: ['就業制限', '条件'] },
  wage: { floor: ['地域別最低賃金', '円'], effective: ['発効日', '日付'], deficit: ['1時間の不足額', '円'] },
  'wage-conversion': conversion,
  'wage-commission': conversion,
  holiday: { name: ['名称', '文字'], kind: ['種類', '分類'] },
  adult: { adult: ['成年年齢以上', '条件'], threshold: ['満18年経過後', '日付'] },
  election: { minimum: ['必要年齢', '歳'], reached: ['年齢到達日', '日付'], ...entitlement },
  period: { first: ['起算日', '日付'], end: ['末日', '日付'], adjusted: ['調整後', '日付'] },
  registry: { end: ['末日', '日付'] },
  appeal: proceedings,
  suit: proceedings,
  'court-day': { adjusted: ['調整後', '日付'] },
  inheritance: {
    spouse: ['配偶者', '持分'],
    children: ['子・各人', '持分'],
    grandchildren: ['孫・各人', '持分'],
    ancestors: ['直系尊属・各人', '持分'],
    full: ['両親が同じ・各人', '持分'],
    half: ['片親が同じ・各人', '持分'],
  },
  allowance: { count: ['算入人数', '人'], amount: ['基礎控除', '円'] },
  estate: { tax: ['算出額', '円'] },
  schoolstart: {
    elementary: ['小学校の就学始期', '日付'],
    middle: ['中学校の就学始期', '日付'],
    end: ['就学義務の終期', '日付'],
  },
  nurseage: { ninth: ['満9歳に達する日', '日付'], end: ['年齢条件の最終日', '日付'] },
  nursecause: { covered: ['法定の取得理由に該当', '条件'] },
  parententry: { periodPass: ['雇用期間の要件', '条件'], agreementPass: ['協定の除外に該当しない', '条件'] },
  parentparts: { limit: ['原則の回数', '回'], remaining: ['計画後の残り', '回'] },
  parentend: { months: ['上限の月齢', 'か月'], end: ['年齢上限の日', '日付'] },
  parentplus: {
    remaining: ['本人の残日数', '日'],
    ageEnd: ['1歳2か月到達日', '日付'],
    personalEnd: ['本人の残日数による上限', '日付'],
    end: ['特例での最終日', '日付'],
  },
  parentnotice: { latest: ['会社が指定できる上限日', '日付'] },
  shortshift: { standardMinutes: ['原則の所定時間', '分'], over: ['基準との差（超過分）', '分'] },
  flexwork: {
    minimum: ['必要な種類', '個'],
    shortfall: ['不足の種類', '個'],
    select: ['本人が選ぶ数', '個'],
  },
  flexremote: { minimum: ['月の最低日数', '日'], shortfall: ['不足日数', '日'] },
  flexdays: { minimum: ['年の最低日数', '日'], shortfall: ['不足日数', '日'] },
  familyexempt: { minimum: ['1回の下限', 'か月'], limit: ['1回の上限', 'か月'] },
  familyhours: { limit: ['比較期間の上限', '分'], excess: ['超過時間', '分'] },
  familynight: { minimum: ['1回の下限', 'か月'], limit: ['1回の上限', 'か月'] },
  parentpublish: { required: ['公表義務あり', '条件'], minimum: ['年の最低公表回数', '回'] },
  careoptions: { monthsNeeded: ['不足する月数', 'か月'], usesNeeded: ['不足する回数', '回'] },
  careinfo: {
    first: ['年度の初日', '日付'],
    last: ['年度の末日', '日付'],
    birthday: ['40歳到達日の翌日', '日付'],
    nextEnd: ['個人別の期間の末日', '日付'],
  },
  benefitqual: { minimum: ['必要な通算期間', 'か月'], shortfall: ['不足', 'か月'] },
  benefitend: { reaches: ['年齢到達日', '日付'], end: ['給付対象の最終日', '日付'] },
  benefitdays: { calendarDays: ['実際の暦日数', '日'], paidDays: ['給付日数', '日分'] },
  childwork: {
    dayLimit: ['日数の上限', '日'],
    timeLimit: ['時間の上限', '分'],
    byDays: ['日数の条件を満たす', '条件'],
  },
  birthwork: {
    counted: ['端数処理後の就業', '分'],
    dayLimit: ['日数の上限', '日'],
    timeLimit: ['時間の上限', '分'],
    byDays: ['日数の条件を満たす', '条件'],
  },
  carework: { rest: ['全日休業日', '日'], dayLimit: ['就業上限', '日'] },
  leavepay: {
    daily: ['適用賃金日額', '円'],
    high: ['67％の対象', '日分'],
    low: ['50％の対象', '日分'],
    before: ['賃金調整前', '円'],
    ceiling: ['賃金との合計の目安上限', '円'],
    benefit: ['給付額', '円'],
  },
  birthpay: {
    daily: ['適用賃金日額', '円'],
    high: ['67％の対象', '日分'],
    low: ['50％の対象', '日分'],
    before: ['賃金調整前', '円'],
    ceiling: ['賃金との合計の目安上限', '円'],
    benefit: ['給付額', '円'],
  },
  carepay: {
    daily: ['適用賃金日額', '円'],
    high: ['67％の対象', '日分'],
    low: ['50％の対象', '日分'],
    before: ['賃金調整前', '円'],
    ceiling: ['賃金との合計の目安上限', '円'],
    benefit: ['給付額', '円'],
  },
  supportpay: { daily: ['適用賃金日額', '円'], days: ['対象期間', '日分'], benefit: ['上乗せ額', '円'] },
  shortpay: {
    pct: ['賃金率', '百分率'],
    rate: ['支給率', '百分率'],
    before: ['限度額の適用前', '円'],
    limited: ['上限適用後', '円'],
    benefit: ['給付額', '円'],
  },
  benefitfree: { excluded: ['非課税の給付', '円'], included: ['合計所得への算入額', '円'] },
  leavefile: { nominal: ['繰越前の期限', '日付'], deadline: ['通常の申請期限', '日付'] },
  carefile: { nominal: ['繰越前の期限', '日付'], deadline: ['通常の申請期限', '日付'] },
  leavepremium: { count: ['免除対象', 'か月'], calendarDays: ['休業期間', '日'] },
  motherpremium: { count: ['免除対象', 'か月'], calendarDays: ['休業期間', '日'] },
  leavebonus: { oneMonth: ['1か月の末日', '日付'], end: ['賞与月の末日', '日付'] },
  carepension: { reached: ['3歳到達日', '日付'], count: ['申出前の対象月の上限', 'か月'] },
  estateprice: { amount: ['基礎控除', '円'], taxable: ['課税遺産総額', '円'] },
  lifeallowance: {
    limit: ['非課税限度額', '円'],
    exempt: ['非課税になる分', '円'],
    included: ['課税対象', '円'],
  },
  deathpay: { limit: ['非課税限度額', '円'], exempt: ['非課税になる分', '円'], included: ['課税対象', '円'] },
  minorcredit: { years: ['控除年数', '年'], annual: ['1年当たり', '円'], credit: ['控除枠', '円'] },
  disabilitycredit: { years: ['控除年数', '年'], annual: ['1年当たり', '円'], credit: ['控除枠', '円'] },
  spousecap: { ceiling: ['枠の上限（千円単位）', '円'], within: ['軽減の範囲内', '条件'] },
  surcharge: { rate: ['税額の加算率', '%'] },
  funeral: { deductible: ['葬式費用で控除', '条件'] },
  ritualasset: { exempt: ['非課税', '条件'] },
  giftperiod: {
    first: ['対象期間の初日', '日付'],
    recentStart: ['3年以内の初日', '日付'],
    end: ['最終日', '日付'],
  },
  giftadd: { deduction: ['3年より前の控除分', '円'], added: ['合計加算額', '円'] },
  income: {
    ...income,
    tax: ['所得税の本税', '円'],
    surtax: ['復興特別所得税', '円'],
    national: ['国税2項目の合計', '円'],
  },
  gift: { ...income, generalTax: ['一般分', '円'], preferredTax: ['特例分', '円'] },
  interest: rate,
  damages: rate,
  cancellation: { excess: ['超過分', '円'] },
  'consumer-delay': rate,
  avgspan: {
    start: ['対象期間の初日', '日付'],
    through: ['対象期間の最終日', '日付'],
    spanDays: ['暦日数', '日'],
  },
  wageitem: { include: ['賃金総額に含める', '条件'], subtractDays: ['期間の日数も除く', '条件'] },
  avgwage: {
    ordinarySen: ['暦日で割った原則額', '銭'],
    minimumSen: ['最低保障額', '銭'],
    averageSen: ['1日分の平均賃金', '銭'],
  },
  offamount: {
    ordinarySen: ['暦日で割った原則額', '銭'],
    minimumSen: ['最低保障額', '銭'],
    averageSen: ['1日分の平均賃金', '銭'],
    days: ['休業日数', '日'],
    payment: ['休業手当の下限', '円'],
  },
  fireamount: {
    ordinarySen: ['暦日で割った原則額', '銭'],
    minimumSen: ['最低保障額', '銭'],
    averageSen: ['1日分の平均賃金', '銭'],
    days: ['予告の不足', '日'],
    payment: ['解雇予告手当の下限', '円'],
  },
  advancepay: { eligible: ['非常時払いの対象', '条件'] },
  fundcase: { covers: ['退職・事業・倒産の条件', '条件'] },
  fundsize: {
    covers: ['中小企業の範囲', '条件'],
    staffLimit: ['人数の上限', '人'],
    capitalLimit: ['法人の資本の上限', '円'],
  },
  fundend: {
    covers: ['退職時期の条件', '条件'],
    start: ['対象の初日', '日付'],
    through: ['対象の末日', '日付'],
  },
  fundwhen: { start: ['起算日', '日付'], through: ['暦上の期限', '日付'], months: ['期間', 'か月'] },
  funditem: {
    includes: ['種類と支払期日の条件', '条件'],
    start: ['対象の初日', '日付'],
    through: ['対象の末日', '日付'],
  },
  fundsum: {
    paymentYen: ['立替払額', '円'],
    total: ['対象の未払総額', '円'],
    cap: ['年齢別の総額上限', '円'],
    base: ['8割を掛ける額', '円'],
  },
  paylate: {
    covers: ['この利息の対象', '条件'],
    start: ['利息が生じる初日', '日付'],
    days: ['対象日数', '日'],
    annualBps: ['年率', '年率'],
    interestUnits: ['端数処理前の参考額', '一万分の一円'],
  },
  fundtax: { category: ['所得区分', '文字'], withheld: ['所得税等の源泉徴収額', '円'] },
  resmatch: { sum: ['3区分の合計', '円'], gap: ['合計 − 年税額', '円'] },
  resstart: {
    spring: ['普通徴収の合計', '円'],
    autumn: ['年金天引きの合計', '円'],
    june: ['6月', '円'],
    august: ['8月', '円'],
    october: ['10月', '円'],
    december: ['12月', '円'],
    february: ['翌年2月', '円'],
  },
  resprior: {
    provisional: ['仮徴収額の合計', '円'],
    april: ['4月', '円'],
    june: ['6月', '円'],
    august: ['8月', '円'],
  },
  resqual: { qualifies: ['主な条件を満たす', '条件'] },
  resmove: { autumnRoute: ['10月以降の残額', '文字'], last: ['最後の天引き', '文字'] },
  resadjust: {
    october: ['10月', '円'],
    december: ['12月', '円'],
    february: ['翌年2月', '円'],
    ordinary: ['普通徴収に回る増加分', '円'],
    excess: ['変更後の総額を超える分', '円'],
    adjusted: ['再計算する回数', '回'],
  },
  careturn: {
    reached: ['65歳に達する日', '日付'],
    start: ['算定開始月', '月分'],
    end: ['最初の年度末', '日付'],
    months: ['年度内の対象月数', 'か月'],
  },
  nhistart: { start: ['国保の資格取得日', '日付'], day14: ['届出の14日目', '日付'] },
  nhiexit: {
    lastUse: ['国保を使える最終日', '日付'],
    switchOn: ['新しい保険での受診開始', '日付'],
    statutoryLoss: ['国保法8条1項の翌日', '日付'],
  },
  volend: { lastUse: ['任意継続の最終日', '日付'], lostOn: ['任意継続の資格喪失日', '日付'] },
  childmore: {
    fifteenth: ['出生の翌日から15日目', '日付'],
    exception: ['月をまたぐ15日特例', '条件'],
    first: ['増額の開始月', '月分'],
  },
  childrank: {
    last: ['支給対象の年齢上限', '日付'],
    siblingEnd: ['順位に数える年齢上限', '日付'],
    counted: ['順位に含める', '条件'],
    paidChild: ['本人分の支給対象児童', '条件'],
    sibling: ['年長のきょうだい枠', '条件'],
  },
  childdrop: { first: ['減額の開始月', '月分'] },
  weekextra: {
    all: ['7日間の実働', '分'],
    counted: ['法定休日を除く実働', '分'],
    holidayWork: ['法定休日労働', '分'],
    dayExtra: ['1日8時間を超えた分', '分'],
    weekExtra: ['週で追加する分', '分'],
    legalExtra: ['重複を除いた法定時間外', '分'],
    normal: ['法定内の実働', '分'],
  },
  paymonth: {
    addition: ['月給への加算', '円'],
    additionRatio: ['月給への加算', '端数処理前'],
    premiumPay: ['割増分だけ', '円'],
    premiumPayRatio: ['割増分だけ', '端数処理前'],
    grossPay: ['通常分を含む対象時間の賃金', '円'],
    grossPayRatio: ['通常分を含む対象時間の賃金', '端数処理前'],
    hourly: ['通常の1時間分', '円'],
    hourlyRatio: ['通常の1時間分', '端数処理前'],
    first: ['月60時間以内の法定時間外', '分'],
    over: ['月60時間を超えた分', '分'],
    duration: ['対象の合計時間', '分'],
  },
  medcost: { deduction: ['通常の所得控除額', '円'] },
  mednet: {
    offset: ['医療費から引く給付', '円'],
    left: ['該当費用の残額', '円'],
    netMedical: ['補てん後の医療費', '円'],
  },
  medotc: { deduction: ['特例の所得控除額', '円'], covers: ['本人の取組', '条件'] },
  medfile: { attachNotice: ['適格な通知を添付する', '条件'], keepYears: ['領収書の原則保存期間', '年'] },
  medvisit: { covers: ['通院費に含める', '条件'] },
  meditem: { covers: ['対象費用に含める', '条件'] },
  mednotice: { paid: ['補てん前の支払合計', '円'] },
  wardencard: { covers: ['資格者証の交付要件', '条件'] },
  wardencareer: { threshold: ['選んだ経歴の下限', '年'] },
  wardendoc: {
    reissue: ['再交付を申請できる', '条件'],
    rewrite: ['書換えの申請が必要', '条件'],
    photos: ['添付する資格者証用写真', '枚'],
  },
  wardenwork: { covers: ['選任・表示・携帯の要件', '条件'] },
  wardencorp: { covers: ['法人登録の実体要件', '条件'], cycle: ['更新の間隔', '年'] },
  wardencourse: { covers: ['記載と写真の要件', '条件'] },
  ticketdays: {
    covers: ['元の仮納付が可能', '条件'],
    effective: ['告知を受けた日・通告の効力発生日', '日付'],
    base: ['起算の基準日', '日付'],
    start: ['暦日の1日目', '日付'],
    span: ['日数', '日'],
    last: ['休日調整前の最終日', '日付'],
  },
  ticketslip: { newForm: ['施行令52条2項の交付', '条件'], reissue: ['同条5項の再交付申請', '条件'] },
  ticketpay: { split: ['分割納付が可能', '条件'] },
  ticketcase: {
    bar: ['同じ行為の公訴・家裁審判に制限', '条件'],
    temporary: ['法130条による一時的な制限', '条件'],
  },
  ticketperson: { covers: ['法125条の反則者に該当', '条件'] },
  ticketnotice: { covers: ['書面での告知の原則が適用', '条件'] },
  ticketsend: { charge: ['送付費用も併せて通告', '条件'] },
  ticketcredit: {
    counts: ['元の反則金の納付とみなす', '条件'],
    refund: ['元の仮納付額の返還', '条件'],
    separate: ['別の種別の通告', '条件'],
  },
  parkamount: { yen: ['放置違反金', '円'] },
  parkday: { first: ['1日目', '日付'], day30: ['暦の上での30日目', '日付'] },
  parkuse: { threshold: ['必要な過去の納付命令', '回'], maxMonths: ['使用制限の上限', 'か月'] },
  parkcredit: { cancel: ['納付命令の取消し', '条件'], repay: ['返還・還付', '条件'] },
  garagefit: {
    limit: ['直線距離の上限', 'm'],
    distanceOk: ['距離が上限内', '条件'],
    fits: ['保管場所の要件を満たす', '条件'],
  },
  garageproof: {
    certificate: ['車庫証明が必要', '条件'],
    notice: ['保管場所の届出が必要', '条件'],
    days: ['変更日からの届出期間', '日'],
  },
  garagekei: {
    certificate: ['車庫証明が必要', '条件'],
    notice: ['保管場所の届出が必要', '条件'],
    days: ['変更日からの届出期間', '日'],
  },
  garagearea: {
    registeredZone: ['登録車の証明の対象地域', '条件'],
    lightZone: ['軽の届出の対象地域', '条件'],
    roadZone: ['道路上の行為の適用地域', '条件'],
  },
  roadtime: {
    applies: ['11条の適用地域内', '条件'],
    storage: ['道路上を保管場所に使用', '条件'],
    long: ['連続12時間以上', '条件'],
    afterDark: ['夜間に連続8時間以上', '条件'],
    prohibited: ['長時間駐車の禁止に該当', '条件'],
  },
  loadlength: {
    sizeLimit: ['積載物の長さの上限（整数mm）', 'mm'],
    protrusionLimit: ['片側の上限（整数mm）', 'mm'],
    withinSize: ['全体の長さは上限以内', '条件'],
    withinFirst: ['前側は上限以内', '条件'],
    withinSecond: ['後側は上限以内', '条件'],
  },
  loadwidth: {
    sizeLimit: ['積載物の幅の上限（整数mm）', 'mm'],
    protrusionLimit: ['片側の上限（整数mm）', 'mm'],
    withinSize: ['全体の幅は上限以内', '条件'],
    withinFirst: ['左側は上限以内', '条件'],
    withinSecond: ['右側は上限以内', '条件'],
  },
  loadheight: {
    totalLimit: ['地上からの上限', 'mm'],
    loadLimit: ['積載物自体の高さの上限', 'mm'],
    overall: ['荷物の上端の地上高', 'mm'],
  },
  loadmass: { weightLimit: ['積載重量の上限', 'g'], excessWeight: ['積載重量の超過', 'g'] },
  copyrequest: {
    ownRequest: ['本人・同一世帯員の資格による請求', '条件'],
    byAgent: ['代理権を示して請求', '条件'],
    byPetition: ['第三者の申出として審査が必要', '条件'],
  },
  copyentry: {
    specify: ['請求時に記載を指定できる', '条件'],
    additionalReview: ['追加の記載には別の審査が必要', '条件'],
  },
  copywide: { widePossible: ['住民票の広域交付の基本条件', '条件'] },
  familywide: { widePossible: ['戸籍の広域交付の基本条件', '条件'] },
  jobenter: {
    acquired: ['資格取得日', '日付'],
    nominal: ['繰越前の末日', '日付'],
    deadline: ['通常の届出期限', '日付'],
  },
  jobexit: {
    lost: ['資格喪失日', '日付'],
    firstDay: ['1日目', '日付'],
    nominal: ['繰越前の末日', '日付'],
    deadline: ['通常の届出期限', '日付'],
  },
  jobshift: {
    firstDay: ['1日目', '日付'],
    nominal: ['繰越前の末日', '日付'],
    deadline: ['通常の届出期限', '日付'],
    transfer: ['別の事業所への転勤', '条件'],
  },
  jobletter: {
    attach: ['資格喪失届への添付が必要', '条件'],
    provide: ['後日の請求に対する証明書の交付義務', '条件'],
  },
  hirein: {
    event: ['資格取得日', '日付'],
    included: ['初日算入なら5日目（休日調整前）', '日付'],
    excluded: ['初日不算入なら5日目（休日調整前）', '日付'],
  },
  hireout: {
    event: ['資格喪失日', '日付'],
    included: ['初日算入なら5日目（休日調整前）', '日付'],
    excluded: ['初日不算入なら5日目（休日調整前）', '日付'],
  },
  examtime: {
    interval: ['定期健診の最長間隔', 'か月'],
    placement: ['配置替え時にも実施', '条件'],
    chest: ['胸部エックス線・喀痰検査の間隔', 'か月'],
  },
  examentry: {
    omitSome: ['相当する検査項目の省略が可能', '条件'],
    repeat: ['行うべき検査項目が残る', '条件'],
  },
  exampart: {
    required: ['一般健診の実施対象', '条件'],
    minMonths: ['有期の場合に必要な雇用期間', 'か月'],
    threshold: ['週4分の3に達する最小の分数', '分'],
  },
  examreport: { fileReport: ['安衛則52条による報告が必要', '条件'] },
  examrecord: {
    years: ['健康診断個人票の保存期間', '年'],
    opinionMonths: ['異常所見がある場合の意見聴取期限', 'か月'],
  },
  restspace: { outside: ['作業場の外に設ける義務', '条件'] },
  liespace: { lying: ['男女別の休養室・休養所が必要', '条件'] },
  napspace: { sleep: ['睡眠・仮眠の場所が必要', '条件'] },
  standseat: { chair: ['いすを備える義務', '条件'] },
  lessonready: { ready: ['オンラインの主な条件', '条件'] },
  lessontime: { minutes: ['通常の講習時間', '分'] },
  lessonafter: { completed: ['講習の完了を確認', '条件'] },
  lessonskip: { exempt: ['通常の更新時講習の免除', '条件'] },
  lessonfee: {
    lectureFee: ['講習手数料', '円'],
    renewalFee: ['更新手数料', '円'],
    total: ['更新と講習の合計', '円'],
    onlineFee: ['比較するオンライン講習料', '円'],
    onlineTotal: ['オンラインの場合の合計', '円'],
    saving: ['会場より安くなる額', '円'],
  },
  liccarry: { required: ['携帯義務の対象', '条件'], carried: ['現物を携帯', '条件'] },
  licshow: { presentation: ['道交法の提示義務', '条件'] },
  licreissue: { request: ['再交付事由', '条件'] },
  licfound: { surrender: ['旧証の返納義務', '条件'] },
  licaddress: { notify: ['警察への変更届', '条件'] },
  licquit: { voluntary: ['自主返納の条件', '条件'] },
  licpartial: { listed: ['法令の組み合わせ', '条件'] },
  licproof: { proof: ['経歴証明の申請要件', '条件'] },
  licagain: { waiver: ['再取得の免除条件', '条件'] },
  lictemp: { provisional: ['仮免許の免除条件', '条件'] },
  licerasure: { erase: ['免許情報の抹消義務', '条件'] },
  renewwindow: { first: ['更新開始日', '日付'], end: ['申請の最終日', '日付'] },
  renewterm: { years: ['更新後の有効年数', '年'] },
  renewsenior: { course: ['高齢者講習の対象', '条件'] },
  renewmind: { cognitive: ['認知機能検査の対象', '条件'] },
  renewskill: { practical: ['運転技能検査の対象', '条件'] },
  renewaway: { outside: ['経由申請の要件', '条件'] },
  renewearly: { early: ['期間前更新の要件', '条件'] },
  renewpair: { concurrent: ['同時申請の要件', '条件'] },
  renewexpire: { lapsed: ['未更新で失効', '条件'] },
  crashcase: { incident: ['交通事故の定義', '条件'] },
  crashaid: { act: ['停止等の措置義務', '条件'] },
  crashreport: { crew: ['他の乗務員が報告', '条件'], scene: ['現場の警察官に報告', '条件'] },
  crashwait: { authority: ['命令・指示の対象', '条件'] },
  crashresume: { handover: ['業務継続の特例', '条件'] },
  crashride: { barred: ['同乗者の妨害禁止', '条件'] },
  crashcert: { request: ['申請者と届出', '条件'] },
  crashyears: { within: ['原則の期間内', '条件'], years: ['原則の経過年数', '年'] },
  crashnet: { web: ['本人・届出・住所', '条件'] },
  svcqual: { covered: ['期間・金額等', '条件'] },
  svcquit: { later: ['中途解約の期間', '条件'] },
  svcfee: { damage: ['損害額の上限', '円'], ceiling: ['請求の上限', '円'] },
  svcgoods: { linked: ['関連商品の解除', '条件'] },
  visitkind: { visit: ['訪問販売', '条件'] },
  cashsale: { exempt: ['少額取引の例外', '条件'] },
  coolnotice: { sent: ['通知の発信', '条件'] },
  coolcost: {
    penalty: ['違約金', '円'],
    serviceCharge: ['提供済みの対価', '円'],
    returnCost: ['消費者の返送料', '円'],
  },
  unordered: { barred: ['返還請求の制限', '条件'] },
  cooling: { days: ['日数', '日'], end: ['末日', '日付'] },
  'mail-return': { end: ['末日', '日付'] },
  minor: { consent: ['同意が必要', '条件'] },
  land: { minimum: ['原則の期間', '年'], years: ['期間', '年'] },
  building: { indefinite: ['期間の定めなし', '条件'] },
  marriage: entitlement,
  quorum: { needed: ['必要な出席', '人'], ...entitlement },
  repass: { minimum: ['定足数', '人'], needed: ['必要な賛成', '人'], ...entitlement },
  amendment: { lowerMin: ['衆院の必要数', '人'], upperMin: ['参院の必要数', '人'], ...entitlement },
  stock: { minimum: ['定足数', '個'], needed: ['必要な賛成', '個'], ...entitlement },
  legalcare: { covers: ['法定養育費の対象', '条件'], monthly: ['法定養育費（月額）', '円'] },
  carepriority: {
    covers: ['先取特権の対象', '条件'],
    cap: ['月ごとの上限', '円'],
    secured: ['先取特権の対象額', '円'],
  },
  assetlimit: { years: ['申立期間', '年'], ...periodBeforeAdjustment },
  splitlimit: { years: ['請求期間', '年'], ...periodBeforeAdjustment },
  jointcare: { single: ['単独で行使できる', '条件'] },
  payfile: {
    eligible: ['給与所得者の申告不要特例', '条件'],
    combined: ['従たる給与と他の所得の合計', '円'],
    limit: ['指定の所得控除を加えた上限', '円'],
  },
  pensionfile: { eligible: ['公的年金等の申告不要特例', '条件'] },
  townfile: { separate: ['住民税の申告が別に必要', '条件'] },
  yearadjust: { eligible: ['年末調整の対象', '条件'] },
  onestop: { eligible: ['申告特例の条件', '条件'] },
  sideprofit: { amount: ['収入から必要経費を引いた額', '円'] },
  fileday: {
    first: ['申告開始日', '日付'],
    end: ['休日調整前の末日', '日付'],
    adjusted: ['申告・納付期限', '日付'],
  },
  acccover: { related: ['業務との関係を満たす', '条件'] },
  commuteway: { onRoute: ['通勤経路に該当', '条件'] },
  accmed: { form: ['請求書の様式', '文字'], direct: ['病院経由で提出', '条件'] },
  accdays: {
    waiting: ['待期', '日'],
    paid: ['労災保険の対象', '日分'],
    company: ['会社の休業補償', '日分'],
    benefit: ['1日分の保険給付', '円'],
    addition: ['1日分の特別支給金', '円'],
    perDay: ['1日分の合計', '円'],
    subtotal: ['一部負担金などの調整前', '円'],
  },
  accpay: {
    benefit: ['1日分の保険給付', '円'],
    addition: ['1日分の特別支給金', '円'],
    perDay: ['1日分の合計', '円'],
  },
  accbase: {
    calendarDays: ['3か月間の暦日数', '日'],
    rounded: ['端数切上げ後の額', '円'],
    basis: ['給付基礎日額の目安', '円'],
  },
  acccharge: { deduction: ['一部負担金', '円'], limit: ['上限', '円'] },
  accclaim: {
    from: ['起算点', '文字'],
    years: ['時効期間', '年'],
    care: ['療養費の立替分', '年'],
    absence: ['休業給付', '年'],
    disability: ['障害給付', '年'],
    survivors: ['遺族給付', '年'],
    funeral: ['葬祭料・葬祭給付', '年'],
    nursing: ['介護給付', '年'],
  },
  accassist: { support: ['事業主の助力義務', '条件'], claim: ['この事情があっても請求可能', '条件'] },
  injuryreport: {
    timing: ['報告時期', '分類'],
    month: ['報告の期限月', '月'],
    nextYear: ['翌年の報告期限', '条件'],
  },
  visitweeks: { weeks: ['1回の時間を確保する期間の上限', '週'] },
  pregend: { special: ['均等法9条4項の無効の特則が適用', '条件'] },
  sexbias: { article: ['均等法の根拠条文', '条'] },
  powercheck: { all: ['3要素をすべて確認', '条件'], count: ['当てはまる要素', '項目'] },
  customercheck: { all: ['3要素をすべて確認', '条件'], count: ['当てはまる要素', '項目'] },
  reportharm: { banned: ['相談等を理由とした不利益取扱いの禁止', '条件'] },
  equalpart: { eligible: ['通常の労働者と同視すべき条件', '条件'] },
  explainpart: { paragraph: ['説明等に関する第14条の該当箇所', '項'] },
  unionharm: { item: ['不当労働行為の類型（7条）', '区分'] },
  bargain: { banned: ['団体交渉拒否の禁止', '条件'] },
  strikevote: { minimum: ['過半数に必要な賛成人数', '人'], shortfall: ['足りない人数', '人'] },
  wagecut: {
    singleLimit: ['1件の限度', '円'],
    totalLimit: ['支払期の限度', '円'],
    singleOver: ['1件の超過', '円'],
    totalOver: ['合計の超過', '円'],
  },
  workpenalty: { prohibited: ['違約金等の予定の禁止', '条件'] },
  paydeduct: { covered: ['法令・書面協定による控除の例外', '条件'] },
  paycycle: {
    applies: ['毎月・一定期日払いの適用', '条件'],
    monthly: ['毎月払い', '条件'],
    fixed: ['一定期日払い', '条件'],
  },
  exitproof: { include: ['記載の義務', '条件'] },
  dismissproof: { required: ['予告期間中の請求に基づく交付義務', '条件'] },
  assistlimit: { limit: ['人力に対する補助の上限', '文字'] },
  assistcheck: { within: ['補助比率の上限以内', '条件'], limit: ['人力に対する補助の上限', '文字'] },
  smallmotor: { qualifies: ['特定小型の寸法・構造の基準に適合', '条件'] },
  smallage: { eligible: ['16歳以上の年齢条件を満たす', '条件'] },
  smallwalk: { permitted: ['特例の歩道通行の要件を満たす', '条件'] },
  pedaluse: { driving: ['運転に該当', '条件'], licensed: ['免許が必要', '条件'] },
  cyclefit: { ordinary: ['普通自転車の要件に適合', '条件'] },
  cyclebrake: { meets: ['制動装置の基準に適合', '条件'] },
  cyclelamp: { required: ['点灯義務', '条件'] },
  cyclerear: { required: ['反射器材が必要', '条件'], banned: ['反射器材の不足で運転禁止', '条件'] },
  cyclepath: { required: ['自転車道を通る義務', '条件'] },
  cyclecross: { designated: ['横断帯を通る義務', '条件'], blocked: ['乗車横断の禁止', '条件'] },
  cycleturn: {
    band: ['横断帯を進む', '条件'],
    twoStage: ['二段階右折', '条件'],
    signalAgain: ['向きを変えた後の信号を確認', '条件'],
  },
  lightphase: {
    blocked: ['信号による進行・横断開始の禁止', '条件'],
    pause: ['赤点滅で一時停止が必要', '条件'],
    caution: ['点滅で他の交通に注意して進行', '条件'],
  },
  speedlimit: { kph: ['この条件での最高速度', 'km/h'], posted: ['指定速度を適用', '条件'] },
  seatbelt: { required: ['着用義務が適用される', '条件'], own: ['運転者本人の座席', '条件'] },
  drivephone: { banned: ['第71条第5号の5による禁止', '条件'] },
  drivealcohol: { banned: ['飲酒運転等の禁止', '条件'], paragraph: ['第65条の該当項', '項'] },
  hardbrake: { banned: ['第24条による禁止', '条件'] },
  sidebyside: { banned: ['自転車の並進禁止', '条件'] },
  walkedge: {
    path: ['歩道等を通る義務', '条件'],
    right: ['右側端を通る義務', '条件'],
    leftOption: ['左側端を選べる', '条件'],
    avoid: ['指定部分を避ける努力義務', '条件'],
  },
  footcross: {
    restricted: ['この渡り方は禁止', '条件'],
    location: ['場所に制限あり', '条件'],
    slant: ['斜め横断の禁止に該当', '条件'],
    close: ['車両等の直前直後の禁止に該当', '条件'],
  },
  bikestrip: { allowed: ['この路側帯を通行できる', '条件'] },
  bikefoot: {
    marked: ['通行指定部分あり', '条件'],
    slow: ['進むときに徐行が必要', '条件'],
    stop: ['一時停止が必要', '条件'],
  },
  bikepass: {
    adjust: ['間隔に応じた安全な速度が必要', '条件'],
    left: ['自転車もできる限り左側端へ寄る義務', '条件'],
    overtake: ['追越しの注意義務を適用', '条件'],
  },
  crossyield: {
    ready: ['停止できる速度での接近義務', '条件'],
    stop: ['一時停止が必要', '条件'],
    yield: ['歩行者の通行を妨げてはならない', '条件'],
  },
  crossblind: { stop: ['前に出る前に一時停止が必要', '条件'] },
  crosspass: { banned: ['この場所での追越し等を禁止', '条件'], limit: ['禁止範囲の境界（手前）', 'cm'] },
  unmarked: { protect: ['第38条の2による通行妨害の禁止', '条件'] },
  stopline: {
    stop: ['第43条による一時停止が必要', '条件'],
    line: ['第43条の停止位置は停止線の直前', '条件'],
  },
  slowzone: { slow: ['第42条による徐行が必要', '条件'] },
  railstop: { banned: ['踏切への進入禁止', '条件'], stop: ['踏切の手前で停止・待機が必要', '条件'] },
  emergency: { right: ['右側に寄る例外に該当', '条件'], stop: ['交差点を避け一時停止が必要', '条件'] },
  horn: { mandatory: ['警音器を鳴らす義務あり', '条件'], banned: ['警音器の使用禁止', '条件'] },
  jamblock: { banned: ['第50条による進入禁止', '条件'] },
  schoolbus: { slow: ['通学通園バスの特則で徐行が必要', '条件'], check: ['特則で安全確認が必要', '条件'] },
  junction: { slow: ['第36条第3項による徐行が必要', '条件'], protect: ['相手の車の進行妨害を禁止', '条件'] },
  childseat: { required: ['使用義務あり', '条件'], limit: ['義務の年齢上限（未満）', '歳'] },
  sidewalk: { allowed: ['歩道を通行できる', '条件'] },
  helmet: { role: ['確認した立場', '分類'], effort: ['努力義務あり', '条件'] },
  blueticket: ageLimit,
  license: { examAge: ['受験の年齢条件を満たす', '条件'], issueAge: ['交付の年齢条件を満たす', '条件'] },
  stoptype: { parked: ['駐車に該当', '条件'] },
  nostop: { limitCm: ['禁止範囲の境界', 'cm'], prohibited: ['駐停車禁止', '条件'] },
  nopark: { limitCm: ['禁止範囲の境界', 'cm'], prohibited: ['駐車禁止', '条件'] },
  clearance: { minimumCm: ['必要な余地', 'cm'], shortfallCm: ['不足幅', 'cm'] },
  alcohol: ageLimit,
  tobacco: ageLimit,
  criminalage: { minimum: ['刑事責任年齢', '歳'], excluded: ['刑事未成年', '条件'] },
  regulations: { minimum: ['常時使用する人数の下限', '人'], required: ['作成・届出が必要', '条件'] },
  protection: { afterDays: ['休業後の制限期間', '日'], restricted: ['解雇制限あり', '条件'] },
  hours: { dayOver: ['1日の超過時間', '分'], weekOver: ['週の超過時間', '分'] },
  dayoff: { required: ['必要な休日', '日'], missing: ['不足日数', '日'] },
  overtime: { limitMinutes: ['原則の限度', '分'], extra: ['超過時間', '分'] },
  workload: {
    totalLimit: ['期間合計の基準', '分'],
    inclusive: ['基準ちょうどを含む', '条件'],
    within: ['基準を満たす', '条件'],
  },
  premium: { extraRate: ['最低割増率', '%'], totalRate: ['通常分を含む率', '%'] },
  suspension: {
    rate: ['平均賃金に対する率', '%'],
    thresholdTenths: ['基準額', '十分の一円'],
    enough: ['最低額を満たす', '条件'],
  },
  finalpay: { deadline: ['請求からの期限', '日'], over: ['超過日数', '日'] },
  prenatal: { weeks: ['出産前の期間', '週'], days: ['日数換算', '日'] },
  feeding: { times: ['1日の回数', '回'], minutesEach: ['1回あたりの時間', '分'] },
  retirement: { minimumMet: ['定年の下限を満たす', '条件'], measures: ['雇用確保措置が必要', '条件'] },
  childcare: daysOff,
  carebreak: daysOff,
  careleave: splitLeave,
  papaleave: splitLeave,

  national: { category: ['国民年金の区分', '区分'] },
  kosei: { member: ['被保険者に該当', '条件'] },
  pensionbase: basicPension,
  pensionwork: { ...basicPension, employeePeriod: ['厚生年金の期間あり', '条件'] },
  pensionstart: { reached: ['年齢到達日', '日付'], startMonth: ['支給開始月', '月分'] },
  pensionpay: { nominal: ['調整前の支払日', '日付'], paidOn: ['定期支払日', '日付'] },
  pensiondue: { nominal: ['調整前の納期限', '日付'], due: ['納期限', '日付'] },
  pensionfee: {
    base: ['通常の月額', '円'],
    add: ['付加保険料', '円'],
    monthly: ['毎月の合計', '円'],
    annual: ['12か月の合計', '円'],
  },
  jobcover: { hoursMet: ['週の時間要件を満たす', '条件'], daysMet: ['雇用見込みの要件を満たす', '条件'] },
  jobmonth: { months: ['算入できる期間', 'か月'] },
  jobqual: { required: ['必要な被保険者期間', 'か月'], months: ['確認した月数', 'か月'] },
  pointcarry: {
    carryReason: ['前回分の扱い', '分類'],
    creditedOld: ['加算する前回分', '点'],
    creditTotal: ['2件での合計', '点'],
  },
  pointdoc: { pointCertificate: ['証明書の用途', '分類'] },
  pointnotice: {
    noticeBasis: ['確認した内容', '分類'],
    noticeFrom: ['通知対象の下限', '点'],
    noticeTo: ['通知対象の上限', '点'],
  },
  carlamp: {
    lampDuty: ['走行時の点灯義務', '条件'],
    head: ['前照灯の点灯が必要', '条件'],
    side: ['車幅灯の点灯が必要', '条件'],
    tail: ['尾灯の点灯が必要', '条件'],
    plate: ['番号灯の点灯が必要', '条件'],
  },
  parklamp: {
    parkLamp: ['ハザードまたは尾灯の点灯義務', '条件'],
    lit: ['ハザードまたは尾灯を点灯中', '条件'],
  },
  lowbeam: {
    dimSituation: ['相手を妨げるおそれのある場面', '条件'],
    dimMethod: ['光度と装備に応じた操作', '分類'],
  },
  mudsplash: { sprayDuty: ['飛散で他人に迷惑を及ぼさない義務', '条件'] },
  buslane: {
    busApplies: ['指定と車両の範囲', '条件'],
    busAvoid: ['通行を避ける', '条件'],
    busExit: ['速やかに出る', '条件'],
    busException: ['通行できる例外', '条件'],
  },
  arrowlane: {
    arrowApplies: ['方向別指定の対象', '条件'],
    arrowException: ['例外あり', '条件'],
    arrowFollows: ['指定と一致', '条件'],
  },
  towlane: {
    towHeavy: ['重被牽引車', '条件'],
    towSpecial: ['本線車道の特則', '条件'],
    towRight: ['追越しは直近の右側', '条件'],
    towFirst: ['左から第1通行帯', '条件'],
    towDesignated: ['指定通行帯', '条件'],
    towException: ['通行帯の例外', '条件'],
  },
  termnotice: {
    noticeRequired: ['30日前の予告の対象', '条件'],
    noticeDays: ['予告に必要な日数', '日'],
    termDeadline: ['満了日の30日前', '日付'],
    actualLead: ['実際の予告期間', '日'],
    daysShort: ['不足日数', '日'],
  },
  termletter: {
    letterScope: ['理由証明の対象', '条件'],
    requested: ['請求済み', '条件'],
    articlePart: ['告示第3条の該当項', '項'],
  },
  termcap: { capReason: ['新設・短縮理由の事前説明', '条件'] },
  termlong: { longer: ['契約を長くする努力義務', '条件'] },
  termrenew: { renewDeemed: ['みなし承諾の条件', '条件'], renewOutline: ['更新の要件を確認', '条件'] },
  licfine: {
    forgotYen: ['不携帯の反則金', '円'],
    forgotMax: ['不携帯の罰金の上限', '円'],
    conditionYen: ['免許条件違反の反則金', '円'],
    conditionPoints: ['免許条件違反の基礎点数', '点'],
    conditionMax: ['免許条件違反の罰金の上限', '円'],
    conditionMonths: ['免許条件違反の拘禁刑の上限', 'か月'],
    absentPoints: ['無免許運転の基礎点数', '点'],
    absentMax: ['無免許運転の罰金の上限', '円'],
    absentMonths: ['無免許運転の拘禁刑の上限', 'か月'],
  },
  phonefine: {
    holdingYen: ['保持の反則金', '円'],
    holdingPoints: ['保持の基礎点数', '点'],
    holdingMax: ['保持の罰金の上限', '円'],
    holdingMonths: ['保持の拘禁刑の上限', 'か月'],
    dangerPoints: ['交通の危険の基礎点数', '点'],
    dangerMax: ['交通の危険の罰金の上限', '円'],
    dangerMonths: ['交通の危険の拘禁刑の上限', 'か月'],
  },
  speedfine: {
    streetFrom: ['一般道路で反則対象外となる超過幅', 'km/h'],
    expressFrom: ['高速道路で反則対象外となる超過幅', 'km/h'],
    excess: ['超過幅', 'km/h'],
    streetYen: ['一般道路の反則金', '円'],
    streetPoints: ['一般道路の基礎点数', '点'],
    expressYen: ['高速道路の反則金', '円'],
    expressPoints: ['高速道路の基礎点数', '点'],
  },
  followgap: { applies: ['同じ進路の直後の車間保持義務', '条件'] },
  highgap: { approx: ['教則の目安（概算）', 'm'], basis: ['乾いた路面と新しいタイヤの目安', 'm'] },
  tramstop: { action: ['路面電車の後ろでの対応', '分類'] },
  busstart: { departure: ['発進を妨げない義務', '分類'] },
  passcut: { cut: ['車列の前での動き', '分類'] },
  passgain: { banAccel: ['追越し終了までの加速を禁止', '条件'] },
  yieldpass: { yield: ['左側端へ寄る義務', '分類'] },
  passkind: { kind: ['前車の横を通る動作', '分類'] },
  passzone: { zone: ['場所・相手による制限', '分類'] },
  passcentre: { centre: ['はみ出しの確認', '分類'] },
  passside: { side: ['追越しで通る側', '分類'] },
  passdouble: { double: ['二重追越しの確認', '分類'] },
  passkeep: { band: ['使う通行帯', '分類'] },
  sigturn: { side: ['合図の向き', '分類'], origin: ['30mの基準点', '分類'], metres: ['手前の距離', 'm'] },
  siglane: { side: ['合図の向き', '分類'], seconds: ['動作の何秒前', '秒'] },
  siground: { side: ['合図の向き', '分類'], moment: ['合図の開始', '分類'] },
  siglamp: { lamp: ['灯火の方法', '分類'], moment: ['合図の開始', '分類'] },
  sigscale: {
    distanceTenths: ['3秒で進む距離', '十分の一m'],
    timeTenths: ['30mの所要時間', '十分の一秒'],
    relation: ['3秒で進む距離と30mの比較', '分類'],
  },
  lanechange: { reason: ['禁止・例外の確認', '分類'] },
  turnpath: { approach: ['あらかじめ寄る位置', '分類'], path: ['進み方', '分類'] },
  laneassist: { duty: ['後続車の妨害禁止', '分類'] },
  penrelief: {
    path: ['制度の候補', '分類'],
    familyKey: ['免除・学生特例の審査', '分類'],
    waitKey: ['納付猶予の審査', '分類'],
    evidence: ['本人の失業の確認', '分類'],
  },
  penwindow: {
    lost: ['失業日', '日付'],
    from: ['初月の上限', '月分'],
    until: ['末日の上限', '日付'],
    months: ['最長月数', 'か月'],
    years: ['申請年度の数', '年'],
  },
  penyear: {
    from: ['申請年度の開始', '月分'],
    until: ['申請年度の末日', '日付'],
    incomeYear: ['対象所得の年', '年'],
  },
  penlimit: {
    due: ['納付期限', '日付'],
    anniversary: ['納付期限の2年後', '日付'],
    receipt: ['窓口・郵送の受理期限', '日付'],
  },
  nhiloss: { group: ['資格と加入状況', '分類'] },
  nhispan: { from: ['軽減の開始月', '月分'], until: ['期間の末日', '日付'], months: ['最長月数', 'か月'] },
  nhiincome: { salary: ['前年の給与所得', '円'], adjustedSen: ['読み替え後の給与所得', '銭'] },
  taitofee: {
    pop: ['加入者数', '人'],
    kids: ['子ども', '人'],
    small: ['未就学児', '人'],
    careCount: ['介護分の対象人数', '人'],
    level: ['低所得世帯の均等割軽減', '割'],
    headIncome: ['世帯主の前年所得', '円'],
    headBase: ['世帯主の賦課のもととなる所得', '円'],
    mateIncome: ['もう1人の前年所得', '円'],
    mateBase: ['もう1人の賦課のもととなる所得', '円'],
    base: ['賦課のもととなる所得の合計', '円'],
    careBase: ['介護分の対象所得', '円'],
    combined: ['軽減判定に使う世帯所得', '円'],
    extra: ['給与収入に応じた軽減基準への加算額', '円'],
    medical: ['医療分の年額', '円'],
    medicalShare: ['医療分の所得割（上限適用前）', '円'],
    medicalFlat: ['医療分の均等割（軽減後）', '円'],
    senior: ['後期高齢者支援金分の年額', '円'],
    seniorShare: ['後期高齢者支援金分の所得割（上限適用前）', '円'],
    seniorFlat: ['後期高齢者支援金分の均等割（軽減後）', '円'],
    care: ['介護納付金分の年額', '円'],
    careShare: ['介護納付金分の所得割（上限適用前）', '円'],
    careFlat: ['介護納付金分の均等割（軽減後）', '円'],
    child: ['子ども・子育て支援金分の年額', '円'],
    childShare: ['子ども・子育て支援金分の所得割（上限適用前）', '円'],
    childFlat: ['子ども・子育て支援金分の均等割（軽減後）', '円'],
    annual: ['国保料の年額', '円'],
    first: ['普通徴収の初回の目安', '円'],
    later: ['2回目以降の1回分の目安', '円'],
  },
  taitopay: {
    annual: ['国保料の年額', '円'],
    first: ['普通徴収の初回の目安', '円'],
    later: ['2回目以降の1回分の目安', '円'],
  },
  nhimonths: {
    chargedMonths: ['保険料の対象月数', 'か月'],
    firstMonth: ['最初の月', '月'],
    lastMonth: ['最後の月', '月'],
  },
  nhibill: {
    action: ['確認する内容', '分類'],
    transition: ['切替えの種類', '分類'],
    filingNeeded: ['国保の脱退届が未提出', '条件'],
    lastMonth: ['最後の月', '月'],
  },
  nhibalance: {
    excess: ['納めすぎ', '円'],
    owing: ['年額に対する不足額', '円'],
    applied: ['別の未納への充当額', '円'],
    refund: ['還付の目安', '円'],
    remaining: ['充当後の未納残額', '円'],
  },
  swapstay: {
    blockedAt: ['満たさない条件', '分類'],
    covers: ['免許と滞在の条件に該当', '条件'],
    confirmedDays: ['証明できる滞在', '日'],
    stayGap: ['90日までの不足', '日'],
  },
  swapcheck: { knowledgeNeeded: ['知識確認が必要', '条件'], skillNeeded: ['技能確認が必要', '条件'] },
  swapmarks: {
    covers: ['入力した項目が基準に到達', '条件'],
    correctGap: ['知識確認の不足', '問'],
    skillGap: ['技能確認の不足', '点'],
  },
  visituse: { covers: ['確認した利用条件に該当', '条件'] },
  visitdocs: { covers: ['この証書が対象', '条件'], termPaper: ['証書の種類', '分類'] },
  visitperiod: {
    covers: ['今回の期間がある', '条件'],
    first: ['起算する上陸日', '日付'],
    landEnd: ['上陸から1年の最終日', '日付'],
    paperEnd: ['証書による上限日', '日付'],
    through: ['両方を満たす上限日', '日付'],
  },
  idpissue: { covers: ['申請の対象', '条件'], category: ['指定区分の目安', '文字'] },
  idpreturn: { action: ['手続', '分類'], start: ['手続の起点', '文字'] },
  idpphoto: { covers: ['写真の条件を満たす', '条件'], photos: ['申請用の写真', '枚'] },
  jobdaily: {
    jobDaily: ['基本手当日額', '円'],
    seniorDaily: ['一時金の1日相当額', '円'],
    rawWage: ['上下限適用前の賃金日額', '円'],
    wageLimit: ['年齢別の賃金日額上限', '円'],
    usedWage: ['計算に使った賃金日額', '円'],
    standardWage: ['6か月の原則額', '円'],
    guaranteedWage: ['日給等の最低保障', '円'],
    firstDaily: ['逓減式の額', '円'],
    secondDaily: ['5％と加算額の式', '円'],
    sixTotal: ['対象6か月の賃金', '円'],
  },
  rejob: {
    rejobYen: ['再就職手当の試算', '円'],
    rejobRate: ['残日数による支給率', '%'],
    usedDaily: ['上限適用後の日額', '円'],
    minimumDays: ['60％の開始日数', '日'],
    higherDays: ['70％の開始日数', '日'],
    shortBy: ['3分の1までの不足', '日'],
  },
  jobwait: { remaining: ['待期の残り', '日'] },
  jobdays: { days: ['所定給付日数', '日'] },
  jobsenior: { maximum: ['期間区分の上限', '日分'], days: ['給付額の算定日数', '日分'] },
  standardpay: { grade: ['等級', '等級'], standard: ['標準報酬月額', '円'] },
  sick: grant,
  maternity: {
    start: ['支給対象の初日', '日付'],
    end: ['支給対象の末日', '日付'],
    delay: ['予定日超過', '日'],
    ...grant,
  },
  baby: { additional: ['1児の加算額', '円'], each: ['1児の支給額', '円'], total: ['一時金の合計', '円'] },
  benefitlimit: { start: ['時効の起算日', '日付'], end: ['補正前の満了日', '日付'] },
  voluntary: {
    qualified: ['加入期間を満たす', '条件'],
    start: ['資格喪失日', '日付'],
    nominal: ['20日目', '日付'],
    end: ['申出期限', '日付'],
  },
  nhi: { start: ['資格取得日', '日付'], day14: ['届出の14日目', '日付'] },
  copay: { ...coRate, schoolEnd: ['就学前区分の末日', '日付'], older: ['70歳区分の開始日', '日付'] },
  seniorcover: { included: ['医療制度の対象', '条件'] },
  seniorrate: coRate,
  carecover: { category: ['介護保険の区分', '区分'] },
  childamount: {
    regularOlder: ['通常額の年長児', '人'],
    regularYoung: ['通常額の年少児', '人'],
    added: ['第3子以降', '人'],
    amount: ['児童手当の月額', '円'],
  },
  childage: {
    revised: ['3歳の区分変更', '月分'],
    last: ['支給対象の末日', '日付'],
    siblingEnd: ['加算で数える年齢の末日', '日付'],
  },
  childrequest: {
    fifteenth: ['事由翌日から15日目', '日付'],
    exception: ['15日特例の適用', '条件'],
    first: ['支給開始月', '月分'],
  },
  childmonth: {
    payment: ['定期支払月', '月分'],
    earlier: ['対象月の最初', '月分'],
    later: ['対象月の最後', '月分'],
  },
}
function info(rule: string, key: string) {
  const row = Object.hasOwn(amounts, rule) ? amounts[rule] : undefined
  return row && Object.hasOwn(row, key) ? row[key] : undefined
}
export function metricLabel(rule: string, key: string) {
  return info(rule, key)?.[0] ?? key
}
export function metricUnit(rule: string, key: string) {
  return info(rule, key)?.[1]
}
export function compareAmount(rule: string, key: string) {
  const unit = metricUnit(rule, key)
  return (
    unit &&
    !['条', '項', '条件', '付与', '区分', '分類', '持分', '日付', '月分', '文字', '端数処理前'].includes(unit)
  )
}
const roadLabels: Record<string, Record<string, string>> = {
  pointcarry: {
    conditions: '累積の原則と除外条件',
    year: '1年で加算なし',
    quarter: '前2年・1〜3点・後3か月で加算なし',
    add: '加算する',
  },
  pointdoc: {
    current: '現在の点数',
    history: '違反・事故・処分の記録',
    both: '点数と過去の記録',
    clear: '無事故・無違反の期間',
  },
  pointnotice: {
    letter: '届いた書面への対応',
    list: '前歴ごとの通知対象',
    none: '前歴なし',
    once: '前歴1回',
    outside: '前歴2回以上',
  },
  tramstop: { stop: '後方で停止', slow: '左を徐行できる例外' },
  busstart: { yield: '進路変更を妨げない', abrupt: '急な操作が必要な場合の例外', signal: '発進の合図なし' },
  passcut: { insert: '前への割込みを禁止', across: '前を横切るのを禁止', side: '横に並ぶだけ' },
  yieldpass: {
    left: 'できる限り左側端に寄って譲る',
    bands: '法27条2項の対象外（車両通行帯）',
    room: '法27条2項の対象外（余地あり）',
    speed: '法27条2項の速度要件外',
  },
  passkind: { pass: '追越し', along: '進路を変えない追抜き', beside: '並んだ段階' },
  passzone: {
    junction: '交差点と手前30m以内',
    rail: '踏切と手前30m以内',
    cross: '横断歩道等と手前30m以内',
    corner: '曲がり角付近',
    crest: '上り坂の頂上付近',
    down: '急な下り坂',
    sign: '追越し禁止の標識等',
    tunnel: '通行帯のないトンネル',
    far: '手前30mより遠い',
    priority: '優先道路上の交差点',
    bands: '通行帯のあるトンネル',
    small: '法30条の対象外の相手',
  },
  passcentre: {
    mark: 'はみ出し禁止の標識等',
    width: '左側部分が6m以上',
    view: '見通せない',
    risk: '対向車などへの影響',
    narrow: '法17条5項4号に該当',
  },
  lowbeam: {
    below: '光度が1万カンデラを超えない',
    switch: '走行用前照灯から切り替える',
    dip: '光度を減じるか下向きにする',
  },
  passside: { right: '右側', left: '左側', exception: '軌道が左端の例外' },
  passdouble: { blocked: '開始禁止', type: '先頭の車種が対象外', none: '前車は追越しをしない' },
  passkeep: {
    next: 'すぐ右の通行帯',
    left: '一番左の通行帯',
    slow: '一番左の通行帯',
    except: '速度に応じて最も右以外',
  },
  sigturn: { left: '左', right: '右', edge: '交差点の手前の側端', return: '転回地点', place: '曲がる地点' },
  siglane: { left: '左', right: '右', either: '進路を変える側' },
  siground: {
    left: '左',
    first: '進入時',
    later: '直前の出口の横を通過した時',
    both: '進入時または直前の出口の通過時',
  },
  siglamp: {
    left: '左の方向指示器',
    right: '右の方向指示器',
    brake: '制動灯',
    reverse: '後退灯',
    exit: '出口の位置による',
    turnOrLane: '30m手前または3秒前',
    action: 'その動作をしようとする時',
  },
  sigscale: { equal: '同じ距離', shorter: '30m未満', longer: '30m超' },
  lanechange: {
    idle: 'みだりな変更',
    danger: '急な操作のおそれ',
    line: '禁止標示あり',
    clear: 'この条文の禁止に非該当',
    blocked: '障害で通行できない',
    yield: '緊急自動車に譲る',
    return: '通行区分に戻る',
  },
  turnpath: {
    left: '左側端',
    right: '右側端',
    middle: '道路の中央',
    marked: '指定通行区分',
    circle: '環状交差点の側端に沿う',
    exit: '徐行して道路外へ',
    edge: '左側端に沿う',
    inside: '中心の内側',
    near: '中心の直近の内側',
  },
  laneassist: {
    ordinary: '3規定の場面外',
    none: '合図の条件を満たさない',
    abrupt: '急な操作が必要な例外',
    protect: '妨げてはいけない',
  },
}
const format = (n: number) => n.toLocaleString('ja-JP')
export function metricValue(rule: string, key: string, val: unknown): string {
  const unit = metricUnit(rule, key)
  const s = String(val)
  if (unit === '端数処理前' && /^\d+\/[1-9]\d*$/.test(s)) {
    const [n, d] = s.split('/').map(Number)
    if (Number.isSafeInteger(n) && Number.isSafeInteger(d)) return payFigure(n, d) + '（端数処理前）'
  }
  if (unit === '銭' && typeof val === 'number')
    return format(Math.floor(val / 100)) + '円' + (val % 100 ? String(val % 100).padStart(2, '0') + '銭' : '')
  if (rule === 'idpissue' && key === 'category') return '指定欄 ' + s.split('').join('・')
  if ((rule === 'resplace' || rule === 'penyear') && key === 'incomeYear') return s + '年'
  if (unit === '分類' && Object.hasOwn(roadLabels, rule) && Object.hasOwn(roadLabels[rule], s))
    return roadLabels[rule][s]
  if (rule === 'penrelief' && unit === '分類') {
    const labels: Record<string, string> = {
      solo: '本人',
      head: '本人と世帯主',
      pair: '本人と配偶者',
      three: '本人・配偶者・世帯主',
      off: '対象外',
      study: '学生納付特例',
      both: '免除・納付猶予',
      exempt: '免除',
      job: '資料あり',
      pending: '資料を確認中',
      usual: '失業特例を使わない',
      paid: '納付済み',
      voluntary: '任意加入',
      employee: '第2号・第3号のみ',
    }
    return Object.hasOwn(labels, s) ? labels[s] : s
  }
  if (unit === '持分' && s === '1') return '全部（1）'
  if (unit === '分類') return Object.hasOwn(classes, s) ? classes[s] : s
  if (unit === '時間額' && /^\d+ 円$/.test(s)) return format(Number.parseInt(s, 10)) + '円'
  if (unit === '月分' && /^\d{4}-\d\d(?:-01)?$/.test(s))
    return s.slice(0, 4) + '年' + Number(s.slice(5, 7)) + '月'
  if (typeof val !== 'number' || !unit) return s
  switch (unit) {
    case '条件':
      return val === 1 ? 'はい' : val === 0 ? 'いいえ' : s
    case '条':
      return '第' + val + '条'
    case '項':
      return '第' + val + '項'
    case 'm':
      return format(val) + ' m'
    case 'km/h':
      return format(val) + ' km/h'
    case '区分':
      return val ? '第' + val + '号' : '対象外'
    case '等級':
      return '第' + val + '級'
    case '付与':
      return val === 5 ? '通常付与' : '週' + val + '日相当'
    case '百分率':
    case '年率':
      return format(val / 100) + '%'
    case '超過率':
      return format(val / 100) + 'ポイント'
    case '一万分の一円': {
      const digits = String(val % 10000)
        .padStart(4, '0')
        .replace(/0+$/, '')
      return format(Math.floor(val / 10000)) + (digits ? '.' + digits : '') + '円'
    }
    case '十分の一m':
      return (val / 10).toFixed(1) + 'm'
    case '十分の一秒':
      return (val / 10).toFixed(1) + '秒'
    case '十分の一円':
      return format(val / 10) + '円'
    case '持分':
    case '日付':
    case '月分':
    case '文字':
    case '時間額':
      return s
    default:
      return format(val) + unit
  }
}
