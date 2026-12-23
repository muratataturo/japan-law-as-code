import type { Rule, Facts } from '../engine.ts'
import { readReply } from './reply.ts'

const heirs = {
  children: ['相続する子供', '相続する子ども', '相続するお子さん'],
  grandchildren: ['子1人を代襲する孫'],
  ancestors: [],
  full: [],
  half: [],
}
const seats = { seats: ['総議員数'], present: ['出席議員', '出席議員数', '出席した議員'] }
const rate = ['比較する最低賃金額', '比較対象の最低賃金額']
// Whitelist the numeric facts for which a full field label (or a narrow equivalent)
// and its unit have a single meaning. A legal qualification is never derived here.
const names: Record<string, Record<string, string[]>> = {
  benefitqual: { insuredMonths: ['みなし被保険者期間', '通算みなし被保険者期間'] },
  childwork: {
    workDays: ['就業した日数', '就業日数', '働いた日数'],
    workMinutes: ['就業時間', '合計の就業時間', '働いた合計時間'],
  },
  birthwork: {
    workDays: ['就業した日数', '就業日数', '働いた日数'],
    workMinutes: ['就業時間', '合計の就業時間', '働いた合計時間'],
    birthDays: ['出生時育休の日数', '産後パパ育休の日数', '出生時育児休業日数'],
  },
  carework: {
    workDays: ['就業した日数', '就業日数', '働いた日数'],
    calendarDays: ['支給単位の暦日数', '対象期間の暦日数'],
  },
  leavepay: {
    wageDay: ['休業開始時賃金日額', '開始時賃金日額', '賃金日額', '休業前の日額'],
    paidDays: ['支給日数', '給付日数', '今回の支給日数'],
    priorDays: ['前回までの通算', '通算済みの給付日数', '前回までの支給日数'],
    unitPay: ['支給期間の支払賃金', '休業中の支払賃金', '休業中の賃金', '休業中の給与'],
  },
  birthpay: {
    wageDay: ['休業開始時賃金日額', '開始時賃金日額', '賃金日額', '休業前の日額'],
    birthDays: ['出生時育休の日数', '産後パパ育休の日数', '出生時育児休業日数'],
    unitPay: ['支給期間の支払賃金', '休業中の支払賃金', '休業中の賃金', '休業中の給与'],
  },
  supportpay: {
    wageDay: ['休業開始時賃金日額', '開始時賃金日額', '賃金日額', '休業前の日額'],
    supportDays: ['支援給付の対象日数', '本人の給付対象日数'],
  },
  carepay: {
    wageDay: ['休業開始時賃金日額', '開始時賃金日額', '賃金日額', '休業前の日額'],
    paidDays: ['支給日数', '給付日数', '今回の支給日数'],
    unitPay: ['支給期間の支払賃金', '休業中の支払賃金', '休業中の賃金', '休業中の給与'],
  },
  shortpay: {
    baseMonth: [
      '育児時短就業開始時賃金月額',
      '時短開始時賃金月額',
      '開始時賃金月額',
      '時短前の月額',
      '時短前の賃金',
      '時短前',
    ],
    shortWage: ['時短中の賃金', '時短後の賃金', '時短後の月額', '時短後', '時短中'],
  },
  benefitfree: { benefit: ['受け取った給付金', '育休給付の受給額', '給付受取額', '給付総額', '給付額'] },
  parentparts: { parts: ['通常の育休の回数', '通常育休の回数', '育児休業の取得回数'] },
  parentplus: { usedDays: ['本人の既取得日数', '本人の取得済み日数'] },
  shortshift: { scheduledMinutes: ['1日の所定労働時間', '1日所定労働時間'] },
  flexwork: { measures: ['法定の措置', '導入した種類', '柔軟な働き方の措置'] },
  flexremote: { remoteDays: ['テレワークは月', '在宅勤務は月'] },
  flexdays: { supportDays: ['養育両立支援休暇は年', '養育両立支援休暇は年間'] },
  familyexempt: { spanMonths: ['残業免除の請求期間', '所定外労働制限の期間'] },
  familyhours: { extended: ['育児中の時間外労働', '介護中の時間外労働'] },
  familynight: { spanMonths: ['深夜業制限の請求期間', '夜勤免除の請求期間'] },
  parentpublish: { employees: ['常時雇用する労働者', '常時雇用', '会社全体で常時'] },
  careoptions: {
    careMonths: ['介護時短の利用期間', '介護の時短を使える期間'],
    uses: ['介護時短の利用回数', '介護の時短を使える回数'],
  },
  careinfo: { yearStart: ['年度開始月', '年度の開始月'] },
  estateprice: {
    count: ['税法上の法定相続人数', '法定相続人の数', '法定相続人', '法定相続人数'],
    net: ['課税価格の合計額', '課税価格の合計', '課税価格合計'],
  },
  lifeallowance: {
    count: ['税法上の法定相続人数', '法定相続人の数', '法定相続人', '法定相続人数'],
    received: ['死亡保険金の合計', '死亡保険金合計', '死亡保険金'],
  },
  deathpay: {
    count: ['税法上の法定相続人数', '法定相続人の数', '法定相続人', '法定相続人数'],
    received: ['死亡退職金の合計', '死亡退職金合計', '死亡退職金'],
  },
  minorcredit: { age: ['相続時の満年齢', '財産を取得したときの年齢', '相続開始時の年齢'] },
  disabilitycredit: { age: ['相続時の満年齢', '財産を取得したときの年齢', '相続開始時の年齢'] },
  spousecap: {
    net: ['課税価格の合計額', '課税価格の合計', '課税価格合計'],
    acquired: ['配偶者が取得した課税価格'],
  },
  giftadd: {
    recent: ['直近3年の対象贈与', '相続開始前3年以内の贈与額'],
    earlier: ['3年より前の対象贈与', '3年より前の加算対象額'],
  },
  accdays: { lostDays: [], dailyBasis: [] },
  accpay: { dailyBasis: [] },
  svcqual: { contractPrice: [] },
  svcfee: { servicePrice: [], supplied: [], monthFee: [] },
  cashsale: { salePrice: [] },
  accbase: { injuryMonth: [], priorWages: [] },
  acccharge: { careTotal: [] },
  injuryreport: { awayDays: [], occurredMonth: [] },
  payfile: { filingPay: [], filingOther: [], secondPay: [], filingCredits: [] },
  pensionfile: { filePension: [], pensionOther: [] },
  yearadjust: { adjustPay: [] },
  onestop: { recipients: [] },
  sideprofit: { sideSales: [], sideCosts: [] },
  fileday: { incomeYear: [] },
  giftfile: { givenYear: ['贈与を受けた年', '贈与年', '贈与された年'] },
  standardpay: { remuneration: ['算定済みの報酬月額', '健康保険の報酬月額'] },
  sick: { absent: ['連続休業日数', '労務不能日数'], average: ['標準報酬月額の平均', '平均標準報酬月額'] },
  maternity: { average: ['標準報酬月額の平均', '平均標準報酬月額'] },
  baby: { infants: ['出産児数', '胎児数'] },
  voluntary: { continuous: ['退職前の継続加入期間', '継続被保険者期間'] },
  seniorcover: { age: ['現在の満年齢'] },
  carecover: { age: ['現在の満年齢'] },
  childamount: {
    underThree: ['3歳未満の人数', '3歳未満の子'],
    older: ['3歳以上の支給対象', '3歳以上の人数'],
    siblings: ['年長のきょうだい', '多子加算のきょうだい'],
  },
  national: { age: ['現在', '今', '満年齢'] },
  kosei: { age: ['現在', '今', '満年齢'] },
  pensionbase: { age: ['現在', '今', '満年齢'], qualified: ['受給資格期間', '通算の受給資格期間'] },
  pensionwork: {
    age: ['現在', '今', '満年齢'],
    qualified: ['受給資格期間'],
    employeeMonths: ['厚生年金の加入期間', '厚生年金加入歴'],
  },
  jobcover: {
    weekly: ['週所定労働時間', '週の所定時間'],
    prospect: ['継続雇用の見込', '雇用予定日数', '契約日数'],
  },
  jobmonth: { paidDays: ['賃金支払い基礎日数', '基礎日数'], paidMinutes: ['賃金支払い基礎時間', '基礎時間'] },
  jobqual: {
    recentTwo: ['直近2年間の被保険者期間', '離職前2年で', '離職前2年間で'],
    recentOne: ['直近1年間の被保険者期間', '離職前1年で', '直近1年で', 'うち1年で'],
  },
  jobwait: { idle: ['求職申込後の失業日数', '失業日数'] },
  jobdays: {
    separation: ['離職時', '離職時点', '退職時', '離職時年齢'],
    earnedYears: ['算定基礎期間', '通算被保険者期間'],
  },
  jobsenior: { seniorMonths: ['算定基礎期間'], daysLeft: ['受給期限まであと', '認定日から期限まで'] },
  regulations: {
    workers: [
      '常時使用する従業員',
      '常時雇用する労働者',
      '事業場の常用労働者',
      '当店は常時',
      'この店舗で常時',
    ],
  },
  protection: { elapsed: ['療養休業終了後', '産前産後休業終了後'] },
  hours: {
    longest: ['最長日の実働', '最長の実働', '最長の1日', '最も長い日の実働'],
    weekly: ['週の実働', '週の実労働', '週合計の実働', '1週間の実働合計'],
  },
  dayoff: { daysOff: ['期間中の休日数', '同じ週の休日数'] },
  overtime: { extended: ['法定休日を除く残業', '法定休日労働を除く時間外労働'] },
  workload: { span: ['確認期間の月数'], combined: ['時間外と休日労働の合計', '残業と休日労働の合計'] },
  fundsize: { staff: [], capital: [] },
  paylate: { principal: [] },
  avgspan: { cutDay: [] },
  avgwage: { spanDays: [], fixedPay: [], earnedPay: [], workDays: [] },
  offamount: {
    offDays: [],
    dailyYen: [],
    dailySen: [],
    spanDays: [],
    fixedPay: [],
    earnedPay: [],
    workDays: [],
  },
  fireamount: {
    notice: [],
    dailyYen: [],
    dailySen: [],
    spanDays: [],
    fixedPay: [],
    earnedPay: [],
    workDays: [],
  },
  advancepay: { returnDays: [] },
  suspension: {
    averagePay: ['労基法上の平均賃金', '1日の平均賃金', '平均賃金'],
    paid: ['1日分の休業手当', '休業手当の日額', '1日あたりの休業手当'],
  },
  finalpay: { afterRequest: ['賃金の請求後', '退職後の請求から'] },
  feeding: { infantMonths: ['子の月齢', '生後'] },
  retirement: { retirementAge: ['定年', '定年年齢'] },
  childcare: {
    childrenCount: ['対象の子どもの人数', '小3までの子', '小学3年生までの子'],
    childUsed: ['今年度の子の看護休暇の取得済み日数'],
  },
  carebreak: {
    familyCount: ['介護休暇の対象家族', '要介護の対象家族'],
    careUsed: ['今年度の介護休暇の取得済み日数'],
  },
  careleave: {
    careDays: ['介護休業の通算日数', '介護休業は通算', '介護休業は合計'],
    careTimes: ['介護休業の合計回数'],
  },
  papaleave: {
    birthDays: ['産後パパ育休の通算日数', '産後パパ育休は合計'],
    birthTimes: ['産後パパ育休の回数'],
  },
  leave: { total: ['全労働日数', '全労働日'], attended: ['出勤扱い', '出勤とみなす日数'] },
  interest: { balance: ['同じ営業貸主のほかの対象元本'] },
  designation: {
    grant: ['新たに付与された法定年休', '法定付与日数'],
    credited: ['本人請求と計画年休で取得済み'],
  },
  conversion: { contracts: ['開始済みの契約数'], months: ['満了までの通算契約期間'] },
  'wage-conversion': {
    daily: ['日給'],
    monthly: ['月給'],
    excluded: ['月給から除く額'],
    annualDays: ['年間の所定労働日数'],
    minutes: ['1日の所定時間'],
    requiredRate: rate,
  },
  'wage-commission': {
    fixed: ['固定月給'],
    variable: ['歩合給'],
    scheduled: ['月平均所定労働時間'],
    actual: ['月の総労働時間'],
    requiredRate: rate,
  },
  inheritance: heirs,
  allowance: { others: [], adopted: [] },
  estate: { taxable: ['課税遺産総額'], ...heirs },
  gift: { general: ['一般贈与財産の合計'], preferred: ['特例贈与財産の合計'] },
  cancellation: { fee: ['違約金と予定損害賠償額の合計'], average: ['確認した平均的な損害'] },
  land: { years: ['契約期間', '借地期間'] },
  building: { months: ['契約期間', '賃貸借期間'] },
  marriage: { first: ['私の年齢', '私', '自分'], second: ['相手の年齢', '相手', 'もう1人'] },
  quorum: seats,
  repass: { ...seats, yes: ['再議決に賛成した議員', '賛成議員数', '賛成議員'] },
  amendment: { lower: [], lowerYes: ['衆議院の賛成議員'], upper: [], upperYes: ['参議院の賛成議員'] },
  stock: { total: ['行使できる議決権総数'], attending: ['出席者の議決権数'], votes: ['賛成した議決権数'] },
}

function amountPattern(unit: string) {
  switch (unit) {
    case '円':
      return String.raw`(?:[\d,億万千百]+円|[1-9]\d{0,3}万(?=$|[、。!？?・]|です|で[、。]|よろしくお願いします))`
    case '分':
      return String.raw`(?:\d+時間(?:半|\d+分)?|\d+分)`
    case 'か月':
      return String.raw`(?:半年|\d+年(?:半|\d+(?:か|カ|ヶ|箇)月)?|\d+(?:か|カ|ヶ|箇)月)`
    default:
      return String.raw`[\d,]+` + unit
  }
}

function tag(text: string) {
  return text
    .normalize('NFKC')
    .replace(/\s/g, '')
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function labelledFacts(rule: Rule, s: string, today: string): Facts {
  const set = names[rule.id]
  const facts: Facts = {}
  if (
    !set ||
    /予定額|予想|希望|できれば|想定|見込み?|仮定|(?<!請)求人|増減|何人か(?!ら)|手取り|うろ覚え|いつか|たぶん|多分|おそらく|かどうか|違って/.test(
      rule.id === 'jobcover' ? s.replaceAll('継続雇用の見込', '') : s,
    )
  )
    return facts
  if (rule.id === 'marriage' && (s.match(/歳/g) ?? []).length === 2) {
    const ages = /(?<![\d.,〇零一二三四五六七八九十百千万億])(\d+歳)(?:の人)?と(?:満)?(\d+歳)(?![\d半])/.exec(
      s,
    )
    if (ages) {
      const a = readReply(rule, 'first', {}, ages[1], today)
      const b = readReply(rule, 'second', {}, ages[2], today)
      if (a.kind === 'answer' && b.kind === 'answer') return { first: a.value, second: b.value }
      return {}
    }
  }
  if (/(?:円|人|日|個|歳|か月|時間|年|件)(?:か|から|と|ないし|あるいは|又は|または)\d/.test(s)) return facts
  for (const [key, aliases] of Object.entries(set)) {
    const field = rule.fields[key]
    if (!field || field.type !== 'integer') continue
    const labels = [field.label, ...aliases].sort((a, b) => b.length - a.length).map(tag)
    const pattern = new RegExp(
      '(?:' + labels.join('|') + ')(?:が|は|:|で|の)?(' + amountPattern(field.unit) + ')',
      'g',
    )
    const candidates = [...s.matchAll(pattern)]
    if (candidates.length !== 1) continue
    const hit = candidates[0]
    const before = s.slice(0, hit.index)
    const after = s.slice(hit.index + hit[0].length)
    if (/(?:非|元|更新前の|以前の|他人の|最低|平均|仮の|別の|でない|除く|除外した|税引き?後の)$/.test(before))
      continue
    if (
      /^(?:[\d.半]|[と、,か]\d|ほど|前|後|弱|強|ずつ|以外|足り|不足|増|減|少な|追加|と聞|だろう|目|超|分の)/.test(
        after,
      )
    )
      continue
    const value = readReply(rule, key, facts, hit[1], today)
    if (value.kind === 'answer') facts[key] = value.value
  }
  return facts
}
