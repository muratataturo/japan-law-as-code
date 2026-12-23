import { choice, integer, date, scope, conditionalRule, result, invalid, review } from '../engine.ts'
import { dayAfter, lastDay, displayDate, civilRange } from './dates.ts'

export const wageFundSources = {
  fund: {
    title: '労働者健康安全機構　立替払制度の概要と年齢別の計算例',
    url: 'https://www.johas.go.jp/financial/unpaid-wage-payment/unpaid-wage-overview/',
  },
  faq: {
    title: '労働者健康安全機構　未払賃金立替払の対象・請求と税金',
    url: 'https://www.johas.go.jp/financial/unpaid-wage-payment/unpaid-wage-faq/',
  },
  ministry: {
    title: '厚生労働省　未払賃金の立替払制度の期限と計算例',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/faq/faq_miharaichingin.html',
  },
  round: {
    title: '労働者健康安全機構　証明書の記入例と1円未満の扱い',
    url: 'https://www.johas.go.jp/wp-content/uploads/2026/03/shomeisho_kinyurei-R4.8.pdf#page=1',
  },
  tax: {
    title: '国税庁 No.2736　解雇予告手当と未払賃金立替払の所得区分（2026年4月版）',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/gensen/2736.htm',
  },
  noForm: {
    title: '国税庁 No.2732　退職所得の受給に関する申告書がないときの計算例',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/gensen/2732.htm',
  },
  interest: {
    title: '厚生労働省　賃金の支払の確保等に関する法律 第6条',
    url: 'https://www.mhlw.go.jp/web/t_doc?dataId=73044000&dataType=0&pageNo=1',
  },
} as const
const g = wageFundSources
const area = '労働'
const who = 'wageSecurity.2.2',
  right = 'wageSecurity.7.1',
  rate = 'wageBankruptcy.1.1',
  late = 'wageSecurity.6.1'
const event = 'wageBankruptcy.2.1',
  company = 'wageBankruptcy.2.2',
  retirement = 'wageBankruptcy.3.1'
const limit = 'wageBankruptcy.4.1',
  items = 'wageBankruptcy.4.2'
const years = 'wageSecurityRules.7.1',
  stop = 'wageSecurityRules.8.1',
  size = 'wageSecurityRules.10.1'
const apply = 'wageSecurityRules.9.4',
  request = 'wageSecurityRules.17.5'
const hold = '分からない・要確認'
const money = (v: number) => v.toLocaleString('ja-JP') + '円'
const badDate = (field: string) => invalid('日付は1800〜2200年で入力してください。', field)
const workerHelp =
  '国籍や正社員・パートなどの呼称だけでは決まりません。同居の親族だけを使う事業、家事使用人は除きます。'
const fundcase = conditionalRule({
  id: 'fundcase',
  area,
  name: '倒産時の未払賃金立替払の対象',
  question: '働いていた会社が倒産した。立替払を使える？',
  primary: right,
  reading: [g.faq, g.ministry],
  scope:
    '退職した本人について、労働者性・事業・倒産事由を確認します。船員等の特例、退職時期、金額、証明・請求手続は別に確認します。',
  fields: {
    employment: choice(
      '事業との関係',
      {
        worker: '対象の労働者として退職済み',
        still: 'まだ在職中',
        independent: '労働者に当たらないと確認済み',
        other: '役員・委託・船員など要確認',
      },
      workerHelp,
    ),
    business: choice(
      '会社が行っていた事業',
      {
        yes: '労災保険の適用事業で1年以上',
        short: '事業期間が1年未満',
        no: '適用事業ではないと確認済み',
        other: hold,
      },
      '会社がその事業を行った期間で、本人の勤続年数とは別です。保険手続が未了でも適用事業の場合があります。',
    ),
    failure: choice(
      '倒産の手続',
      {
        court: '破産・再生・更生の開始決定、特別清算開始命令',
        recognized: '中小企業で監督署長の倒産認定あり',
        pending: '申立中・事業停止・経営者が不明',
        none: '倒産の決定・認定はない',
        other: hold,
      },
      '書類で分かる範囲を選んでください。債務超過や給与の遅れだけでは決まりません。',
    ),
  },
  inactive: ({ employment, business }) =>
    employment && employment !== 'worker'
      ? ['business', 'failure']
      : business && business !== 'yes'
        ? ['failure']
        : [],
  run({ employment, business, failure }, step) {
    step('退職と労働者性', workerHelp, who, 'labor.9.1', right)
    const no = (text: string) => result('unmet', '現時点では対象条件がそろいません', text, { covers: 0 })
    if (employment === 'still')
      return no('退職した労働者が対象です。未払の賃金については在職中でも労働基準監督署に相談できます。')
    if (employment === 'independent')
      return no(
        '対象事業の労働者であることが必要です。契約の名称にかかわらず働き方に疑問があれば監督署へ相談してください。',
      )
    if (employment !== 'worker')
      return review('業務の指示、報酬や契約の内容、船員等の特例を確認してください。')
    step(
      '事業の条件',
      '労災保険の適用事業に該当し、その事業を1年以上行っていたことが必要です。',
      right,
      years,
      'workAccident.3.1',
    )
    if (business === 'short' || business === 'no')
      return no(
        business === 'short' ? '事業期間が1年に達していません。' : '労災保険の適用事業であることが必要です。',
      )
    if (business !== 'yes') return review('事業を開始した時期と労災保険の適用を確認してください。')
    step(
      '法律上・事実上の倒産',
      '裁判所の開始決定・命令を確認します。事実上の倒産には中小企業で、事業停止・再開の見込みなし・賃金支払能力なしについて監督署長の認定が必要です。',
      right,
      event,
      company,
      stop,
      'wageSecurityRules.9.1',
      apply,
    )
    if (failure === 'none')
      return no(
        '決定や認定がなければ今すぐ立替払は受けられません。事実上の倒産が疑われる場合は、退職後早めに所轄の監督署へ相談してください。',
      )
    if (failure !== 'court' && failure !== 'recognized')
      return review(
        '申立てや経営者の失踪だけでは決まりません。監督署長への事実上の倒産の認定申請は退職日の翌日から6か月以内です。',
      )
    step(
      '次に確認すること',
      failure === 'court'
        ? '裁判所・破産管財人等の証明を確認します。証明を受けられない事項は監督署に相談してください。'
        : '事業主についての倒産認定に続き、本人の未払額等の確認を監督署に申請します。',
      'wageSecurityRules.12.1',
      'wageSecurityRules.17.2',
      request,
    )
    return result(
      'met',
      '退職・事業・倒産の条件に該当します',
      '退職時期、未払賃金の範囲と金額、証明と請求期限は別に確認します。支給決定は労働者健康安全機構が行います。',
      { covers: 1 },
    )
  },
})

const scales = {
  general: [300000000, 300],
  wholesale: [100000000, 100],
  service: [50000000, 100],
  retail: [50000000, 50],
} as const
const fundsize = conditionalRule({
  id: 'fundsize',
  area,
  name: '事実上の倒産と中小企業の範囲',
  question: '未払賃金の立替払で、中小企業に当たる？',
  primary: company,
  reading: [g.faq, g.fund],
  scope:
    '事業活動に著しい支障が生じた時のおおむね6か月前を基準にします。事実上の倒産の認定に使う規模の要件です。法律上の倒産にはこの規模要件がありません。',
  fields: {
    industry: choice('主な事業', {
      general: '製造・建設など次の3業種以外',
      wholesale: '卸売業',
      service: 'サービス業',
      retail: '小売業',
      other: hold,
    }),
    organization: choice('事業主', { corporation: '法人', owner: '個人事業主', other: hold }),
    staff: integer('常に使用する労働者の数', '人', 0, 10000000, '同じ事業主の全体を確認します。'),
    capital: integer(
      '資本金または出資総額',
      '円',
      0,
      100000000000000,
      '法人の場合に使います。資産総額や売上高は入力しません。',
    ),
  },
  inactive: ({ industry, organization, staff }) =>
    industry === 'other'
      ? ['organization', 'staff', 'capital']
      : organization !== 'corporation' || (industry && staff !== undefined && staff <= scales[industry][1])
        ? ['capital']
        : [],
  run({ industry, organization, staff, capital }, step) {
    step(
      '規模を調べる時点',
      '事業活動に著しい支障を生じた時のおおむね6か月前の業種、資本、人数を確認します。',
      company,
      size,
    )
    if (!industry || industry === 'other' || staff === undefined)
      return review('主として営む業種と労働者数を確認してください。')
    const [capitalLimit, staffLimit] = scales[industry]
    step('人数の条件', staff + '人を業種の上限' + staffLimit + '人と比較します。', company)
    const byStaff = staff <= staffLimit
    if (!byStaff) {
      if (
        !organization ||
        organization === 'other' ||
        (organization === 'corporation' && capital === undefined)
      )
        return review('人数の条件は超えています。事業主が法人かどうかと資本金・出資総額を確認してください。')
      step(
        '法人の資本の条件',
        organization === 'owner'
          ? '個人事業主には資本の条件は使いません。'
          : money(capital!) + 'を業種の上限' + money(capitalLimit) + 'と比較します。',
        company,
      )
    }
    const qualifies =
      byStaff || (organization === 'corporation' && capital !== undefined && capital <= capitalLimit)
    return result(
      qualifies ? 'met' : 'unmet',
      qualifies ? 'この制度の中小企業の範囲です' : '事実上の倒産の規模要件を超えます',
      qualifies
        ? (byStaff ? '人数' : '法人の資本') + 'の条件で該当します。倒産の認定は別途必要です。'
        : '裁判所の破産手続開始決定などがある場合は規模にかかわらず別途確認します。',
      { covers: Number(qualifies), capitalLimit, staffLimit },
    )
  },
})
// Count back only when the same calendar day exists. An ambiguous end-of-month
// case should not silently move the retirement or the payment date by a day.
function priorSix(value: string) {
  const [y, m, d] = value.split('-').map(Number)
  const day = new Date(Date.UTC(y, m - 7, d))
  return day.getUTCDate() === d ? day.toISOString().slice(0, 10) : undefined
}
const shortMonth = '6か月前の月に同じ日がありません。境目の日を労働基準監督署または機構で確認してください。'
const fundend = conditionalRule({
  id: 'fundend',
  area,
  name: '立替払の対象になる退職時期',
  question: '会社の倒産前に辞めた人も対象になる？',
  primary: retirement,
  reading: [g.ministry, g.fund],
  scope:
    '同じ事実に基づく最初の申立日・認定申請日が分かり、退職が1回の場合。複数の退職、事実上の倒産後の法的手続などがある場合は基準日を確認してください。',
  fields: {
    origin: choice('手続の始まり', {
      court: '最初の破産・再生等の申立日',
      deFacto: '最初の事実上の倒産の認定申請日',
      official: '申立てがなく職権での破産手続開始決定日',
      other: hold,
    }),
    petition: date('申立日などの基準日', '破産手続の申立てと開始決定は別の日です。'),
    left: date('退職日', '自己都合で退職した場合も同じ期間を使います。'),
  },
  inactive: ({ origin }) => (origin === 'other' ? ['petition', 'left'] : []),
  run({ origin, petition, left }, step) {
    if (!origin || origin === 'other')
      return review('裁判所の申立日と決定日、監督署の認定申請日と認定日を区別して確認してください。')
    if (!petition || !civilRange(petition)) return badDate('petition')
    if (!left || !civilRange(left)) return badDate('left')
    const start = priorSix(petition)
    const kind = {
      court: '最初の申立日',
      deFacto: '最初の認定申請日',
      official: '職権での破産手続開始決定日',
    }[origin]
    step(
      '基準日',
      kind + 'は' + displayDate(petition) + 'です。ここから6か月さかのぼります。',
      right,
      retirement,
    )
    if (!start) return review(shortMonth)
    const through = lastDay(start, 24),
      covers = left >= start && left <= through
    step(
      '対象期間',
      displayDate(start) +
        'から2年間の末日である' +
        displayDate(through) +
        'まで。退職日は' +
        displayDate(left) +
        'です。',
      retirement,
      'civil.140.1',
      'civil.143.1',
      'civil.143.2',
    )
    return result(
      covers ? 'met' : 'unmet',
      covers ? '対象期間内の退職です' : 'この退職日は対象期間の外です',
      '退職時期の判定です。立替払の請求期限は手続開始の決定日・命令日・倒産認定日を基に別に確認します。',
      { covers: Number(covers), start, through },
    )
  },
})
const fundwhen = conditionalRule({
  id: 'fundwhen',
  area,
  name: '倒産の認定申請・立替払の請求期限',
  question: '立替払や事実上の倒産の認定はいつまでに請求する？',
  primary: request,
  reading: [g.ministry, g.fund],
  scope:
    '書類の提出期限を暦で示します。閉庁日などの特例や郵送の扱い、本人の確認手続に必要な日数は含みません。期限前に提出先へ確認してください。',
  fields: {
    filing: choice('提出する手続と基準日', {
      claim: '立替払の請求・裁判所の開始決定日か命令日',
      recognized: '立替払の請求・監督署長の倒産認定日',
      recognition: '事実上の倒産の認定申請・本人の退職日',
      other: hold,
    }),
    trigger: date('選んだ手続の基準日', '立替払の請求では、申立日や倒産の認定申請日を入れません。'),
  },
  inputRefs: ({ filing }) => (filing === 'recognition' ? [apply] : [request, apply]),
  inactive: ({ filing }) => (filing === 'other' ? ['trigger'] : []),
  run({ filing, trigger }, step) {
    if (!filing || filing === 'other')
      return review(
        '本人が求める認定・確認と機構への立替払請求は別の手続です。まず申請や請求の種類とその基準日を確認してください。',
      )
    if (!trigger || !civilRange(trigger)) return badDate('trigger')
    const recognition = filing === 'recognition',
      months = recognition ? 6 : 24,
      ref = recognition ? apply : request
    const start = dayAfter(trigger),
      through = lastDay(start, months)
    const name = recognition ? '退職日' : filing === 'claim' ? '開始決定日・命令日' : '倒産認定日'
    step(
      name + 'の翌日',
      displayDate(trigger) + 'の翌日である' + displayDate(start) + 'から数えます。',
      ref,
      'civil.140.1',
    )
    step(
      '暦で数えた期間',
      displayDate(start) +
        'から' +
        (recognition ? '6か月' : '2年') +
        'の末日は' +
        displayDate(through) +
        'です。',
      ref,
      'civil.141.1',
      'civil.143.1',
      'civil.143.2',
    )
    step(
      '提出先',
      recognition
        ? '退職時の事業場の所在地を管轄する労働基準監督署を通じて申請します。'
        : '労働者健康安全機構へ提出します。証明や未払額の確認も期限前に進めてください。',
      recognition ? 'wageSecurityRules.9.2' : 'wageSecurityRules.17.1',
    )
    return result(
      'calculated',
      (recognition ? '認定申請' : '立替払の請求') + 'の暦上の末日は' + displayDate(through) + 'です',
      '休日や郵送の到着に注意し、早めに提出先に確認してください。',
      { start, through, months },
    )
  },
})
const funditem = conditionalRule({
  id: 'funditem',
  area,
  name: '立替払に含める賃金と支払期日',
  question: '退職金や賞与は、どの支払日まで立替払に含む？',
  primary: items,
  reading: [g.fund, g.faq],
  scope:
    '基準退職日以前の勤務、またはその退職による1項目について、種類と支払期日を確認します。退職時期や請求期限、未払合計額の条件は別です。',
  fields: {
    wageType: choice('未払の項目', {
      salary: '定期賃金・毎月の残業代や通勤手当など',
      exit: '規程等に基づく退職金',
      bonus: '賞与・臨時の賃金',
      dismissal: '解雇予告手当',
      interest: '遅延利息',
      expense: '立替経費の精算・税金の還付',
      other: hold,
    }),
    left: date('基準退職日', '条件を満たす退職が2回以上なら最初の退職日です。'),
    demand: date('機構への立替払の請求日', '会社への請求日や申立日とは別です。'),
    due: date('この項目の支払期日', '働いた日や給与の締め日とは別です。'),
  },
  inactive: ({ wageType }) =>
    wageType && wageType !== 'salary' && wageType !== 'exit' ? ['left', 'demand', 'due'] : [],
  run({ wageType, left, demand, due }, step) {
    step(
      '賃金の種類',
      '定期賃金と規程等に基づく退職手当が対象です。賞与、解雇予告手当、遅延利息、実費精算や税金の還付は含みません。',
      items,
      'labor.24.2',
      'wageSecurity.2.1',
      'labor.11.1',
    )
    if (!wageType || wageType === 'other')
      return review('賃金台帳、就業規則や退職金規程で項目の性質を確認してください。')
    if (wageType !== 'salary' && wageType !== 'exit')
      return result('unmet', 'この項目は立替払に含めません', '会社に対する請求の可否とは別です。', {
        includes: 0,
      })
    if (!left || !civilRange(left)) return badDate('left')
    if (!demand || !civilRange(demand)) return badDate('demand')
    if (!due || !civilRange(due)) return badDate('due')
    if (demand < left) return invalid('請求日が基準退職日より前です。', 'left', 'demand')
    if (wageType === 'exit' && due < left)
      return invalid('この退職による退職金の支払期日が退職日より前です。', 'left', 'due')
    const start = priorSix(left),
      through = dayAfter(demand, -1)
    if (!start) return review(shortMonth)
    const included = due >= start && due <= through
    step(
      '支払期日の範囲',
      displayDate(start) +
        'から請求日の前日である' +
        displayDate(through) +
        'まで。支払期日は' +
        displayDate(due) +
        'です。',
      limit,
      items,
    )
    return result(
      included ? 'met' : 'unmet',
      included ? '種類と支払期日の条件を満たします' : '支払期日が対象期間の外です',
      included
        ? '支払済みの部分や他制度からの退職金等を差し引き、未払のままの対象額を合計します。'
        : 'この請求の対象期間には含みません。退職前に働いた日と支払期日は別です。',
      { start, through, includes: Number(included) },
    )
  },
})
const maxYen = 500000000
const fundsum = conditionalRule({
  id: 'fundsum',
  area,
  name: '未払賃金の立替払額と年齢別上限',
  question: '給与と退職金の未払いから、国はいくら立て替える？',
  primary: limit,
  inputRefs: () => [items, limit],
  reading: [g.fund, g.ministry, g.round],
  scope:
    '退職・倒産・期間などの要件を別途満たす前提で、支払前の立替払額を計算します。基準退職日の年齢と対象の未払額を使い、年収・手取り・未払全額と区別します。',
  fields: {
    ageAtExit: integer(
      '基準退職日の満年齢',
      '歳',
      0,
      130,
      '現在の年齢ではありません。対象の退職が複数なら最初の日で確認します。',
    ),
    accounting: choice('未払額の分かり方', {
      total: '対象の合計だけ分かる',
      parts: '定期賃金と退職金に分けて入力',
      other: '対象額を確認したい',
    }),
    arrears: integer(
      '対象の未払賃金総額',
      '円',
      0,
      maxYen,
      '対象の定期賃金と退職手当の合計です。税金・社会保険料を引く前の金額です。',
    ),
    wageOwed: integer(
      '定期賃金の未払額',
      '円',
      0,
      maxYen,
      '対象の給与や毎月の手当の合計です。なければ0円です。',
    ),
    exitOwed: integer('退職手当の未払額', '円', 0, maxYen, '他の制度が支払う分を除きます。なければ0円です。'),
    verified: scope(
      '未払額の範囲と調整',
      '対象の種類・期間と差し引く額を確認済み',
      '賞与や支払済みの額を含む・不明',
    ),
  },
  inactive: ({ accounting }) =>
    accounting === 'parts'
      ? ['arrears']
      : accounting === 'total'
        ? ['wageOwed', 'exitOwed']
        : accounting === 'other'
          ? ['ageAtExit', 'arrears', 'wageOwed', 'exitOwed', 'verified']
          : ['arrears', 'wageOwed', 'exitOwed', 'verified'],
  run({ ageAtExit, accounting, arrears, wageOwed, exitOwed, verified }, step) {
    if (
      (accounting === 'total' && (wageOwed !== undefined || exitOwed !== undefined)) ||
      (accounting === 'parts' && arrears !== undefined)
    )
      return invalid(
        '合計と内訳が両方あります。一方を選び、重複を取り除いてください。',
        'accounting',
        'arrears',
        'wageOwed',
        'exitOwed',
      )
    step(
      '対象額の確認',
      '税・社会保険料控除前の定期賃金と退職手当を使います。賞与・解雇予告手当・遅延利息を除き、既払額、控除が確実な社宅料、他制度から出る退職金、不当に高い部分等を差し引きます。',
      right,
      items,
      'wageSecurityRules.16.1',
    )
    if (!accounting || accounting === 'other' || verified !== 'standard')
      return review(
        '基準退職日の6か月前から請求日前日までに支払期日が来た分を確認し、対象外の金額を除いてください。',
      )
    const total =
      accounting === 'total'
        ? arrears
        : wageOwed !== undefined && exitOwed !== undefined
          ? wageOwed + exitOwed
          : undefined
    if (total === undefined || ageAtExit === undefined) return review('年齢と対象額を確認してください。')
    step(
      '対象となる未払総額',
      (accounting === 'parts' ? money(wageOwed!) + '＋' + money(exitOwed!) + '＝' : '') +
        money(total) +
        '。2万円未満は対象外です。',
      items,
    )
    if (total < 20000)
      return result(
        'unmet',
        '対象額が2万円未満です',
        'この制度では立替払の対象外です。会社への請求がなくなるわけではありません。',
        { total, paymentYen: 0 },
      )
    const cap = ageAtExit < 30 ? 1100000 : ageAtExit < 45 ? 2200000 : 3700000
    const base = Math.min(total, cap),
      paymentYen = Math.floor((base * 4) / 5)
    step(
      '退職時の上限',
      ageAtExit +
        '歳は' +
        (ageAtExit < 30 ? '30歳未満' : ageAtExit < 45 ? '30歳以上45歳未満' : '45歳以上') +
        'の区分。未払総額の限度は' +
        money(cap) +
        '、立替払の上限は' +
        money((cap * 4) / 5) +
        'です。',
      limit,
    )
    step('立替払額', money(base) + ' × 80% ＝ ' + money(paymentYen) + '（1円未満切り捨て）。', limit)
    return result(
      'calculated',
      '立替払額の試算は' + money(paymentYen) + 'です',
      '他の要件を満たす場合の額です。税金の源泉徴収や実際の振込額は別に確認します。',
      { total, cap, base, paymentYen },
    )
  },
})
const paylate = conditionalRule({
  id: 'paylate',
  area,
  name: '退職後の未払賃金の遅延利息',
  question: '最後の給与が退職後も未払い。いつから、何日分の利息？',
  primary: late,
  reading: [g.interest],
  scope:
    '退職後の通常の賃金に対する賃金確保法の利息です。退職手当や退職前の遅延損害金は別です。同じ平年内の一定の元本に限り、年365日の場合の円未満を含む参考額も示します。',
  fields: {
    kind: choice('未払の金銭', {
      wage: '退職者の賃金（退職手当以外）',
      grant: '退職手当',
      other: '在職中・金銭の性質が不明',
    }),
    exception: scope(
      '支払の遅れと元本',
      '適用除外事由と途中の支払はない',
      '破産決定・争い・一部弁済などがある、または不明',
    ),
    left: date('退職日'),
    due: date('賃金の支払期日', '請求で支払日が変わる場合は確定した期日を入力します。'),
    paid: date('支払日か未払を確認する日', '実際に支払った日、未払いなら試算の終わりの日です。'),
    principal: integer('期間中の未払賃金額', '円', 1, maxYen),
  },
  inactive: ({ kind, exception }) =>
    kind && kind !== 'wage'
      ? ['exception', 'left', 'due', 'paid', 'principal']
      : exception === 'review'
        ? ['left', 'due', 'paid', 'principal']
        : [],
  run({ kind, exception, left, due, paid, principal }, step) {
    step('退職後の賃金', '賃金確保法の遅延利息の対象から退職手当は除かれます。', late, 'wageSecurity.2.1')
    if (kind === 'grant')
      return result(
        'unmet',
        '退職手当はこの遅延利息の対象外です',
        '契約上や民事上の請求は別に確認してください。',
        { covers: 0 },
      )
    if (kind !== 'wage') return review('退職者の賃金に当たるか確認してください。')
    step(
      '除外期間',
      '天災、破産手続開始決定等、法令の制約、賃金の存否を合理的理由に基づき裁判所等で争う場合などは、その事由のある期間を除きます。',
      'wageSecurity.6.2',
      'wageSecurityRules.6.1',
    )
    if (exception !== 'standard' || principal === undefined)
      return review(
        '除外期間や一部支払の前後で未払額を分けます。全期間に同じ利率・元本を当てはめることはできません。',
      )
    if (!left || !civilRange(left)) return badDate('left')
    if (!due || !civilRange(due)) return badDate('due')
    if (!paid || !civilRange(paid)) return badDate('paid')
    const from = left > due ? left : due
    step('起算の基準日', '退職日と支払期日の遅い方である' + displayDate(from) + 'を基準とします。', late)
    if (paid <= from)
      return result('unmet', '確認日までにこの利息は生じません', '退職日か後の支払期日を過ぎていません。', {
        days: 0,
      })
    const start = dayAfter(from)
    const days = (Date.parse(paid) - Date.parse(from)) / 86400000
    step(
      '利率と日数',
      displayDate(start) + 'から' + displayDate(paid) + 'を含めて' + days + '日、年14.6%です。',
      late,
      rate,
    )
    const values = { start, days, annualBps: 1460 }
    const y = Number(start.slice(0, 4))
    if (paid.slice(0, 4) !== start.slice(0, 4) || new Date(Date.UTC(y, 1, 29)).getUTCMonth() === 1)
      return result(
        'calculated',
        '年14.6%の対象は' + days + '日分です',
        'うるう年または年をまたぐ期間のため、日数と年率のみ示します。',
        values,
      )
    // For a 365-day year the simple pro rata is exactly 1 / 2500 per day.
    // Keep the fraction as a ten-thousandth of a yen. No rounding at the day level.
    const units = principal * days * 4,
      whole = Math.floor(units / 10000),
      fraction = String(units % 10000)
        .padStart(4, '0')
        .replace(/0+$/, '')
    const label = whole.toLocaleString('ja-JP') + (fraction ? '.' + fraction : '') + '円'
    step(
      '365日で日割りした場合',
      money(principal) + ' × 14.6% × ' + days + '日 ÷ 365日 ＝ ' + label + '。',
      late,
      rate,
    )
    return result(
      'calculated',
      '年14.6%の' + days + '日分で参考額は' + label + 'です',
      '支払時の端数処理前の参考額です。支払日、適用除外や賃金額が変われば再確認してください。',
      { ...values, interestUnits: units },
    )
  },
})
const fundtax = conditionalRule({
  id: 'fundtax',
  area: '所得税',
  name: '立替払金・退職手当の所得区分と源泉徴収',
  question: '立替払いの給与も退職所得？受給申告書がない場合の天引きは？',
  primary: 'special.29_5.1',
  reading: [g.tax, g.noForm, g.faq],
  scope:
    '2026年の日本の居住者に対する国内の支払いを扱います。定期賃金分の立替払、通常の退職手当、労基法20条の解雇予告手当です。所得税と復興特別所得税の源泉徴収のみで、住民税や最終税額は含みません。',
  fields: {
    payment: choice(
      '受け取る金銭',
      {
        fund: '未払賃金立替払制度で国から受け取る分',
        retiring: '通常の退職手当',
        notice: '労基法20条の解雇予告手当',
        salary: '会社からの通常の未払給与',
        other: hold,
      },
      '支払ったのが国か元の勤務先かを確認します。',
    ),
    declaration: choice(
      '退職所得の受給に関する申告書',
      {
        absent: '支払いを受ける時までに提出していない',
        submitted: '提出済み',
        classify: '所得区分だけ確認する',
        other: hold,
      },
      '毎年の確定申告とは別の書類です。',
    ),
    paymentYen: integer(
      '源泉徴収する前の支給額',
      '円',
      1,
      maxYen,
      '立替払制度では実際の立替払額を使います。元の未払賃金総額とは異なります。',
    ),
  },
  inactive: ({ payment, declaration }) =>
    payment === 'salary' || payment === 'other'
      ? ['declaration', 'paymentYen']
      : declaration === 'absent'
        ? []
        : ['paymentYen'],
  inputRefs: ({ payment }) =>
    payment === 'retiring'
      ? ['income.30.1']
      : payment === 'notice'
        ? ['labor.20.1', 'income.30.1']
        : payment === 'salary'
          ? ['income.28.1']
          : ['special.29_5.1', 'income.30.1'],
  run({ payment, declaration, paymentYen }, step) {
    if (!payment || payment === 'other')
      return review('実際に何に対する支払いを誰から受け取ったか、明細と支払通知を確認してください。')
    if (payment === 'salary') {
      step(
        '会社が支払う給与',
        '通常の未払給与に、国の立替払を退職手当とみなす特例は適用されません。',
        'income.28.1',
        'special.29_5.1',
      )
      return result(
        'calculated',
        '会社が支払う通常の給与は給与所得です',
        '支払の遅れだけで退職所得にはなりません。計上する年や給与の源泉徴収は別に確認してください。',
        { category: '給与所得' },
      )
    }
    if (payment === 'fund') {
      step(
        '制度に基づく立替払',
        '定期賃金の分も退職日に受けるべき退職手当等とみなします。退職金の分と合わせ、退職所得として扱います。',
        right,
        'special.29_5.1',
        'income.30.1',
      )
      step(
        '資料と基準日の違い',
        '国税庁の2026年4月版にある租税特別措置法29条の4は、同年12月18日版の29条の5に対応します。',
        'special.29_5.1',
      )
    } else if (payment === 'notice')
      step(
        '解雇の予告に代わる手当',
        '労働基準法20条に基づく解雇予告手当は退職所得です。',
        'labor.20.1',
        'income.30.1',
      )
    else step('退職の際の一時金', '通常の退職手当は退職所得です。', 'income.30.1')
    if (declaration === 'classify')
      return result(
        'calculated',
        '退職所得として扱います',
        '源泉徴収の方法は退職所得の受給に関する申告書の提出状況で変わります。',
        { category: '退職所得' },
      )
    step(
      '受給申告書',
      '支払いを受ける時までに支払者を通じて提出する書類です。',
      'income.199.1',
      'income.203.1',
    )
    if (declaration === 'submitted')
      return review(
        '退職所得です。申告書の提出がある場合は勤続期間、他の退職手当、控除などの確認が必要です。一律の源泉徴収率は使いません。',
      )
    if (declaration !== 'absent' || paymentYen === undefined)
      return review('退職所得です。受給申告書を提出したか確認してください。')
    const withheld = Math.floor((paymentYen * 2042) / 10000)
    step(
      '2026年の源泉徴収',
      money(paymentYen) +
        ' × 20.42% ＝ ' +
        money(withheld) +
        '（1円未満切り捨て）。所得税20%とその2.1%の復興特別所得税の合計です。',
      'income.201.3',
      'recovery.28.1',
      'recovery.28.2',
    )
    return result(
      'calculated',
      '退職所得の源泉徴収額は' + money(withheld) + 'です',
      '受給申告書がない場合の国税です。確定申告で所得税等を精算します。住民税や最終的な手取りは別です。',
      { category: '退職所得', withheld },
    )
  },
})
export const insolvencyRules = [fundcase, fundsize, fundend, fundwhen, funditem, fundsum, paylate, fundtax]
