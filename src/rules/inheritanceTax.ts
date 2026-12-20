import { choice, date, integer, invalid, result, review, rule, scope, type StepFn } from '../engine.ts'
import { gate } from './applicability.ts'
import { allowance, adoptedReading, yen } from './tax.ts'
import { displayDate } from './dates.ts'

export const inheritanceGuides = {
  net: {
    title: '国税庁 No.4152｜相続税の計算',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4152.htm',
  },
  life: {
    title: '国税庁 No.4114｜相続税の課税対象になる死亡保険金',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4114.htm',
  },
  severance: {
    title: '国税庁 No.4117｜相続税の課税対象になる死亡退職金',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4117.htm',
  },
  minor: {
    title: '国税庁 No.4164｜相続税の未成年者控除',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4164.htm',
  },
  disability: {
    title: '国税庁 No.4167｜相続税の障害者控除',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4167.htm',
  },
  spouse: {
    title: '国税庁 No.4158｜配偶者の税額の軽減',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4158.htm',
  },
  surcharge: {
    title: '国税庁 No.4157｜相続税額の2割加算',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4157.htm',
  },
  funeral: {
    title: '国税庁 No.4129｜相続財産から控除できる葬式費用',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4129.htm',
  },
  burial: {
    title: '国税庁 No.4108｜相続税がかからない財産',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4108.htm',
  },
  ante: {
    title: '国税庁 No.4161｜贈与財産の加算と税額控除（暦年課税）',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4161.htm',
  },
}
const g = inheritanceGuides
const money = (label: string, help?: string) => integer(label, '円', 0, 1_000_000_000_000, help)
const counted = () =>
  integer(
    '税法上の法定相続人',
    '人',
    0,
    102,
    '放棄がなかったとして数えます。普通養子の算入は実子等ありで1人、なしで2人まで。特別養子等は実子扱いです。',
  )
const netPrice = () =>
  money(
    '全員の課税価格の合計額',
    '各人ごとに非課税財産や控除対象の債務・葬式費用、贈与の加算等を反映して千円未満を切り捨て、合算した金額です。基礎控除を引く前です。',
  )
const confirm = gate(
  '遺産の額面と課税価格は異なります。各人の課税価格と、放棄や養子の扱いを整理した人数を確認してください。',
  'estate.11_2.1',
  'estate.12.1',
  'estate.13.1',
  'estate.15.1',
  'estate.15.2',
  'estate.15.3',
  'estate.19.1',
)
const estateprice = rule({
  id: 'estateprice',
  area: '相続',
  name: '基礎控除後の課税遺産総額',
  question: '課税価格の合計から、基礎控除を引くといくら残る？',
  primary: 'estate.15.1',
  scope: '各人の課税価格を合計した後の計算です。遺産の評価、申告が必要かどうか、個人の納税額は扱いません。',
  reading: [g.net, adoptedReading],
  fields: {
    net: netPrice(),
    count: counted(),
    applicability: scope(
      '計算前の確認',
      '課税価格も税法上の人数も確認済み',
      '財産の額面しか分からない、人数制限等が不明',
    ),
  },
  incompleteReview: confirm.hold,
  run({ net, count, applicability }, step) {
    if (applicability === 'review') return confirm.stop(step)
    if (net % 1000 !== 0) return invalid('各人の課税価格の千円未満を切り捨てた後に合計してください。', 'net')
    const amount = allowance(count)
    step(
      '遺産に係る基礎控除',
      '3,000万円 ＋ 600万円 × ' + count + '人 ＝ ' + yen(amount),
      'estate.15.1',
      'estate.15.2',
      'estate.15.3',
    )
    const taxable = Math.max(0, net - amount)
    step(
      '課税遺産総額',
      yen(net) + ' から ' + yen(amount) + ' を引き、マイナスなら0円。',
      'estate.15.1',
      'estate.16.1',
    )
    return result(
      'calculated',
      '課税遺産総額は' + yen(taxable),
      'この額を法定相続分で仮に分けて税の総額を求めます。申告が必要な特例もあります。',
      { amount, taxable },
    )
  },
})

function deathBenefit(id: 'lifeallowance' | 'deathpay') {
  const life = id === 'lifeallowance'
  const label = life ? '死亡保険金' : '死亡退職金'
  const guide = life ? g.life : g.severance
  const premise = life
    ? '被相続人の保険料負担分として相続税の対象となる額です。保険料を負担した人や受取人により税目が変わります。'
    : '死亡後3年以内に支給が確定し、相続税の対象となる退職手当金等です。弔慰金との区分を先に確認します。'
  const check = gate(
    premise + ' 相続人と相続人以外の受取額や、養子の扱いを確認してください。',
    'estate.3.1',
    'estate.12.1',
    'estate.15.2',
    'estate.15.3',
  )
  return rule({
    id,
    area: '相続',
    name: label + 'の非課税枠',
    question: label + 'のうち相続税の対象になるのはいくら？',
    primary: 'estate.12.1',
    scope:
      premise + ' 相続人全員の合計か、放棄した人など相続人以外の分を分けて計算します。各人への按分前です。',
    reading: [guide, adoptedReading],
    fields: {
      count: counted(),
      recipients: choice('集計した受取人', {
        heirs: '相続人全員の分だけ',
        other: '放棄・相続権喪失など相続人以外の分だけ',
      }),
      received: money(
        '対象の' + label + 'の合計',
        '選択した区分だけの金額です。' + (life ? '死亡退職金' : '死亡保険金') + 'は別枠です。',
      ),
      applicability: scope(
        '課税対象・受取人・人数の確認',
        life ? '被相続人負担分と受取人・人数が確定' : '死亡後3年以内に支給が確定し、受取人・人数も確認済み',
        '対象額や受取人の区分、人数等に不明点がある',
      ),
    },
    incompleteReview: check.hold,
    run({ count, recipients, received, applicability }, step) {
      if (applicability === 'review') return check.stop(step)
      if (count === 0 && recipients === 'heirs' && received > 0)
        return invalid(
          '相続人が0人で、相続人が受け取った金額が入力されています。',
          'count',
          'recipients',
          'received',
        )
      const eligible = recipients === 'heirs'
      const limit = eligible ? 5_000_000 * count : 0
      step(
        '受取人と非課税限度額',
        eligible
          ? '500万円 × ' + count + '人 ＝ ' + yen(limit)
          : '相続放棄した人は人数の計算には含めますが、本人の受取分にこの非課税枠は使えません。',
        'estate.3.1',
        'estate.12.1',
        'estate.15.2',
        'estate.15.3',
      )
      const exempt = Math.min(received, limit)
      const included = received - exempt
      step(
        '相続税の対象になる部分',
        yen(received) + ' − ' + yen(exempt) + ' ＝ ' + yen(included),
        'estate.12.1',
      )
      return result(
        'calculated',
        label + 'の課税対象は' + yen(included),
        '選んだ受取人の合計です。' +
          (life ? '死亡退職金' : '死亡保険金') +
          'と非課税枠は別で、遺産の基礎控除とも別です。',
        { limit, exempt, included },
      )
    },
  })
}
const lifeallowance = deathBenefit('lifeallowance')
const deathpay = deathBenefit('deathpay')

const age = () =>
  integer(
    '財産を取得したときの満年齢',
    '歳',
    0,
    125,
    '月数・日数は切り捨て、取得した時点での満年齢を指定します。',
  )
const firstTime = () =>
  scope(
    '住所・取得・適用歴',
    '国内居住（一時居住者を除く）で相続等で財産取得、法定相続人、過去の適用なし',
    '過去に適用、海外関係、法定相続人か不明など',
  )
const creditPremise =
  '国内に住所がある一時居住者以外で、放棄がなかったとした場合の法定相続人が財産を取得した場合です。過去の利用や扶養義務者からの控除は個別確認です。'
const minorGate = gate(creditPremise, 'estate.19_3.1', 'estate.19_3.2', 'estate.19_3.3')
const disabilityGate = gate(
  creditPremise + ' 取得時の障害区分を確認してください。',
  'estate.19_4.1',
  'estate.19_4.2',
  'estate.19_4.3',
)
function ageRelief(age: number, limit: number, annual: number, ref: string, step: StepFn) {
  const years = Math.max(0, limit - age)
  const credit = annual * years
  step(
    '控除を数える年数',
    limit + '歳までの年数は1年未満を切り上げます。取得時の満年齢は' + age + '歳です。',
    ref,
  )
  step('控除できる枠', yen(annual) + ' × ' + years + '年 ＝ ' + yen(credit), ref)
  return result(
    'calculated',
    years ? '控除枠は' + yen(credit) : limit + '歳以上のため控除枠は0円',
    years
      ? '本人の税額から引き切れない分は扶養義務者の相続税から控除できることがあります。納付額や還付額ではありません。'
      : '財産を取得した時点の年齢で確認しています。',
    { years, annual, credit },
  )
}
const minorcredit = rule({
  id: 'minorcredit',
  area: '相続',
  name: '相続税の未成年者控除',
  question: '未成年の相続人の控除枠はいくら？',
  primary: 'estate.19_3.1',
  scope: '2022年4月以後の相続。' + creditPremise,
  reading: [g.minor],
  fields: { age: age(), applicability: firstTime() },
  incompleteReview: minorGate.hold,
  run({ age, applicability }, step) {
    if (applicability === 'review') return minorGate.stop(step)
    return ageRelief(age, 18, 100_000, 'estate.19_3.1', step)
  },
})
const disabilitycredit = rule({
  id: 'disabilitycredit',
  area: '相続',
  name: '相続税の障害者控除',
  question: '一般障害者または特別障害者の相続税の控除枠は？',
  primary: 'estate.19_4.1',
  scope: creditPremise + ' 障害者に該当するかの認定はしません。',
  reading: [g.disability],
  fields: {
    age: age(),
    kind: choice('相続税法上の障害区分', { general: '一般障害者', special: '特別障害者' }),
    applicability: firstTime(),
  },
  incompleteReview: disabilityGate.hold,
  run({ age, kind, applicability }, step) {
    if (applicability === 'review') return disabilityGate.stop(step)
    return ageRelief(age, 85, kind === 'special' ? 200_000 : 100_000, 'estate.19_4.1', step)
  },
})
const spouseGate = gate(
  '法律上の配偶者であることを確認します。未分割財産は原則対象外ですが、分割見込書の添付や申告期限後の分割等で適用できる場合があります。隠蔽・仮装や特例も個別確認です。',
  'estate.19_2.1',
  'estate.19_2.2',
  'estate.19_2.3',
  'estate.19_2.5',
)
const spousecap = rule({
  id: 'spousecap',
  area: '相続',
  name: '配偶者の税額軽減の範囲',
  question: '配偶者が取得した財産は、税額軽減の枠に収まる？',
  primary: 'estate.19_2.1',
  scope:
    '申告期限までに分割を終えた通常の場合です。軽減の基礎となる課税価格の範囲を千円単位で比較します。差し引く税額や手続きの成否は判定しません。',
  reading: [g.spouse, g.net],
  fields: {
    net: netPrice(),
    family: choice('配偶者と一緒に相続する人（放棄がなかった場合）', {
      child: '配偶者と子などの直系卑属',
      parent: '配偶者と父母などの直系尊属',
      sibling: '配偶者と兄弟姉妹など',
      alone: '配偶者のみ',
    }),
    acquired: money(
      '配偶者の課税価格',
      '分割で配偶者が実際に取得した分の課税価格。千円未満切捨て後の金額です。',
    ),
    applicability: scope(
      '取得状況',
      '法律婚・期限内に全て分割済み・隠蔽や仮装等なし',
      '未分割、内縁、隠蔽・仮装、納税猶予やその他の例外がある',
    ),
  },
  incompleteReview: spouseGate.hold,
  run({ net, family, acquired, applicability }, step) {
    if (applicability === 'review') return spouseGate.stop(step)
    if (acquired > net) return invalid('配偶者の課税価格が全員の合計を超えています。', 'net', 'acquired')
    if (net % 1000 !== 0) return invalid('各人の課税価格の千円未満を切り捨ててから合計してください。', 'net')
    if (acquired % 1000 !== 0) return invalid('配偶者の課税価格の千円未満を切り捨ててください。', 'acquired')
    const [n, d] = { child: [1, 2], parent: [2, 3], sibling: [3, 4], alone: [1, 1] }[family]
    // Compare without floating-point rounding. Show the greatest multiple of 1,000 within the limit.
    const threshold = Math.max(160_000_000 * d, net * n)
    const ceiling = Math.floor(threshold / (d * 1000)) * 1000
    const within = Number(acquired * d <= threshold)
    step(
      '税額軽減の枠',
      yen(net) +
        ' × ' +
        n +
        '/' +
        d +
        ' と1億6,000万円の大きい方。千円単位で枠に収まる上限は' +
        yen(ceiling) +
        'です。',
      'civil.900.1',
      'estate.19_2.1',
    )
    step(
      '実際に取得した分との比較',
      '配偶者の課税価格は' + yen(acquired) + '。分割済みの取得分で確認します。',
      'estate.19_2.1',
      'estate.19_2.2',
    )
    step(
      '適用の手続き',
      '軽減を受けるためには、申告書等への明細の記載や分割を証明する書類等が必要です。',
      'estate.19_2.3',
    )
    return result(
      'calculated',
      within ? '配偶者の課税価格は軽減の範囲内です' : '配偶者の課税価格は軽減の枠を超えています',
      '枠は税額ではなく、配偶者が取得する財産の課税価格で比較したものです。軽減により納税額が0円になる場合にも適用の申告が必要です。',
      { ceiling, within },
    )
  },
})
const twoGate = gate(
  '相続時精算課税の贈与を受けた後に身分関係が変わった場合や、養子・代襲が重なるケースは個別確認です。',
  'estate.18.1',
  'estate.18.2',
)
const surcharge = rule({
  id: 'surcharge',
  area: '相続',
  name: '相続税額の2割加算',
  question: '財産を取得した人には相続税の2割加算がある？',
  primary: 'estate.18.1',
  scope:
    '被相続人と取得者の関係が確定した通常の場合です。孫等が代襲しているかで扱いが変わります。算出税額への加算率を確認します。',
  reading: [g.surcharge, g.net],
  fields: {
    relation: choice('亡くなった人から見た取得者', {
      spouse: '法律上の配偶者',
      direct: '父母・子（直系卑属を養子にした場合を除く）',
      represent: '子の死亡や相続権喪失による代襲の孫など',
      adopted: '孫などを養子にした・代襲なし',
      grandchild: '代襲のない孫・ひ孫等',
      sibling: '兄弟姉妹、甥・姪など',
      other: '祖父母など上記以外',
    }),
    applicability: scope(
      '関係の確認',
      '続柄・代襲の有無が確定、相続時精算課税等なし',
      '身分関係が不明、相続時精算課税等がある',
    ),
  },
  incompleteReview: twoGate.hold,
  run({ relation, applicability }, step) {
    if (applicability === 'review') return twoGate.stop(step)
    const added = !['spouse', 'direct', 'represent'].includes(relation)
    step(
      '一親等の血族・配偶者と代襲',
      '配偶者と一親等の血族、代襲した直系卑属は原則として加算の対象外です。養子にした孫などは、代襲がなければ対象です。',
      'estate.18.1',
      'estate.18.2',
    )
    const rate = added ? 20 : 0
    return result(
      'calculated',
      added ? '2割加算の対象です' : '2割加算の対象外です',
      '取得した財産の額に掛ける割合ではありません。各人に配分した相続税額に対する加算率です。',
      { rate },
    )
  },
})

const funeralGate = gate(
  '費用の性質と負担者を確認してください。国外居住、相続放棄、限定された納税義務、複数の費用が混在する請求書などは個別確認です。',
  'estate.13.1',
  'estate.13.2',
  'estate.13.3',
)
const funeral = rule({
  id: 'funeral',
  area: '相続',
  name: '相続税で引ける葬式費用',
  question: '葬式費用として遺産総額から差し引ける？',
  primary: 'estate.13.1',
  scope: '通常の葬式に必要な支出を、種類ごとに確認します。個別の金額の妥当性や債務控除の全般は扱いません。',
  reading: [g.funeral],
  fields: {
    expense: choice('支出の内容', {
      burial: '火葬・埋葬・納骨',
      transport: '遺体の捜索・遺体や遺骨の運搬',
      wake: '通夜など葬式に通常必要な費用',
      religious: '葬式の読経料等のお礼',
      return: '香典返し',
      grave: '墓石・墓地の購入や墓地の借入れ',
      memorial: '初七日などの法事',
    }),
    applicability: scope(
      '負担した人と支出',
      '国内の無制限納税義務者である相続人・包括受遺者が負担、支出の内容が明確',
      '放棄・国外関係、費用の内訳や負担者等が不明',
    ),
  },
  incompleteReview: funeralGate.hold,
  run({ expense, applicability }, step) {
    if (applicability === 'review') return funeralGate.stop(step)
    const allowed = ['burial', 'transport', 'wake', 'religious'].includes(expense)
    step(
      '通常の葬式費用',
      '葬送・通夜・読経等を含みます。香典返し、墓地や墓石の購入、法事は含みません。費目ごとの例は国税庁の解説に基づきます。',
      'estate.13.1',
      'estate.13.3',
    )
    return result(
      'calculated',
      allowed ? '通常は葬式費用として控除できます' : '葬式費用の控除には含めません',
      '葬式を行うための支出についての判定です。引き継いだ墓石などの非課税とは別に確認します。',
      { deductible: Number(allowed) },
    )
  },
})
const ritualGate = gate(
  '祭祀に使う財産か、骨とう品・投資・販売目的かを個別に確認してください。',
  'estate.12.1',
)
const ritualasset = rule({
  id: 'ritualasset',
  area: '相続',
  name: '墓地・仏壇などの相続税',
  question: '引き継ぐ墓石や仏具は相続税の対象？',
  primary: 'estate.12.1',
  scope:
    '墓地・墓石、仏壇・仏具、神を祭る道具などの用途がはっきりしている場合です。相続後の購入費は別に確認します。',
  reading: [g.burial],
  fields: {
    use: choice('引き継いだ物の用途', {
      worship: '日常の礼拝・祭祀',
      investment: '骨とう的価値等による投資対象',
      stock: '商品として所有',
    }),
    applicability: scope(
      '用途の確認',
      '既に所有していた墓石・仏具等で用途が明確',
      '兼用や価値が不明、相続後に購入したもの等',
    ),
  },
  incompleteReview: ritualGate.hold,
  run({ use, applicability }, step) {
    if (applicability === 'review') return ritualGate.stop(step)
    const exempt = use === 'worship'
    step(
      '財産の性質',
      '日常の礼拝に使う物は非課税です。投資対象や商品は含めません。具体的な区分は国税庁の解説を参照しています。',
      'estate.12.1',
    )
    return result(
      'calculated',
      exempt ? '通常は非課税です' : '祭祀財産としての非課税の対象外です',
      '同じ種類の物でも、実際に何のために保有していたかで扱いが変わります。',
      { exempt: Number(exempt) },
    )
  },
})

const opened = () =>
  date('相続開始日（死亡日）', '相続を知った日や申告日ではありません。2024〜2035年が対象です。')
const giftGate = gate(
  '相続等で財産を取得した人が同じ被相続人から受けた暦年贈与を対象とします。特定贈与財産や住宅資金等の非課税、相続時精算課税、財産を取得していない場合は確認してください。',
  'estate.19.1',
  'estate.r5n3_19.1',
  'estate.r5n3_19.2',
)
const giftCheck = () =>
  scope(
    '贈与と相続',
    '同じ人からの暦年贈与で相続等でも取得、特例なし',
    '相続時精算課税、非課税の特例、財産を相続していないなど',
  )
const giftScope =
  '2024〜2035年の相続開始分。2026年12月18日時点の法令で将来日も試算します。遡る日が存在しない2月29日開始は個別確認です。'
function period(opened: string, step: StepFn) {
  if (opened < '2024-01-01' || opened > '2035-12-31' || opened.endsWith('-02-29')) return undefined
  const year = Number(opened.slice(0, 4))
  const recentStart = String(year - 3) + opened.slice(4)
  const first = year <= 2026 ? recentStart : year <= 2030 ? '2024-01-01' : String(year - 7) + opened.slice(4)
  step(
    '改正の経過措置',
    year <= 2026
      ? '2026年末までの相続開始は、附則により3年です。'
      : year <= 2030
        ? '2027年から2030年末までは、2024年1月1日以降の贈与が対象です。'
        : '2031年からは、相続開始前7年以内です。',
    'estate.19.1',
    'estate.r5n3_19.1',
    'estate.r5n3_19.2',
  )
  step(
    '両端の日を含む',
    displayDate(first) +
      'から' +
      displayDate(opened) +
      'まで。相続開始前3年以内の初日は' +
      displayDate(recentStart) +
      'です。',
    'estate.19.1',
    'estate.r5n3_19.2',
  )
  return { first, recentStart, end: opened }
}
const giftperiod = rule({
  id: 'giftperiod',
  area: '相続',
  name: '生前贈与の加算対象期間',
  question: '相続税に加算する暦年贈与はいつから？',
  primary: 'estate.19.1',
  scope: giftScope,
  reading: [g.ante],
  fields: { opened: opened(), applicability: giftCheck() },
  incompleteReview: giftGate.hold,
  run({ opened, applicability }, step) {
    if (applicability === 'review') return giftGate.stop(step)
    const range = period(opened, step)
    if (!range) return review(giftScope)
    return result(
      'calculated',
      displayDate(range.first) + 'から' + displayDate(opened) + 'まで',
      '期間内は贈与税の基礎控除以下でも原則加算します。相続開始前3年以内より前の期間があるときは、その部分の合計から最大100万円を引きます。',
      range,
    )
  },
})
const giftadd = rule({
  id: 'giftadd',
  area: '相続',
  name: '暦年贈与の相続税への加算額',
  question: '加算対象期間の贈与のうち相続税の課税価格に足す金額は？',
  primary: 'estate.19.1',
  scope:
    giftScope + ' 取得者1人、被相続人1人ごとに贈与時の価額を期間別に集計します。贈与税額の控除は別です。',
  reading: [g.ante],
  fields: {
    opened: opened(),
    recent: money('直近3年の対象贈与額', '贈与時の価額。贈与税の基礎控除を引く前です。'),
    earlier: money(
      'それ以前の加算対象期間の合計',
      '2027年1月1日以前の相続開始なら0円。それ以後は対象期間のうち3年以内に含まれない分の合計です。',
    ),
    applicability: giftCheck(),
  },
  incompleteReview: giftGate.hold,
  run({ opened, recent, earlier, applicability }, step) {
    if (applicability === 'review') return giftGate.stop(step)
    const range = period(opened, step)
    if (!range) return review(giftScope)
    if (range.first === range.recentStart && earlier > 0)
      return invalid(
        'この相続開始日には3年より前の対象期間がありません。以前の分は0円にしてください。',
        'opened',
        'earlier',
      )
    const deduction = Math.min(earlier, 1_000_000)
    const added = recent + (earlier - deduction)
    step(
      '3年より前の合計から1回だけ控除',
      yen(recent) + ' ＋（' + yen(earlier) + ' − ' + yen(deduction) + '）＝ ' + yen(added),
      'estate.19.1',
    )
    return result(
      'calculated',
      '課税価格に加算する額は' + yen(added),
      '贈与税額そのものはここでは引きません。100万円は年ごとではなく、3年より前の対象期間の合計に対する控除です。',
      { deduction, added },
    )
  },
})
export const inheritanceTaxRules = [
  estateprice,
  lifeallowance,
  deathpay,
  minorcredit,
  disabilitycredit,
  spousecap,
  surcharge,
  funeral,
  ritualasset,
  giftperiod,
  giftadd,
]
