import {
  choice,
  integer,
  scope,
  date,
  rule,
  conditionalRule,
  review,
  invalid,
  result,
  type StepFn,
} from '../engine.ts'
import { yen } from './tax.ts'
import { displayDate } from './dates.ts'
import { gate } from './applicability.ts'
export const pensionTaxSources = {
  mito: {
    title: '水戸市　公的年金の特別徴収・3通りの徴収方法と初年度の計算例',
    url: 'https://www.city.mito.lg.jp/page/2885.html',
  },
  kumagaya: {
    title: '熊谷市　年金からの特別徴収の初年度・継続年度の計算例',
    url: 'https://www.city.kumagaya.lg.jp/kurashi/zeikin/1001912/1007570/1001940.html',
  },
  nishi: {
    title: '西東京市　年金特別徴収の対象と転出時の扱い',
    url: 'https://www.city.nishitokyo.lg.jp/kurasi/zeikin/kozinsiminzei/nenkintokucyo.html',
  },
  iwaki: {
    title: 'いわき市「65歳以上の方の個人住民税の年金特別徴収」',
    url: 'https://www.city.iwaki.lg.jp/www/contents/1001000003522/index.html',
  },
  futtsu: {
    title: '富津市　年金特別徴収の継続と税額変更に関する例',
    url: 'https://www.city.futtsu.lg.jp/0000000170.html',
  },
} as const
const g = pensionTaxSources
const area = '税金'
const pension = 'localTax.321_7_2.1',
  direct = 'localTax.321_7_2.3',
  first = 'localTax.321_7_5.2',
  combined = 'localTax.20_4_2.8',
  round = 'localTax.20_4_2.6',
  notice = 'localTax.321_7_5.1',
  name = 'localTaxRules.9_25.1',
  excluded = 'localTaxOrder.48_9_13.3',
  moving = 'localTax.321_7_9.1',
  provisional = 'localTax.321_7_8.1',
  main = 'localTax.321_7_8.2',
  adjust = 'localTaxOrder.48_9_15.1',
  late = 'localTaxOrder.48_9_15.4'
const amount = (label: string, help: string, min = 0) => integer(label, '円', min, 1_000_000_000, help)
const absent = 'この方法での徴収がないと確認した場合は0円です。分からない場合は入力を保留してください。'
const confirmed = gate(
  '名義・年度・自治体をそろえ、変更の通知があれば最新の年額に置き換えます。年額と月額、同じ期の変更前と変更後の金額は足しません。',
  notice,
  name,
  'localTax.321_4.1',
  'localTax.319.1',
)
const resmatch = rule({
  id: 'resmatch',
  area,
  name: '住民税の年税額と内訳の照合',
  question: '住民税の年税額と給与天引き・年金天引き・普通徴収の合計は一致する？',
  scope:
    '同じ人、年度、市区町村の最新の年額を一度ずつ足します。通知の計算上の一致を検査します。所得税や保険料、延滞金、実際に納付した額は含めません。',
  primary: notice,
  reading: [g.mito, g.iwaki],
  fields: {
    applicability: scope(
      '比較する通知と年額',
      '同じ人・年度・自治体の最新の年額で3区分を確認済み',
      '月額しか分からない・変更通知や範囲が不明',
    ),
    billed: amount('通知の年税額', '住民税と併せて徴収される森林環境税を含め、3区分と同じ範囲の年額。'),
    payrollTax: amount('給与天引きの年額', '給与所得等に係る特別徴収の合計。給与収入は使いません。' + absent),
    pensionTax: amount(
      '年金天引きの年額',
      '公的年金からの仮徴収分と本徴収分の合計。年金の受給額は使いません。' + absent,
    ),
    directTax: amount(
      '普通徴収の年額',
      '納付書や口座振替の年額です。納付した記録は重ねて足しません。' + absent,
    ),
  },
  incompleteReview: confirmed.hold,
  inputRefs: () => [notice, name, 'localTax.321_4.1', 'localTax.319.1'],
  run({ applicability, billed, payrollTax, pensionTax, directTax }, step) {
    if (applicability === 'review') return confirmed.stop(step)
    step(
      '内訳の確認',
      '勤務先の給与天引き、年金からの特別徴収、納付書や口座振替による普通徴収の各年額を使います。',
      'localTax.321_3.1',
      'localTax.321_4.1',
      notice,
      name,
      'localTax.319.1',
    )
    const sum = payrollTax + pensionTax + directTax,
      gap = sum - billed
    step(
      '通知同士の照合',
      `${yen(payrollTax)} ＋ ${yen(pensionTax)} ＋ ${yen(directTax)} ＝ ${yen(sum)}。年税額 ${yen(billed)} と比べます。`,
      notice,
      combined,
    )
    return result(
      gap === 0 ? 'met' : 'unmet',
      gap === 0
        ? '3区分の合計と年税額が一致します'
        : `内訳が年税額より${yen(Math.abs(gap))}${gap > 0 ? '多い' : '少ない'}です`,
      'これは通知上の金額の照合です。実際の二重払い・納付不足や還付額は判定していません。領収書や明細で支払った月と期を確認し、食い違いがあれば通知元に確認してください。',
      { sum, gap },
    )
  },
})
const startGate = gate(
  '初年度または再開年度で、前半2期・後半3回のときだけ計算します。均等割相当以下、普通徴収に他の所得が含まれる場合、減免や税額変更は通知書を確認してください。',
  pension,
  direct,
  'localTax.320.1',
)
const earlyGate = gate(
  '前年度の最後に本徴収があり、通常の3回で仮徴収が続く場合が対象です。前年度の2月分、受け取る年金額や今年の年税額は使いません。',
  provisional,
  'localTax.321_7_8.3',
)
function hundreds(value: number, key: string) {
  if (value % 100 !== 0)
    return invalid('100円単位の通知額を使います。金額を丸めず、通知書の年額を確認してください。', key)
}
function halfTax(annual: number, ref: string, step: StepFn) {
  const half = Math.max(100, Math.floor(annual / 200) * 100)
  step(
    '半額と100円未満の扱い',
    `${yen(annual)} の2分の1は ${yen(annual / 2)}。100円未満を切り捨て、半額自体が100円未満のときは100円として ${yen(half)}。`,
    ref,
  )
  return half
}
function splitTax(tax: number, parts: number, unit: number, caption: string, step: StepFn) {
  const later = Math.floor(tax / (parts * unit)) * unit
  const firstAmount = tax - later * (parts - 1)
  step(
    caption,
    `${yen(tax)} を${parts}回に分け、${yen(unit)}未満の端数は初回へ。初回 ${yen(firstAmount)}、残りは各 ${yen(later)} です。`,
    round,
    combined,
  )
  return [firstAmount, later] as const
}
const resstart = rule({
  id: 'resstart',
  area,
  name: '住民税の年金天引き初年度の5回分',
  question: '年金からの住民税の天引き初年度は、6月から翌2月まで各回いくら？',
  primary: pension,
  reading: [g.mito, g.kumagaya],
  scope:
    '公的年金に係る住民税等だけを、初年度と同じ方式で納める場合。普通徴収2期と年金天引き3回の標準例です。実際の納期は自治体の通知で確認します。',
  fields: {
    applicability: scope(
      '年金天引きの開始・再開と納期',
      '通常の開始・再開で前半2期、後半3回。変更なし',
      '継続・前半が1期のみ・他の所得と合算・変更や不明点あり',
    ),
    startAnnual: amount(
      '初年度の年金分の年税額',
      '公的年金等に係る年税額です。受取年金額、給与分、仮徴収額は含めません。',
      100,
    ),
  },
  inputRefs: () => [pension, direct, 'localTax.320.1', first],
  incompleteReview: startGate.hold,
  run({ applicability, startAnnual }, step) {
    if (applicability === 'review') return startGate.stop(step)
    const invalidAmount = hundreds(startAnnual, 'startAnnual')
    if (invalidAmount) return invalidAmount
    const autumn = halfTax(startAnnual, pension, step),
      spring = startAnnual - autumn
    step(
      '普通徴収と天引き',
      `10月以降の天引きは ${yen(autumn)}。4〜9月に普通徴収で納める額は ${yen(startAnnual)} − ${yen(autumn)} ＝ ${yen(spring)}。`,
      pension,
      direct,
      'localTax.320.1',
      first,
    )
    if (spring < 2000 || autumn < 300) return startGate.stop(step)
    const [june, august] = splitTax(spring, 2, 1000, '普通徴収の6月・8月', step)
    const [october, december] = splitTax(autumn, 3, 100, '年金の10月・12月・翌2月', step)
    return result(
      'calculated',
      `自分で納める分は${yen(spring)}、年金からは${yen(autumn)}です`,
      `6月 ${yen(june)}、8月 ${yen(august)}、10月 ${yen(october)}、12月・翌年2月は各 ${yen(december)}。別に給与から引かれる分は含みません。`,
      { june, august, october, december, february: december, spring, autumn },
    )
  },
})
const resprior = rule({
  id: 'resprior',
  area,
  name: '年金から引く住民税の仮徴収額',
  question: '前年から続く住民税の年金天引きで4月・6月・8月はいくら？',
  scope:
    '前年度の最後の年金支払時に本徴収があり、今年4〜8月も3回天引きが続く例です。税額変更や中止は含みません。',
  primary: provisional,
  reading: [g.kumagaya, g.nishi],
  fields: {
    applicability: scope(
      '前年度最後の徴収状況',
      '本徴収があり、通常の3回で仮徴収を継続',
      '新規・中止・変更・その他や不明',
    ),
    priorAnnual: amount(
      '前年度の年金分の年税額',
      '前年度の公的年金等の所得に対応する年税額です。前年度の最後の1回分とは異なります。',
      100,
    ),
  },
  inputRefs: () => [provisional, 'localTax.321_7_8.3', first],
  incompleteReview: earlyGate.hold,
  run({ applicability, priorAnnual }, step) {
    if (applicability === 'review') return earlyGate.stop(step)
    const error = hundreds(priorAnnual, 'priorAnnual')
    if (error) return error
    const estimate = halfTax(priorAnnual, provisional, step)
    if (estimate < 300) return earlyGate.stop(step)
    step('仮徴収の回数', '4月・6月・8月に年金の支払がある場合の3回です。', 'localTax.321_7_8.3', first)
    const [april, june] = splitTax(estimate, 3, 100, '4月に端数を加算', step)
    step(
      '本徴収との区別',
      '10月以降の分は今年度の年金分の年税額と、実際に仮徴収された合計で確認します。',
      main,
    )
    return result(
      'calculated',
      `4〜8月の仮徴収は合計${yen(estimate)}です`,
      `4月 ${yen(april)}、6月・8月は各 ${yen(june)}です。実際に引かれた額は通知や明細と照合してください。`,
      { provisional: estimate, april, june, august: june },
    )
  },
})

const resqual = conditionalRule({
  id: 'resqual',
  area,
  name: '住民税を年金から引く主な条件',
  question: '住民税が年金天引きになる年齢や年金額の条件を確かめたい',
  scope:
    '当年度4月1日時点の年齢、住所、年金の種類・年額、介護保険料の特別徴収対象かを確認します。主な条件に限り、市町村の徴収決定や実際の支給は通知で確認します。',
  primary: pension,
  reading: [g.mito, g.nishi],
  fields: {
    ageApril: integer('4月1日時点の満年齢', '歳', 0, 130, '今年の誕生日を迎えた後の年齢ではありません。'),
    receiving: choice(
      '前年と4月1日の年金',
      {
        yes: '前年に公的年金を受け、4月1日も対象の老齢年金などを受給',
        none: '前年の受給なし・4月1日の対象給付なし',
        other: '種類・受給時期が不明、複数の年金がある',
      },
      '障害年金・遺族年金だけではこの老齢年金等に該当しません。',
    ),
    benefitYear: amount(
      '対象の老齢年金等の年額',
      '対象となる老齢年金等1つの年額。月額や、税額・保険料の金額を入力しないでください。',
    ),
    careTarget: choice(
      'その自治体の介護保険料',
      { yes: '特別徴収の対象と確認済み', no: '特別徴収の対象外と確認済み', other: '納付方法や対象が不明' },
      '4月に天引きがないだけでは対象外と決められません。',
    ),
    conditions: choice(
      '住所・課税と特例の確認',
      {
        yes: '4月1日も同じ市町村に在住。課税あり・通常どおり支給',
        away: '4月1日は当該市町村に住所なし',
        no: '年金分の課税なし',
        other: '年金の支給停止・徴収困難・特例や不明点あり',
      },
      '年金分の市町村民税等を特別徴収する自治体の通常の扱いに限ります。',
    ),
  },
  inputRefs: () => [pension, excluded, 'nursingInsurance.135.5', moving],
  inactive: ({ ageApril, receiving, benefitYear, careTarget }) =>
    ageApril !== undefined && ageApril < 65
      ? ['receiving', 'benefitYear', 'careTarget', 'conditions']
      : receiving && receiving !== 'yes'
        ? ['benefitYear', 'careTarget', 'conditions']
        : benefitYear !== undefined && benefitYear < 180000
          ? ['careTarget', 'conditions']
          : careTarget && careTarget !== 'yes'
            ? ['conditions']
            : [],
  run({ ageApril, receiving, benefitYear, careTarget, conditions }, step) {
    const no = (msg: string) =>
      result(
        'unmet',
        '通常の年金天引きの条件がそろいません',
        msg + '住民税の免除を意味しません。納め方は通知元に確認してください。',
        { qualifies: 0 },
      )
    step('年度の初日', `4月1日時点で${ageApril}歳。年齢の基準は65歳以上です。`, pension)
    if (ageApril !== undefined && ageApril < 65)
      return no('年度の途中で65歳になっても、当年度の年齢要件を満たしません。')
    step(
      '支給の種類と時期',
      '前年の公的年金等の受給と、4月1日時点の対象の老齢等年金給付の受給を確認します。',
      pension,
      'localTaxOrder.48_9_13.1',
      'localTaxOrder.48_9_13.2',
      'localTaxOrder.48_9_14.1',
    )
    if (receiving === 'none') return no('前年と4月1日の支給の条件がそろいません。')
    if (receiving !== 'yes' || benefitYear === undefined)
      return review('対象の年金の種類と支給時期を確認してください。複数の年金額は単純合算できません。')
    step(
      '対象の老齢年金等の年額',
      `対象年金の年額は${yen(benefitYear)}。18万円未満を除きます。18万円ちょうどは年額の条件を満たします。`,
      excluded,
    )
    if (benefitYear < 180000) return no('対象年金の年額が18万円に届きません。')
    step(
      '介護保険料の徴収区分',
      '当該市町村の介護保険の特別徴収対象被保険者であることが必要です。',
      excluded,
      'nursingInsurance.135.5',
    )
    if (careTarget === 'no') return no('この市町村での介護保険料の特別徴収対象に該当しません。')
    if (careTarget !== 'yes')
      return review('介護保険料の特別徴収の対象かどうか、保険料の通知や自治体で確認してください。')
    step(
      '市町村と支給の状況',
      '4月1日の住所と年金分の課税、支給見込みや徴収困難の事情を確認します。',
      moving,
      excluded,
      pension,
    )
    if (conditions === 'away')
      return no(
        '4月1日に住所がない市町村では本徴収を行いません。既に仮徴収があれば精算方法を確認してください。',
      )
    if (conditions === 'no') return no('年金の所得に対する税額がありません。')
    if (conditions !== 'yes')
      return review(
        '支給停止の有無、例外や天引き可能額について、年金分の税額を通知する市町村に確認してください。',
      )
    return result(
      'met',
      '年金天引きの主な条件を満たします',
      '初年度と継続年度では天引きの月や額が異なります。決定は市町村からの通知書で確認してください。',
      { qualifies: 1 },
    )
  },
})
const relocation = gate(
  '前年度最後の2月分に続いて4〜8月の仮徴収も予定される通常の例です。複数回の転居、年金の支給停止・死亡や税額変更があれば、通知元に確認してください。',
  moving,
  'localTax.321_7_7.1',
  provisional,
)
const resmove = rule({
  id: 'resmove',
  area,
  name: '転出後の住民税の年金天引き',
  question: '別の市に引っ越したら年金からの住民税の天引きはいつ止まる？',
  scope:
    '1月1日に課税した市区町村から1度だけ転出し、その後戻らないときの扱い。既に通知された仮徴収があり、転出以外の変更がない例です。転出届の提出日と住所を移した日は区別します。',
  primary: moving,
  reading: [g.iwaki, g.nishi],
  fields: {
    applicability: scope(
      '旧住所地の仮徴収と転出状況',
      '1月1日は旧住所。仮徴収の通知あり。年内に1度だけ転出',
      '年金徴収の開始・中止、住所が不明、年内に再度転居など',
    ),
    residenceApril: choice(
      'その年の4月1日の住所',
      { old: '旧住所の市区町村', new: '転出先の市区町村', unknown: '境目の日で不明・未確認' },
      '4月1日に実際にどちらに住所を有していたかで分けます。同日の転出で不明なら確認してください。',
    ),
  },
  inputRefs: () => [moving, 'localTax.321_7_9.2', 'localTax.321_7_9.3'],
  incompleteReview: relocation.hold,
  run({ applicability, residenceApril }, step) {
    if (applicability === 'review') return relocation.stop(step)
    step(
      '旧住所の課税と仮徴収',
      '年内の転出だけでは1月1日に基づく課税は消えません。旧住所地で通知済みの4・6・8月の仮徴収が続く前提です。',
      'localTax.318.1',
      provisional,
      'localTax.321_7_9.2',
    )
    if (residenceApril === 'unknown') {
      step('基準日の確認', '4月1日に旧住所の市区町村に住所があるかどうかを確認します。', moving)
      return review(
        '転出届の提出日からは判定しません。4月1日にどちらに住所があったか旧住所地の担当に確認してください。',
      )
    }
    const continues = residenceApril === 'old'
    step(
      '10月から翌年2月の本徴収',
      continues
        ? '4月1日は旧住所地のため、転出のみでは当年度の本徴収を止めません。'
        : '4月1日には既に転出しています。仮徴収額控除後の残額は10月以降の普通徴収です。',
      moving,
      'localTax.321_7_9.2',
      main,
    )
    step(
      '翌年度の仮徴収',
      '翌年1月1日には旧住所の自治体に住んでいないため、旧住所地の翌年度の仮徴収は行いません。',
      'localTax.321_7_9.3',
    )
    return result(
      'calculated',
      continues ? '旧住所地の年金天引きは翌年2月分まで続きます' : '旧住所地の10月以降の残額は普通徴収です',
      '翌年度の旧住所地の仮徴収はありません。新住所地での課税や支払い方は新住所の自治体の通知書で確認します。',
      { autumnRoute: continues ? '年金天引き' : '普通徴収', last: continues ? '翌年2月' : '8月' },
    )
  },
})
const changeGate = gate(
  '自治体から年金保険者への当初通知の後に、公的年金の本徴収の対象額が1回だけ変わる場合を扱います。通知の到着日、仮徴収の改定、支給停止、複数回の変更は市町村に確認してください。',
  adjust,
  late,
  'localTaxOrder.48_9_16.1',
)
const resadjust = rule({
  id: 'resadjust',
  area,
  name: '年金の住民税額変更後の本徴収',
  question: '住民税の年金天引きの本徴収額が変わった。12月と翌年2月はいくら？',
  scope:
    '2026年度の10月・12月・翌2月に予定された本徴収の変更を1回だけ扱います。市区町村が年金保険者に当初通知済みで、変更時期を確認できた例です。年税額全体や仮徴収の変更と区別します。',
  primary: adjust,
  reading: [g.futtsu, g.iwaki],
  fields: {
    applicability: scope(
      '本徴収の変更と時期',
      '当初通知後の変更1回。支払月は10・12・翌2月。自治体に適用日を確認済み',
      '当初通知前・受取日だけ分かる・別の年度や複数の変更など',
    ),
    revisedOn: date(
      '本徴収税額の変更日',
      '市区町村で扱う2026年度の変更日。自宅に通知が届いた日や年金が振り込まれる日からは推測しません。',
    ),
    oldOct: amount('変更前の10月分', '年金分の当初の支払回数割額。'),
    oldDec: amount('変更前の12月分', '当初通知の12月分。'),
    oldFeb: amount('変更前の翌年2月分', '当初通知の翌年2月分。'),
    newAutumn: amount(
      '変更後の本徴収の総額',
      '変更後の10・12・翌2月分の合計額です。仮徴収を含む年税額、増減額、変更後の1回分は使いません。',
    ),
  },
  incompleteReview: changeGate.hold,
  inputRefs: () => [adjust, late, 'localTaxOrder.48_9_15.7'],
  run({ applicability, revisedOn, oldOct, oldDec, oldFeb, newAutumn }, step) {
    if (applicability === 'review') return changeGate.stop(step)
    if (revisedOn < '2026-04-01' || revisedOn > '2027-03-31')
      return invalid('変更日は2026年度内で、当初通知の後の日付を確認してください。', 'revisedOn')
    const error =
      hundreds(oldOct, 'oldOct') ??
      hundreds(oldDec, 'oldDec') ??
      hundreds(oldFeb, 'oldFeb') ??
      hundreds(newAutumn, 'newAutumn')
    if (error) return error
    const previous = oldOct + oldDec + oldFeb
    if (previous === newAutumn)
      return invalid('変更前と変更後の総額が同じです。年税額と本徴収の総額を区別してください。', 'newAutumn')
    if (!previous)
      return invalid(
        '当初の本徴収額がすべて0円です。当初の徴収と変更の扱いを確認してください。',
        'oldOct',
        'oldDec',
        'oldFeb',
      )
    const count = revisedOn <= '2026-10-10' ? 2 : revisedOn <= '2026-12-10' ? 1 : 0
    const kept = count === 2 ? oldOct : count === 1 ? oldOct + oldDec : previous
    const delta = newAutumn - kept,
      rest = Math.max(0, delta)
    step(
      'どの月から変わるか',
      displayDate(revisedOn) +
        'の変更です。' +
        (count === 2
          ? '10月10日までなので12月と翌年2月を調整します。'
          : count === 1
            ? '10月11日から12月10日までなので翌年2月分だけを調整します。'
            : '12月11日以降は本徴収の各回額を変更しません。'),
      count ? adjust : late,
      'localTaxOrder.48_9_15.7',
    )
    step(
      '変更しない月の合計',
      `変更後の本徴収総額 ${yen(newAutumn)} − 調整しない分 ${yen(kept)} ＝ ${yen(delta)}。負の額を天引きすることはありません。`,
      count ? adjust : late,
    )
    const [december, february] =
      count === 2
        ? splitTax(rest, 2, 100, '12月と翌年2月に配分', step)
        : [oldDec, count === 1 ? rest : oldFeb]
    const ordinary = count === 0 ? rest : 0,
      excess = Math.max(0, -delta)
    const note = ordinary
      ? `増えた${yen(ordinary)}は普通徴収の扱いです。納期限は自治体の通知を確認してください。`
      : excess
        ? `変更後の額を${yen(excess)}上回る計算です。実際の納入と還付・充当は自治体に確認してください。`
        : '翌年度の仮徴収は別に通知を確認してください。'
    step(
      '差額と通知',
      note,
      'localTaxOrder.48_9_15.5',
      'localTaxOrder.48_9_15.6',
      'localTaxOrder.48_9_15.7',
      'localTax.321_7_10.1',
      'localTax.321_7_10.2',
    )
    return result(
      'calculated',
      `12月は${yen(december)}、翌年2月は${yen(february)}です`,
      '10月の予定額は変わりません。' + note,
      { october: oldOct, december, february, ordinary, excess, adjusted: count },
    )
  },
})
export const collectionRules = [resmatch, resstart, resprior, resqual, resmove, resadjust]
