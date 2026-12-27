import { choice, conditionalRule, integer, invalid, result, review } from '../engine.ts'
import { yen } from './tax.ts'

export const billingSources = {
  taitoDecision: {
    title: '台東区　国民健康保険料の賦課決定・変更の期間制限',
    url: 'https://www.city.taito.lg.jp/kurashi/zeikin/kokuminkenkohoken/hokenryou/hukakikanseigen.html',
  },
  naraCharge: {
    title: '奈良市　職場の健康保険に加入したときの届出と保険料の精算',
    url: 'https://www.city.nara.lg.jp/site/kokuminkenkouhoken/174325.html',
  },
  taitoCharge: {
    title: '台東区　国民健康保険料の納期と変更の質問集',
    url: 'https://www.city.taito.lg.jp/kurashi/zeikin/kokuminkenkohoken/hokenryou/20160615.html',
  },
  kotoCharge: {
    title: '江東区　国民健康保険料が変更になるとき・資格の異動と計算例',
    url: 'https://www.city.koto.lg.jp/250102/fukushi/kokumin/hokenryo/81679.html',
  },
  setaCharge: {
    title: '世田谷区　保険料の注意・加入月数と納付回数',
    url: 'https://www.city.setagaya.lg.jp/02060/299.html',
  },
  kotoRefund: {
    title: '江東区　国民健康保険料の還付金',
    url: 'https://www.city.koto.lg.jp/250100/kokuhokanpukin.html',
  },
  taitoBasis: {
    title: '台東区　国民健康保険料の賦課・年度ごとの保険料率',
    url: 'https://www.city.taito.lg.jp/kurashi/zeikin/kokuminkenkohoken/hokenryou/20130605100724591.html',
  },
} as const
const { naraCharge, kotoCharge, taitoCharge, setaCharge, kotoRefund, taitoBasis } = billingSources
const area = '医療・介護'
const holder = 'nationalHealth.76.1',
  year = 'nationalHealth.76_2.1',
  local = 'nationalHealth.81.1'
const monthReadings = [kotoCharge, setaCharge, naraCharge, taitoCharge]
export const premiumMonths = {
  apr: '4月',
  may: '5月',
  jun: '6月',
  jul: '7月',
  aug: '8月',
  sep: '9月',
  oct: '10月',
  nov: '11月',
  dec: '12月',
  jan: '1月',
  feb: '2月',
  mar: '3月',
} as const
export const fiscalMonths = Object.keys(premiumMonths) as (keyof typeof premiumMonths)[]
const inYear = (index: number) => (index >= 9 ? '翌' : '') + premiumMonths[fiscalMonths[index]]
const outside =
  '別の市区町村、国保税、転居や加入の中断、届出の遅れで再計算できる期間が不明な場合は、通知を出した市区町村に個別の期間を確認してください。'
const months = conditionalRule({
  id: 'nhimonths',
  area,
  primary: local,
  name: '国保の保険料がかかる月数',
  question: 'この年度の国保料は何月分から何月分までかかる？',
  scope:
    '江東区・世田谷区・台東区・奈良市の国民健康保険料。4月から翌3月のうち、同じ自治体で1人が続けて加入した期間を扱います。保険料の額や納付回数は別に確認します。',
  reading: [...monthReadings, billingSources.taitoDecision],
  fields: {
    chargeTown: choice(
      '国保料を計算する自治体',
      {
        koto: '江東区',
        seta: '世田谷区',
        taito: '台東区',
        nara: '奈良市',
        other: '他の自治体・国保税・不明',
      },
      '通知書の発行元を確認します。転居、複数回の加入、再計算できる期間が不明な場合は最後の項目へ。',
    ),
    chargeReason: choice(
      '同じ年度の切替え',
      {
        employed: '職場の健康保険に加入',
        senior: '75歳の誕生日に後期高齢者医療へ',
        full: '3月末まで国保に加入',
        other: 'その他・日付が不明',
      },
      '本人または家族の扶養で職場の健康保険に入った場合を含みます。次の4月から切り替わる場合は「3月末まで」を選びます。',
    ),
    chargeStart: choice(
      'この年度に国保の資格が始まった月',
      premiumMonths,
      '前年度から継続なら4月です。届出月ではなく資格の開始月を選びます。1〜3月は翌年です。',
    ),
    chargeStop: choice(
      '新しい健康保険が始まった月',
      premiumMonths,
      '勤務先の健康保険の資格取得日、または75歳の誕生日がある月です。1〜3月は翌年です。',
    ),
  },
  inactive({ chargeTown: t, chargeReason: r }) {
    if (t === 'other') return ['chargeStart', 'chargeReason', 'chargeStop']
    if (r === 'other' || (r === 'senior' && (t === 'seta' || t === 'taito')))
      return ['chargeStart', 'chargeStop']
    return r === 'full' ? ['chargeStop'] : []
  },
  inputRefs: () => [local, year, holder],
  run({ chargeTown: t, chargeStart: a, chargeReason: r, chargeStop: b }, step) {
    step(
      '自治体と年度',
      '市町村国保の保険料は条例などによります。対象年度の4月から翌3月までに区切ります。',
      local,
      year,
      holder,
    )
    if (t === 'other' || r === 'other') return review(outside)
    if (r === 'senior') {
      step(
        '後期高齢者医療への移行',
        '通常は75歳の誕生日に切り替わります。移行月の保険料は自治体の案内で照合します。',
        'seniorHealth.50.1',
        'seniorHealth.52.1',
      )
      if (t !== 'koto' && t !== 'nara')
        return review(
          '75歳の移行月について、この計算で確認したのは江東区と奈良市の案内です。国保と後期高齢者医療の通知を両方ご用意ください。',
        )
    }
    const first = fiscalMonths.indexOf(a!),
      stop = r === 'full' ? 12 : fiscalMonths.indexOf(b!)
    if (stop < first)
      return invalid(
        '年度は4月から翌3月です。切替えが翌年度なら「3月末まで」を選び、次の年度は別に計算します。',
        'chargeStart',
        'chargeStop',
      )
    const count = stop - first
    const town = { koto: '江東区', seta: '世田谷区', taito: '台東区', nara: '奈良市' }[t!]
    step(
      '保険料に含める月',
      town +
        'の案内に沿って' +
        inYear(first) +
        'から数え、' +
        (stop === 12 ? '3月分までを含めます。' : inYear(stop) + 'の切替月は含めません。') +
        '届出月では決まりません。',
      local,
      ...(r === 'employed' ? ['nationalHealth.6.1', 'nationalHealth.8.1'] : []),
    )
    const span = count
      ? inYear(first) + (count === 1 ? '' : '〜' + inYear(stop - 1)) + 'の' + count + 'か月分です'
      : 'この年度の対象は0か月です'
    return result(
      'calculated',
      span,
      (count ? '' : 'この年度の開始月と切替月が同じです。') +
        'この人の対象月数です。納期限が後に来ることや、家族分の請求が続くことがあります。受診できる期間・資格喪失日とは分けて確認します。',
      {
        chargedMonths: count,
        ...(count ? { firstMonth: ((first + 3) % 12) + 1, lastMonth: ((stop + 2) % 12) + 1 } : {}),
      },
    )
  },
})

const billing = conditionalRule({
  id: 'nhibill',
  area,
  primary: holder,
  name: '国保を抜けた後の請求と家族分',
  question: '国保をやめたのに納付書が届いた。どうして？',
  scope:
    '市町村の国民健康保険料の通知が世帯主宛に来た例。請求の理由の候補を整理します。国保税や給与天引きの保険料は対象外です。個別の支払額や請求の正否は通知元に確認してください。',
  reading: [naraCharge, taitoCharge, kotoCharge, setaCharge, taitoBasis],
  fields: {
    noticeFor: choice(
      'どの通知を確認しますか',
      {
        job: '職場の健康保険に入った後の国保料',
        nara: '奈良市で10月1日に職場の保険へ。精算前の10月末納期分',
        senior: '75歳で後期高齢者医療に移った後の国保料',
        other: '国保税・他の保険・請求元が不明',
      },
      '市区町村、制度名、払う期限、対象者を確認します。変更通知が出た後は最新の通知を使ってください。',
    ),
    filedExit: choice(
      '職場の健康保険に入った人の国保脱退届',
      {
        done: '届出済み',
        pending: 'まだ出していない',
        unknown: '届出状況が分からない',
      },
      '勤務先への手続きと、市区町村への国保脱退の届出を分けて確認します。',
    ),
    familyNhi: choice(
      '同じ世帯で引き続き国保に入っている人',
      {
        remain: 'ほかの人が残っている',
        none: 'いない',
        unknown: '分からない',
      },
      '世帯主自身は国保に入っていなくても、同じ世帯の人の保険料が請求されることがあります。',
    ),
  },
  inactive({ noticeFor: k, filedExit: d }) {
    if (k === 'other') return ['filedExit', 'familyNhi']
    if (k === 'senior') return ['filedExit']
    return k === 'nara' || (d && d !== 'done') ? ['familyNhi'] : []
  },
  inputRefs: () => [holder, local],
  run({ noticeFor: k, filedExit: d, familyNhi: m }, step) {
    step(
      '保険の種類と宛名',
      '市区町村の国保料は、原則として加入者のいる世帯の世帯主に請求されます。',
      holder,
      local,
    )
    if (k === 'other')
      return review(
        '通知の発行者、保険の正式名、対象者と何月分か、納期限を確認してください。期限前に発行者へお問い合わせください。',
      )
    if (k === 'senior') {
      step(
        '75歳になった人の対象月',
        '通常は誕生月から後期高齢者医療へ移り、国保料は前月分までです。対象月と支払う月をそれぞれ確認します。',
        'seniorHealth.50.1',
        'seniorHealth.52.1',
        local,
      )
    } else {
      step(
        '勤務先の加入後の手続き',
        '市区町村への国保脱退の届出を確認します。新しい資格の取得日を示す書類を用意してください。',
        'nationalHealth.9.1',
        'nationalHealthRules.13.1',
      )
      if (d === 'unknown')
        return review(
          '国保の脱退届が受け付けられたか、市区町村に確認してください。支払いの扱いも納期限前に確認します。',
        )
      if (k === 'nara') {
        step(
          '奈良市の10月1日加入の例',
          '奈良市Q3では、通常は12か月分を6月から翌3月の10回に分けて納めます。国保の脱退手続きの翌月に再計算します。',
          local,
          'nationalHealth.76_3.1',
        )
        return result(
          'calculated',
          '奈良市の例では10月末納期分をいったん納付します',
          (d === 'pending' ? '国保脱退の届出も必要です。' : '') +
            '本人の国保料は9月分まで。納めすぎは精算されます。変更通知がある場合や納付済みの場合は再度支払う前に奈良市へ確認してください。',
          { action: 'naraOctober', lastMonth: 9, filingNeeded: Number(d === 'pending') },
        )
      }
      if (d === 'pending')
        return result(
          'calculated',
          '国保の脱退を届け出てください',
          '原則14日以内に世帯主が手続きします。未処理のままだと請求が続く場合があります。手元の納付書は期限前に市区町村へ確認してください。',
          { action: 'fileExit', filingNeeded: 1 },
        )
    }
    if (m === 'unknown')
      return review(
        '通知書に載っている国保加入者とそれぞれの対象月を照合してください。宛名だけでは誰の保険料か分かりません。',
      )
    step(
      '世帯に残る人と精算',
      '納期1回分と国保に加入した1か月分は一致しないことがあります。通知書の対象者、変更後の年額、納付済額を照合してください。',
      holder,
      local,
    )
    const family = m === 'remain'
    return result(
      'calculated',
      family ? '世帯に残る人の分も世帯主宛に届きます' : '加入していた月の精算分を確認してください',
      (k === 'senior' ? '本人の国保料は誕生月の前月分までです。' : '') +
        (family
          ? '世帯主自身が国保を離れても、同じ世帯の国保料は引き続き世帯主に請求され得ます。'
          : '国保を離れた後でも、加入していた期間の残額を納める場合があります。') +
        '二重請求かどうかは対象者と対象期間を見て、納期限前に発行元へ確認してください。',
      { action: family ? 'household' : 'reconcile', transition: k! },
    )
  },
})

const settlement = conditionalRule({
  id: 'nhibalance',
  area,
  primary: 'nationalHealth.110.1',
  name: '国保料の精算と未納への充当',
  question: '国保料の変更後の年額と納付済みの差額から還付額を知りたい',
  scope:
    '江東区の国民健康保険料。世帯の一つの年度で再計算が終わり、精算前の納付済額を確認できる場合の比較です。他の滞納や充当済みの額、還付加算金、時効、還付の確定・振込時期は扱いません。',
  reading: [kotoRefund, kotoCharge],
  fields: {
    balanceScope: choice(
      '江東区の国保料の変更通知',
      {
        koto: '江東区の同一世帯・同一年度で再計算済み、精算前',
        other: '他の自治体・変更前・充当や還付済み・不明',
      },
      '最新の通知で、変更後の年額と支払い済みの額を確認してください。個人名、口座番号や保険の記号番号は入力しないでください。',
    ),
    adjustedFee: integer(
      '変更後の国保料年額',
      '円',
      0,
      10000000,
      '同じ世帯・年度の変更後の総額です。1回の納付額や増減額ではありません。',
    ),
    receivedFee: integer(
      '同じ年度に納付済みの合計',
      '円',
      0,
      10000000,
      'この年度分として既に納めた世帯全員分の合計。これから払う分は除きます。',
    ),
    oldDebt: integer(
      'ほかに納期限を過ぎた国保料の未納額',
      '円',
      0,
      10000000,
      '江東区に確認した充当対象の別の未納額。納期前の分は除き、なければ0円です。',
    ),
  },
  inactive({ balanceScope: s, adjustedFee: a, receivedFee: p }) {
    if (s === 'other') return ['adjustedFee', 'receivedFee', 'oldDebt']
    return a !== undefined && p !== undefined && p <= a ? ['oldDebt'] : []
  },
  inputRefs: () => [holder, local, 'nationalHealth.110.1'],
  run({ balanceScope: s, adjustedFee: a, receivedFee: p, oldDebt: d }, step) {
    step(
      '通知書をそろえる',
      '江東区の同じ世帯・年度について、変更後の保険料と納付済額を比較します。還付請求には時効があります。',
      holder,
      local,
      'nationalHealth.110.1',
    )
    if (s !== 'koto')
      return review(
        '通知を発行した市区町村で変更後の年額、納付済額、別の未納や既に行われた精算の有無を確認してください。',
      )
    const paid = p!,
      annual = a!,
      excess = Math.max(paid - annual, 0),
      owing = Math.max(annual - paid, 0)
    step(
      '変更後の年額と納付済額',
      `変更後 ${yen(annual)}、納付済み ${yen(paid)}。` +
        (excess
          ? `納めすぎは ${yen(excess)}です。`
          : owing
            ? `納付額との差は ${yen(owing)}です。`
            : '同額です。'),
      holder,
      local,
    )
    if (!excess)
      return result(
        'calculated',
        owing ? `この年度の未納付の差額は${yen(owing)}です` : 'この年度の差額は0円です',
        '納期限前の分も含みます。滞納額や今すぐ払う額を示すものではありません。ほかの年度分と分けて、最新の納付書を確認してください。',
        { owing, excess },
      )
    const applied = Math.min(excess, d!),
      refund = excess - applied,
      remaining = d! - applied
    step(
      '江東区の案内に沿った充当',
      `別の納期限後の未納額 ${yen(d!)} と納めすぎの小さい方を充当します。${yen(excess)} − ${yen(applied)} ＝ ${yen(refund)}。` +
        '江東区が案内で参照する地方税法の規定です。他の自治体での取扱いは別途確認します。',
      'localTax.17.1',
      'localTax.17_2.1',
      local,
    )
    return result(
      'calculated',
      `還付の目安は${yen(refund)}`,
      `納めすぎのうち${yen(applied)}を未納分に充当。充当後の未納残額は${yen(remaining)}です。` +
        '実際の取扱いは江東区の通知で確認してください。還付のためにATMを操作する必要はありません。',
      { owing, excess, applied, refund, remaining },
    )
  },
})
export const billingRules = [months, billing, settlement]
