import { choice, date, integer, invalid, result, review, rule, scope, type StepFn } from '../engine.ts'
import { gate } from './applicability.ts'
import { yen } from './tax.ts'
import { displayDate } from './dates.ts'

const area = '税金'
export const residentSources = {
  move: {
    title: '横浜市　年度途中の転居と住民税の課税先',
    url: 'https://www.city.yokohama.lg.jp/faq/kukyoku/somu/somu-seimu/20211022132416063.html',
  },
  bills: {
    title: '新潟市　市・県民税と森林環境税の計算例',
    url: 'https://www.city.niigata.lg.jp/kurashi/zei/siraberu/kojin/keisanrei.html',
  },
  exit: {
    title: '埼玉県　給与からの特別徴収と退職時の一括徴収',
    url: 'https://www.pref.saitama.lg.jp/a0210/z-kurashiindex/z-kyuyo-tokucho-qa.html',
  },
  exitAmount: {
    title: '広島市　退職後の住民税の納め方',
    url: 'https://www.city.hiroshima.lg.jp/faq/life/1001690/1002962.html',
  },
}
const placeException = gate(
  '生活の本拠と住民票のずれ、国外転出、複数の住まい、単身赴任、事業所・家屋敷への課税は住所地の自治体に確認してください。',
  'localTax.294.1',
  'localTax.294.2',
  'localTax.294.3',
  'localTax.318.1',
)
const resplace = rule({
  id: 'resplace',
  area,
  name: '転居した年の個人住民税の課税先',
  question: '引っ越した年の住民税は前の市と今の市のどちらに払う？',
  scope:
    '国内で市区町村をまたいで一度引っ越した人の、通常の住所地課税です。指定年度と前年の対応を収録日の規定で示します。転居日から新住所を利用し、住民登録も同じ前提です。退職金への課税、過去の法改正や納付済みかは判定しません。',
  primary: 'localTax.318.1',
  reading: [residentSources.move],
  fields: {
    applicability: scope(
      '転居と住民登録',
      '国内で1回転居し、実際の住所と住民票が一致',
      '複数回の転居・国外転出・登録と実態のずれ・その他不明',
    ),
    fiscal: integer(
      '住民税の課税年度',
      '年度',
      1901,
      2099,
      '通知書の年度です。収入のあった年とは異なります。',
    ),
    moved: date(
      '転居日',
      'この日から新住所で暮らし、住民登録も切り替わったものとして判定します。手続をした日とは区別してください。',
    ),
  },
  incompleteReview: placeException.hold,
  inputRefs: () => ['localTax.318.1', 'localTax.294.1', 'localTax.313.1'],
  run({ applicability, fiscal, moved }, step) {
    if (applicability === 'review') return placeException.stop(step)
    const cutoff = `${fiscal}-01-01`
    const current = moved <= cutoff
    const destination = current ? '転居先' : '転居前'
    step('課税の基準日', `${fiscal}年度の住所は${displayDate(cutoff)}現在で確認します。`, 'localTax.318.1')
    step(
      '住所の確認',
      `${displayDate(moved)}から新住所に移ったため、基準日に住んでいたのは${destination}の市区町村です。`,
      'localTax.294.1',
      'localTax.294.2',
      'localTax.41.1',
    )
    step(
      '所得を得た年',
      `${fiscal}年度の通常の所得割は、${fiscal - 1}年中の所得が基準です。`,
      'localTax.313.1',
    )
    return result(
      'calculated',
      `${fiscal}年度分は${destination}の市区町村です`,
      `${fiscal}年1月1日の住所で確認します。年度途中の転居で通常の住民税を月割りにはしません。`,
      { cutoff, incomeYear: fiscal - 1, current: +current },
    )
  },
})

const periodRule = 'localTax.20_4_2.6',
  combined = 'localTax.20_4_2.8'
const annual = (source: string) =>
  integer(
    '通知書の年税額',
    '円',
    100,
    1_000_000_000,
    source + ' 市区町村民税・都道府県民税・森林環境税の合計額を100円単位で入力します。年収ではありません。',
  )
const ordinary = gate(
  '4期等分、初回に千円未満の端数をまとめる場合が対象です。均等割額相当以下、条例の例外、変更通知、別の徴収方法との併用は各期の通知額を確認してください。',
  'localTax.320.1',
  periodRule,
  combined,
)
const payroll = gate(
  '当初から6月〜翌5月の12回で、百円未満の端数を初月にまとめる場合が対象です。均等割額相当以下、転職、途中変更、通知の遅れ、条例の例外などは通知額を確認してください。',
  'localTax.321_5.1',
  'localTax.321_6.3',
  periodRule,
  combined,
)
const annuity = gate(
  '前年度から継続して年金から徴収され、今年度も通常どおり仮徴収済みの例に限ります。開始初年度、転出、中止、変更や還付などは年金分の通知書を確認してください。',
  'localTax.321_7_2.1',
  'localTax.321_7_7.1',
  'localTax.321_7_8.2',
  'localTax.321_7_9.1',
)

function checkHundreds(amount: number, key: string) {
  if (amount % 100 !== 0)
    return invalid('通知書にある100円単位の額を確認してください。入力額を自動で丸めません。', key)
}
// A split of an already assessed amount. The final tax is never rounded
// down again. Transfer all of each instalment's remainder to the first.
function split(
  amount: number,
  periods: 3 | 4 | 12,
  unit: 100 | 1000,
  firstLabel: string,
  others: string,
  step: StepFn,
) {
  const later = Math.floor(amount / (periods * unit)) * unit
  const first = amount - later * (periods - 1)
  step(
    '2回目以降の1回分',
    `${yen(amount)}を${periods}回に分け、${yen(unit)}未満を各回から外すと、${yen(later)}です。`,
    periodRule,
    combined,
  )
  step(
    '初回に端数を合算',
    `${yen(amount)} − ${yen(later)} × ${periods - 1}回 ＝ ${yen(first)}。合計は${yen(amount)}です。`,
    periodRule,
    combined,
  )
  return result(
    'calculated',
    firstLabel + 'は' + yen(first),
    `${others}は各${yen(later)}です。対象額の合計は${yen(amount)}です。実際の納期限・金額は通知書を優先してください。`,
    { first, later, periods, total: amount },
  )
}

const resbill = rule({
  id: 'resbill',
  area,
  name: '住民税の普通徴収の各期額',
  question: '住民税の年税額を普通徴収で4回に分けると各期いくら？',
  scope:
    '通知書にある本人納付分を、年4回の通常の納期で等分し、千円未満の端数を第1期にまとめる例です。納期は条例で異なり、納税通知書で確認します。',
  primary: 'localTax.320.1',
  reading: [residentSources.bills],
  fields: {
    applicability: scope(
      '納期と端数の扱い',
      '均等割額相当を超え、普通徴収のみ4期。千円未満は第1期へ',
      '年1回・変更通知・併用・条例が異なる・不明',
    ),
    annual: annual('普通徴収のみの年税額です。第2期以降が0円になる4,000円未満は通知書で確認します。'),
  },
  inputRefs: () => ['localTax.320.1', periodRule, combined],
  incompleteReview: ordinary.hold,
  run({ applicability, annual }, step) {
    if (applicability === 'review') return ordinary.stop(step)
    const error = checkHundreds(annual, 'annual')
    if (error) return error
    if (annual < 4 * 1000) return ordinary.stop(step)
    step(
      '普通徴収の分割',
      '条例により4期に分ける前提です。法律の原則は6・8・10・翌1月中ですが、実際の月と期限は自治体ごとに確認します。',
      'localTax.320.1',
    )
    return split(annual, 4, 1000, '第1期', '第2〜4期', step)
  },
})
const respay = rule({
  id: 'respay',
  area,
  name: '給与天引きの住民税の月額',
  question: '住民税を給与から12回で特別徴収すると6月と7月以降はそれぞれいくら？',
  scope:
    '当初の税額通知にある給与の特別徴収分を6月から翌5月の12回で徴収する通常の場合です。年収からの概算や年の途中の変更は含みません。',
  primary: 'localTax.321_5.1',
  reading: [residentSources.bills],
  fields: {
    applicability: scope(
      '特別徴収の通知と期間',
      '均等割額相当を超え、給与から6月開始の12回。百円未満は6月へ',
      '一度に全額・通知が遅れた・途中の変更・不明',
    ),
    annual: annual('給与から天引きする分の年税額です。7月以降が0円になる1,200円未満は通知書で確認します。'),
  },
  inputRefs: () => ['localTax.321_5.1', periodRule, combined],
  incompleteReview: payroll.hold,
  run({ applicability, annual }, step) {
    if (applicability === 'review') return payroll.stop(step)
    const error = checkHundreds(annual, 'annual')
    if (error) return error
    if (annual < 12 * 100) return payroll.stop(step)
    step(
      '給与からの特別徴収',
      '期限内の通知で、6月から翌年5月の12回に分ける場合です。均等割額相当以下のときは初回に全額を徴収するため、この前提に含めません。',
      'localTax.321_4.2',
      'localTax.321_5.1',
    )
    return split(annual, 12, 100, '6月', '7月〜翌年5月', step)
  },
})
const respension = rule({
  id: 'respension',
  area,
  name: '年金から引く住民税の本徴収額',
  question: '公的年金の住民税、仮徴収を引くと10月・12月・翌2月はいくら？',
  scope:
    '年金天引きが継続し、4・6・8月に仮徴収済みで、残りを10・12・翌2月の3回に分ける例です。年金分の住民税等だけを使います。年金の受給額や仮徴収額を推定しません。',
  primary: 'localTax.321_7_8.2',
  reading: [residentSources.bills],
  fields: {
    applicability: scope(
      '公的年金からの徴収状況',
      '前年度から継続し本徴収は3回、百円未満を10月に合算',
      '新たに開始・中止・転出・税額変更や不明点あり',
    ),
    annual: annual('年金分として徴収する年税額です。'),
    provisional: integer(
      '仮徴収済みの合計',
      '円',
      0,
      1_000_000_000,
      '今年度4月・6月・8月に年金から仮徴収された住民税等の合計です。1回あたりの額とは異なります。',
    ),
  },
  inputRefs: () => ['localTax.321_7_8.2', 'localTax.321_7_5.2', periodRule, combined],
  incompleteReview: annuity.hold,
  run({ applicability, annual, provisional }, step) {
    if (applicability === 'review') return annuity.stop(step)
    const error = checkHundreds(annual, 'annual') ?? checkHundreds(provisional, 'provisional')
    if (error) return error
    if (provisional > annual) {
      step(
        '仮徴収額と年税額',
        '仮徴収額が年税額を上回ります。負の月割額は計算しません。',
        'localTax.321_7_8.2',
      )
      return review('年税額、精算や還付について、最新の通知書と市区町村の窓口で確認してください。')
    }
    const remainder = annual - provisional
    step(
      '年税額から仮徴収額を控除',
      `${yen(annual)} − ${yen(provisional)} ＝ ${yen(remainder)}。10月からの対象額です。`,
      'localTax.321_7_8.1',
      'localTax.321_7_8.2',
      'localTax.321_7_2.1',
    )
    step(
      '本徴収の回数',
      '10月・12月・翌2月の年金支払時の3回です。',
      'localTax.321_7_5.2',
      'localTax.321_7_6.1',
    )
    return split(remainder, 3, 100, '10月', '12月と翌年2月', step)
  },
})

const exitException = gate(
  '転職先での特別徴収の継続、死亡、支払の中止・一部未払や差押え、徴収済みの月のずれなどは旧勤務先と市区町村に確認してください。退職金自体の課税は別に確認します。',
  'localTax.321_5.2',
  'localTax.321_5.3',
  'localTax.321_7.1',
)
const resexit = rule({
  id: 'resexit',
  area,
  name: '退職時の住民税の一括徴収',
  question: '退職すると給与から残りの住民税を一括徴収される？',
  scope:
    '給与から住民税を特別徴収中で、退職して旧勤務先から通常の給与を受けなくなった場合です。翌月以降の残額について、旧勤務先の一括徴収義務を確認します。税額そのものや退職所得の計算は行いません。',
  primary: 'localTax.321_5.2',
  reading: [residentSources.exit, residentSources.exitAmount],
  fields: {
    applicability: scope(
      '旧勤務先での徴収と支払い',
      '給与から徴収中で転職先に引き継がず、予定した金額を全額支払い',
      '継続・死亡・一部未払・差押え・不明点などあり',
    ),
    timing: choice(
      '退職した月と一括徴収の申出',
      {
        requested: '6〜12月・本人が所定の申出をした',
        absent: '6〜12月・本人の申出なし',
        winter: '1〜4月・申出の有無を問わない',
        last: '5月・今の年度の最終月',
        review: '給与の支払を受けなくなった月や必要な申出が不明',
      },
      '退職で給与の支払を受けなくなる月です。支払日がずれる場合は、勤務先に異動の扱いを確認してください。',
    ),
    balance: integer(
      '翌月以降の未徴収税額',
      '円',
      100,
      1_000_000_000,
      '今の年度分のうち、退職の翌月から5月までの残りの月割額を合計します。',
    ),
    payable: integer(
      '5月31日までに支払われる給与・退職手当等',
      '円',
      0,
      100_000_000_000,
      '今の徴収期間の終わりの5月31日までに、旧勤務先から支払われる対象額です。税引き後の手取りや年収ではありません。',
    ),
  },
  inputRefs: () => ['localTax.321_5.2', 'localTax.321_5.3', 'localTax.321_7.1'],
  excludeCoverage({ applicability, timing }) {
    if (applicability !== 'standard') return
    if (timing === 'absent')
      return {
        headline: '本人の申出がないため、一括徴収の義務はありません',
        detail:
          '6〜12月の退職で所定の申出がありません。残額が免除されるわけではありません。普通徴収の納付書などを確認してください。',
        refs: ['localTax.321_5.2', 'localTax.321_7.1'],
      }
    if (timing === 'last')
      return {
        headline: '5月はこの徴収期間の最終月です',
        detail:
          '6月から翌5月の通常の徴収では、同じ年度の翌月以降の残額はありません。最後の5月分と、6月に始まる次年度分を区別します。',
        refs: ['localTax.321_5.1', 'localTax.321_5.2'],
      }
  },
  incompleteReview({ applicability, timing }) {
    if (applicability === 'review') return exitException.hold({ applicability })
    if (timing === 'review')
      return {
        reason: '退職の月や一括徴収の申出が不明です。',
        detail: '給与の支払を受けなくなった月を確認します。6〜12月は本人の申出の有無も確認してください。',
        refs: ['localTax.321_5.2'],
      }
    return undefined
  },
  run({ applicability, timing, balance, payable }, step) {
    if (applicability === 'review') return exitException.stop(step)
    if (timing === 'review')
      return review('給与の支払を受けなくなった月を確認します。6〜12月は本人の申出の有無も確認してください。')
    const error = checkHundreds(balance, 'balance')
    if (error) return error
    const required = payable > balance
    step(
      '退職した月',
      timing === 'winter' ? '1〜4月は本人の申出を必要としません。' : '6〜12月で本人の申出があります。',
      'localTax.321_5.2',
    )
    step(
      '5月末までの支払額と残額',
      `支払額${yen(payable)}は残額${yen(balance)}を${required ? '超えます' : '超えません'}。同額では「超える」に当たりません。`,
      'localTax.321_5.2',
    )
    step(
      '残額の扱い',
      required
        ? '旧勤務先が対象額を支払う際に、残額を一括して徴収します。'
        : '特別徴収されない額は、普通徴収への切替えを確認します。',
      'localTax.321_5.2',
      'localTax.321_7.1',
    )
    return result(
      'calculated',
      required ? `${yen(balance)}の一括徴収が必要です` : '旧勤務先に一括徴収の義務はありません',
      required
        ? '異動の届出と徴収の予定を勤務先に確認してください。'
        : '残額が免除されるわけではありません。勤務先と市区町村に納付方法を確認してください。',
      { required: +required, lump: required ? balance : 0 },
    )
  },
})
export const residentRules = [resplace, resbill, respay, respension, resexit]
