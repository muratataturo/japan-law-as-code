import { choice, integer, result, review, rule, conditionalRule, scope } from '../engine.ts'
import { yen } from './tax.ts'
import { gate } from './applicability.ts'

export const expenseSources = {
  ordinary: {
    title: '国税庁　通常の医療費控除の計算と補てんの限度',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1120.htm',
  },
  claim: {
    title: '国税庁　医療費控除の申告と医療費通知の6項目',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1119.htm',
  },
  receipts: {
    title: '国税庁　明細書・通知・実際に支払った額のQ&A',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1119_qa.htm',
  },
  self: {
    title: '国税庁　セルフメディケーション税制の金額と対象者',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1129.htm',
  },
  choose: {
    title: '国税庁　通常と特例の選択、選択後の変更',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1131.htm',
  },
  list: {
    title: '国税庁　セルフメディケーション税制の対象医薬品',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1132.htm',
  },
  test: {
    title: '国税庁　特例の対象になる健診や予防接種',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1133.htm',
  },
  proof: {
    title: '国税庁　特例の取組を示す書類の例',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1134.htm',
  },
  cost: {
    title: '国税庁　通常の医療費控除の対象範囲と通院費',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1122.htm',
  },
  birth: {
    title: '国税庁　出産時の一時金と手当金の違い',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1124.htm',
  },
  stay: {
    title: '国税庁　入院費と入院中の支出の例',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1126.htm',
  },
  travel: {
    title: '国税庁　歯の治療、子どもの付添いと通院費',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1128.htm',
  },
  form: {
    title: '国税庁　令和8年分の医療費控除の明細と補てん金の記載例',
    url: 'https://www.nta.go.jp/taxes/shiraberu/shinkoku/tebiki/2026/pdf/008.pdf',
  },
  table: {
    title: '国税庁　令和8年分の医療費の範囲と対象外の支出例',
    url: 'https://www.nta.go.jp/taxes/shiraberu/shinkoku/tebiki/2026/pdf/009.pdf',
  },
} as const

const area = '税金'
const src = expenseSources
const normal = 'income.73.1',
  kind = 'income.73.2',
  range = 'incomeOrder.207.1',
  attach = 'income.120.4',
  period = 'income.120.5',
  details = 'incomeRules.47_2.12',
  paper = 'incomeRules.47_2.13',
  option = 'special.41_17.1',
  drugs = 'special.41_17.2',
  activity = 'specialOrder.26_27_3.1',
  evidence = 'special.41_17.4'
const amount = (label: string, help: string) => integer(label, '円', 0, 1_000_000_000, help)
const self = '2026年中に居住者本人が、自分か生計を一にする配偶者・親族のために支払った分です。'
const verify =
  '年、支払者、生計、費目や補てんが不明なときは、対象の明細を確認します。未払い分は実際に支払った年に扱います。'
const covered = gate(verify, normal, kind, range)
const trial =
  '所得から引く金額です。税額や還付額、手取りへの影響は計算していません。通常と特例はどちらか一方を選びます。'
const annual = rule({
  id: 'medcost',
  area,
  name: '通常の医療費控除の金額',
  question: '通常の医療費控除額を試算したい',
  scope:
    self +
    ' 通常の医療費控除を選ぶ場合の所得控除額を求めます。総所得金額等は別途計算済みとし、税額は求めません。',
  primary: normal,
  reading: [src.ordinary, src.form, src.cost, src.choose],
  fields: {
    applicability: scope(
      '年・支払者・対象費用の確認',
      '2026年分・自分が支払い、対象費用と補てんを確認済み',
      '別の年・費用や補てんが未確認など',
    ),
    netMedical: amount(
      '補てん後の対象医療費の年計',
      '対象費用ごとに保険金などをその費用まで引いた後の合計です。補てんがなければ支払った対象額をそのまま入れます。',
    ),
    incomeTotal: amount(
      '2026年分の総所得金額等',
      '給与の額面や課税所得とは違います。所得税の医療費控除の明細書「所得金額の合計額」に使う額です。分離課税や繰越損失がある場合などは先に明細書の記載要領を確認してください。',
    ),
  },
  incompleteReview: covered.hold,
  run({ applicability, netMedical, incomeTotal }, step) {
    if (applicability === 'review') return covered.stop(step)
    step(
      '対象の年と支払額',
      self + ` 費用ごとに補てんを差し引いた後の合計は${yen(netMedical)}です。`,
      normal,
      kind,
      range,
    )
    // Work in twentieths of a yen. Only a result that is an exact number
    // of yen is transferable. In particular a cap can erase a fraction.
    const base20 = Math.min(incomeTotal, 2_000_000)
    const excess20 = Math.max(0, netMedical * 20 - base20)
    const amount20 = Math.min(40_000_000, excess20)
    step('差し引く基準', `${yen(incomeTotal)} × 5％ と10万円の小さい方は${yen(base20 / 20)}です。`, normal)
    step(
      '超過額と上限',
      `${yen(netMedical)} − ${yen(base20 / 20)}（最低0円）＝ ${yen(excess20 / 20)}。控除の上限は200万円です。`,
      normal,
    )
    if (amount20 % 20 !== 0)
      return review(
        `端数を丸める前の控除額は${yen(amount20 / 20)}です。1円未満の処理は申告書等作成コーナーで確認してください。` +
          trial,
      )
    const deduction = amount20 / 20
    return result(
      'calculated',
      `通常の医療費控除は${yen(deduction)}です`,
      (deduction === 0 ? '対象額が基準を超えていません。' : '') + trial,
      { deduction },
    )
  },
})

const adjusted = gate(
  '一つの給付目的に対応する費用と給付額をそろえます。未確定なら申告時は見込額を差し引き、実額と異なれば申告内容を訂正します。',
  normal,
)
const net = rule({
  id: 'mednet',
  area,
  name: '医療費ごとの保険金と差引額',
  question: '医療費控除で一つの入院費を超える保険金はほかの費用から引く？',
  scope:
    self +
    ' 保険金や給付金とその対象費用を一組にし、ほかの費用には別の補てんを反映済みとします。所得控除の基準を引く前の金額です。',
  primary: normal,
  reading: [src.ordinary, src.form, src.birth],
  fields: {
    applicability: scope(
      '給付と対象費用の対応',
      '同じ目的ごとに対象と金額を確認済み',
      'どの費用への給付か、金額などが不明',
    ),
    coveredCost: amount(
      '給付の対象になった医療費',
      '実際の支払額です。出産育児一時金の直接支払などを差し引いた後の額から二重に引かないでください。',
    ),
    benefit: amount(
      'その費用を補う給付の合計',
      '入院給付金や高額療養費、出産育児一時金など。休業中の収入を補う出産手当金は含めません。',
    ),
    unrelated: amount(
      'ほかの対象医療費の差引後の合計',
      '別の給付があればその対象の費用まで差し引いておきます。ほかになければ0円です。',
    ),
  },
  incompleteReview: adjusted.hold,
  run({ applicability, coveredCost, benefit, unrelated }, step) {
    if (applicability === 'review') return adjusted.stop(step)
    const offset = Math.min(coveredCost, benefit)
    const left = coveredCost - offset
    const netMedical = left + unrelated
    step(
      '差し引く上限',
      `給付${yen(benefit)}のうち、その対象費用${yen(coveredCost)}を限度に${yen(offset)}を引きます。`,
      normal,
    )
    step(
      'ほかの医療費との合計',
      `${yen(coveredCost)} − ${yen(offset)} ＋ ${yen(unrelated)} ＝ ${yen(netMedical)}。余った給付${yen(benefit - offset)}はほかから引きません。`,
      normal,
    )
    return result(
      'calculated',
      `補てん後の医療費は${yen(netMedical)}です`,
      '通常の医療費控除を求める際、ここから総所得金額等に応じた基準を引きます。まだ控除額や還付額ではありません。',
      { offset, left, netMedical },
    )
  },
})

const otcGate = gate(
  '申告する本人の対象年の取組と、レシートの対象表示、支払者、生計と補てんを確認してください。取組そのものの費用は加えません。',
  option,
  drugs,
  activity,
)
const otc = rule({
  id: 'medotc',
  area,
  name: 'セルフメディケーション税制の控除額',
  question: 'セルフメディケーション税制の控除額はいくら？',
  scope: self + ' 2026年分の特例を選ぶ場合の試算です。対象品目や健診の適否、申告後の変更は別に確認します。',
  primary: option,
  reading: [src.self, src.choose, src.list, src.test, src.proof],
  fields: {
    action: choice(
      '申告者本人の2026年中の一定の取組',
      {
        done: '本人が対象の健診・予防接種などを受けた',
        family: '家族だけが受け、本人の取組なし',
        none: '本人に対象の取組なし',
        check: '該当するか分からない',
      },
      '例は職場の定期健康診断、インフルエンザの予防接種などです。単なる自費の検査などは要件を確認してください。',
    ),
    applicability: scope(
      '年・支払者・対象品を確認',
      '2026年分・自分が支払い、対象品と補てんを確認済み',
      '対象商品・支払者・年などが未確認',
    ),
    otcPaid: amount(
      '補てん後の対象医薬品の購入費',
      'レシート等で対象と確認した商品だけの年計です。健診・予防接種の費用や対象外の薬は含めません。',
    ),
  },
  excludeCoverage(f) {
    if (f.action === 'family' || f.action === 'none')
      return {
        headline: '申告者本人の取組が必要です',
        detail:
          'ご家族だけが健診などを受けても、本人に一定の取組がなければ特例は使えません。通常の医療費控除の対象は別に確認できます。',
        refs: [option, activity],
      }
  },
  incompleteReview(f) {
    return otcGate.hold(f.action === 'check' ? { applicability: 'review' } : f)
  },
  run({ applicability, action, otcPaid }, step) {
    if (applicability === 'review' || action === 'check') return otcGate.stop(step)
    const excess = Math.max(0, otcPaid - 12_000)
    const deduction = Math.min(excess, 88_000)
    step(
      '本人の取組と対象品',
      self + ' 本人が対象の取組を行い、対象品と補てん後の年計を確認済みです。',
      option,
      activity,
      drugs,
    )
    step(
      '特例の計算',
      `${yen(otcPaid)} − 12,000円（最低0円）＝ ${yen(excess)}。上限88,000円を適用すると${yen(deduction)}です。`,
      option,
    )
    step(
      '選択と添付書類',
      '通常の控除とは併用できません。特例の明細書に取組と対象医薬品等を記載し、取組の証明と領収書を原則5年間保存します。',
      option,
      evidence,
      period,
    )
    return result(
      'calculated',
      `特例の医療費控除は${yen(deduction)}です`,
      (deduction === 0 ? '購入費が12,000円を超えていません。' : '') + trial,
      { deduction },
    )
  },
})

const keepPeriod =
  '確定申告期限等から原則5年間、求められたら提示・提出できるようにします。期限前の最後の6か月に更正の請求をした場合は請求日から6か月まで延びます。'
const six =
  '被保険者等の氏名、療養の年月、受診者の氏名、病院・薬局等の名称、支払額、保険者等の名称の6項目です。'
const paperwork = rule({
  id: 'medfile',
  area,
  name: '医療費控除の明細書と領収書の保存',
  question: '医療費控除の領収書は何年保管する？',
  scope:
    '2026年分の通常の医療費控除で、紙で申告する場合です。通知を添付する部分と、領収書を基に明細を作る部分を分けます。別の証明書や電子申告は別途確認します。',
  primary: attach,
  reading: [src.claim, src.receipts, src.form],
  fields: {
    filing: choice(
      '医療費通知の添付と明細の内訳',
      {
        manual: '領収書から記入・通知を添付しない',
        full: '全額が6項目を満たす通知にあり、通知を添付',
        part: '適格な通知を添付し、ほかの支出も記入',
        missing: '通知に不足があり、領収書から明細を作る',
        check: '補記・電子申告など、ほかの状況',
      },
      six + ' 書類の内容や個人情報の入力は不要です。',
    ),
  },
  run({ filing }, step) {
    step(
      '添付するもの',
      '医療費控除の明細書を添付します。通常、領収書そのものは申告時に添付・提示しません。',
      attach,
      details,
    )
    step('簡略化に使える通知', six + ' 適格な通知を添付すると、記載分の明細を簡略化できます。', attach, paper)
    if (filing === 'check')
      return review(
        '不足を自分で補った部分や電子申告で通知の提出を省略した場合などは、領収書や通知を捨てずに保存要件を確認してください。',
      )
    const hasNotice = filing === 'full' || filing === 'part'
    const hasReceipts = filing !== 'full'
    const detail =
      (hasNotice
        ? '適格な通知の添付でカバーした部分の領収書の保存は不要です。'
        : '対象費用を領収書に基づき明細に記入します。') +
      (hasReceipts
        ? (hasNotice ? 'それ以外の分の領収書は保存します。' : '領収書を保存します。') + keepPeriod
        : 'ほかの費用や別途必要な証明書は扱いが異なります。')
    step('保存する範囲', detail, period, attach)
    return result(
      'calculated',
      !hasReceipts
        ? '添付した適格な通知の記載分は領収書の保存不要'
        : hasNotice
          ? '通知以外の分は領収書を原則5年間保存'
          : '領収書は原則5年間保存します',
      detail,
      { attachNotice: Number(hasNotice), keepYears: hasReceipts ? 5 : 0 },
    )
  },
})

const travelFields = {
  mode: choice('通院手段または費用', {
    public: '電車・バスの運賃',
    taxi: 'タクシー代',
    car: '自家用車のガソリン・駐車代',
    check: 'ほかの費用・要確認',
  }),
  necessity: choice(
    '受診との関係',
    {
      patient: '本人の治療に直接かつ通常必要',
      child: '小さい子の受診に必要な付添い',
      personal: '見舞い・出産のための帰省など',
      check: '通常必要な範囲か分からない',
    },
    '治療に必要で通常の水準を著しく超えない費用を確認します。',
  ),
  alternative: choice(
    '電車・バスなどの利用',
    {
      unable: '病状などで利用できなかった',
      available: '利用できた',
      check: '確認が必要',
    },
    '単に便利だからタクシーを利用した場合は「利用できた」です。',
  ),
}
const travel = conditionalRule({
  id: 'medvisit',
  area,
  name: '医療費控除に含める通院費',
  question: '医療費控除に通院の交通費も含められる？',
  scope:
    '通常の医療費控除で治療のための交通費が対象費目かを確認します。診療の必要性、支払者や家族の要件、控除額の算定は別です。',
  primary: kind,
  reading: [src.cost, src.travel, src.table, src.birth],
  fields: travelFields,
  inactive: (f) => (f.mode === 'taxi' || f.mode === undefined ? [] : ['alternative']),
  excludeCoverage(f) {
    if (f.mode === 'car')
      return {
        headline: '自家用車のガソリン代や駐車場代は対象外です',
        detail: '自家用車のこれらの費用は、治療のための通院でも対象の運賃に含めません。',
        refs: [kind, range],
      }
    if (f.necessity === 'personal')
      return {
        headline: '見舞いや帰省の交通費は対象外です',
        detail: '診療を受けるために通常必要となる通院費とは区別します。',
        refs: [kind, range],
      }
    if (f.mode === 'taxi' && f.alternative === 'available')
      return {
        headline: '公共交通が利用できる場合のタクシー代は対象外です',
        detail: 'タクシー代は、電車・バスなどの公共交通機関を利用できない場合に限って対象になり得ます。',
        refs: [kind, range],
      }
  },
  incompleteReview(f) {
    if (f.mode === 'check' || f.necessity === 'check' || (f.mode === 'taxi' && f.alternative === 'check'))
      return {
        reason: '対象となる運賃かを確認できません。',
        detail: '受診日、利用手段と必要な理由、金額を確認してください。',
        refs: [kind, range],
      }
  },
  run(f, step) {
    if (
      (f.mode !== 'public' && !(f.mode === 'taxi' && f.alternative === 'unable')) ||
      !(f.necessity === 'patient' || f.necessity === 'child')
    )
      return review('受診日、利用手段と必要な理由、金額を確認してください。')
    step(
      '通院の目的',
      f.necessity === 'child'
        ? '小さい子の治療のため必要な付添人の運賃を含めます。'
        : '治療を受けるため直接かつ通常必要な運賃です。',
      kind,
      range,
    )
    step(
      '交通手段',
      f.mode === 'taxi'
        ? '公共交通機関を利用できなかったと確認したタクシー代です。'
        : '電車・バス等に支払った運賃です。',
      kind,
      range,
    )
    return result(
      'met',
      '通院費として対象に含められます',
      '通院した日、区間と金額を記録してください。通常必要な範囲に限ります。',
      { covers: 1 },
    )
  },
})

export const medicalItems = {
  drug: [
    '薬の購入',
    '治療・療養に必要な医薬品（風邪の治療薬など）',
    '予防や健康増進だけが目的の購入（サプリ等）',
  ],
  dental: ['歯列矯正', '成長や治療のため必要と認められた矯正', '見た目の改善だけが目的の矯正'],
  bed: ['差額ベッド代', '治療上必要な入院に伴う通常必要な部屋代', '本人や家族の都合だけで選んだ個室'],
  meal: ['入院中の食事代', '入院費として病院に支払った通常の食費', '自分で選んだ出前・外食'],
  care: ['入院中の付添料', '療養の世話を依頼した付添人への所定の料金', '親族への付添料や所定外の心付け'],
} as const
const item = rule({
  id: 'meditem',
  area,
  name: '医療費控除の対象となる薬・歯列矯正・入院費',
  question: '医療費控除に歯列矯正の費用を入れられる？',
  scope:
    '通常の医療費控除に含む支出の例を確認します。必要性の医学的判断、支払者や費用の額、セルフメディケーション税制は含みません。',
  primary: kind,
  reading: [src.cost, src.travel, src.stay, src.table],
  fields: {
    item: choice('確認する支出', {
      drug: '医薬品の購入',
      dental: '歯列矯正',
      bed: '差額ベッド代',
      meal: '入院中の食事代',
      care: '入院中の付添料',
    }),
    basis: choice(
      '支出の目的・支払先',
      {
        required: '対象例に該当し、通常必要な範囲',
        other: '対象外の例に該当',
        check: 'どちらか分からない・ほかの例',
      },
      '治療上必要な薬・矯正・部屋代、入院費に含まれる食事、付添人の所定料金は対象例です。予防・美容や自己都合だけの費用、外食、親族への付添料は対象外の例です。',
    ),
  },
  run({ item, basis }, step) {
    const [title, positive, negative] = medicalItems[item]
    step(title + 'の対象例', positive + '。通常の水準を著しく超えない部分に限ります。', kind, range)
    step('対象外の例', negative + '。', kind, range)
    if (basis === 'check')
      return review(
        '支出の目的、支払先と必要な事情を確認してください。診断名などをここに入力する必要はありません。',
      )
    const yes = basis === 'required'
    return result(
      yes ? 'met' : 'unmet',
      title + (yes ? 'はこの条件で対象になります' : 'はこの条件では対象外です'),
      (yes ? positive : negative) + 'として確認しました。年分、支払者、生計や補てん金を別に確認します。',
      { covers: Number(yes) },
    )
  },
})
const applicable = gate(
  '通知の期間と実際の支払額を領収書で照合し、未払い分や重複を除きます。端数だけの違い、減免や補記がある場合は国税庁のQ&Aも確認してください。',
  normal,
  attach,
  paper,
)
const notice = rule({
  id: 'mednotice',
  area,
  name: '医療費通知と実際に支払った医療費',
  question: '医療費控除で医療費通知と実際の支払いが違うとき、どちらを集計する？',
  scope:
    self +
    ' 令和8年分の明細書で実際の支払額を使って集計する場合です。通知を添付し、別途補てん金を引く前の額を求めます。',
  primary: normal,
  reading: [src.form, src.receipts, src.claim],
  fields: {
    applicability: scope(
      '対象年と支払額の確認',
      '明細を突合し、重複と未払いを除いた',
      '通知・支払額に不明な点がある',
    ),
    listed: amount(
      '医療費通知に記載された自己負担額',
      '通知の合計額をそのまま使います。前年分が含まれることもあります。',
    ),
    actual: amount(
      'そのうち2026年中に実際に払った対象額',
      '領収書などで確認した額です。対象外の支出や別の年の支払いは含めません。',
    ),
    outsideNotice: amount(
      '通知のほかに2026年中に払った対象額',
      '通知にない対象費用（通院の運賃など）だけです。ほかになければ0円です。',
    ),
  },
  incompleteReview: applicable.hold,
  run({ applicability, listed, actual, outsideNotice }, step) {
    if (applicability === 'review') return applicable.stop(step)
    const paid = actual + outsideNotice
    step(
      '明細書の通知欄',
      `（1）通知額${yen(listed)}、（2）そのうち年内の実際の支払額${yen(actual)}。二つを足しません。`,
      normal,
      attach,
      paper,
    )
    step(
      '通知にない費用',
      `${yen(actual)} ＋ ${yen(outsideNotice)} ＝ ${yen(paid)}。同じ費用を二度入れません。`,
      normal,
      details,
    )
    return result(
      'calculated',
      `実際に払った医療費の合計は${yen(paid)}です`,
      '補てんを引く前の集計です。給付はその対象費用まで差し引いてから控除額を計算します。',
      { paid },
    )
  },
})
export const healthExpenseRules = [annual, net, otc, paperwork, travel, item, notice]
