import { choice, integer, rule, conditionalRule, invalid, result, review, scope } from '../engine.ts'
import { yen } from './tax.ts'
import { monthlyTest, serviceNames, serviceSchedule } from './service-schedule.ts'

export const serviceSources = {
  doorVisit: {
    title: '消費者庁　訪問販売の対象と契約の解除',
    url: 'https://www.no-trouble.caa.go.jp/what/doortodoorsales/',
  },
  serviceDays: {
    title: '消費者庁　特定継続的役務の対象と解除',
    url: 'https://www.no-trouble.caa.go.jp/what/continuousservices/index.html',
  },
  serviceDetails: {
    title: '消費者庁　特定継続的役務の期間・対価と関連商品',
    url: 'https://www.no-trouble.caa.go.jp/qa/continuousservices.html',
  },
  phoneOffer: {
    title: '消費者庁　電話勧誘販売の対象と解除',
    url: 'https://www.no-trouble.caa.go.jp/what/telemarketing/',
  },
  coolNotice: {
    title: '消費者庁　電磁的記録によるクーリング・オフの通知',
    url: 'https://www.no-trouble.caa.go.jp/qa/coolingoff.html',
  },
  unwanted: {
    title: '消費者庁　売買契約に基づかないで送付された商品に関するQ&A',
    url: 'https://www.caa.go.jp/policies/policy/consumer_transaction/specified_commercial_transactions/assets/consumer_transaction_cms202_210629_04.pdf#page=1',
  },
  unwanted3: {
    title: '国民生活センター　海産物の電話勧誘販売・送り付けへの対応',
    url: 'https://www.kokusen.go.jp/news/data/n-20220714_1.html',
  },
} as const
const g = serviceSources
const area = '契約'
const service = choice(
  '対象サービスの種類',
  serviceNames,
  '別表第四の対象となるサービスの種類を選びます。すべての美容医療や習い事に適用されるわけではありません。業種名だけで判断できない場合は「その他」を選んでください。',
)
const unclear = 'ほかの事情・分からない'
const general = [g.serviceDays, g.serviceDetails]
const door = [g.doorVisit, g.phoneOffer]
const saleKinds = { door: '訪問販売', phone: '電話勧誘販売', service: '特定継続的役務提供' }
const saleKind = choice('適用を確認した取引', saleKinds)
const article = { door: 'sale.9.', phone: 'sale.24.', service: 'sale.48.' }
const target = 'sale.41.1'
const exception = 'sale.50.1'
const quit = 'sale.49.1'
const liability = 'sale.49.2'
const link = 'sale.48.2'
const returnItem = 'sale.59.1'
const reason = '書面の不備や妨害、適用除外、別の解除事由等は個別に確認します。'
const eligible = '対象となる契約で、書面と期間、適用除外の有無を確認済み'
const svcqual = conditionalRule({
  id: 'svcqual',
  inputRefs: () => [target, 'sale.41.2', 'saleOrder.24.1', 'saleOrder.24.2', exception],
  name: '継続サービスの期間と金額',
  area,
  primary: target,
  reading: general,
  question: 'エステや学習塾など、特定継続的役務の対象となる期間と金額は？',
  scope:
    '国内の消費者と民間の業者の間で、別表第四の役務を提供する契約を扱います。役務を受ける権利の販売、契約変更、期間の通算、記載のない期間、団体の構成員や従業員向けは個別に確認してください。',
  fields: {
    service,
    period: choice(
      'サービスの提供期間',
      { brief: '1か月以内', middle: '1か月を超え、2か月以内', long: '2か月を超える', unclear },
      'サービスを受けられる契約期間です。回数・分割払いの期間とは区別します。',
    ),
    contractPrice: integer(
      '対象の契約総額',
      '円',
      0,
      100_000_000,
      '入会金、教材費、施設利用費、必要な関連商品等を含む支払約束額。月謝や分割1回分と区別してください。',
    ),
    usage: choice('契約の目的と相手', {
      private: '国内の個人が私用で民間業者と契約・例外なし',
      business: '営業のため、または営業として締結',
      unclear,
    }),
  },
  inactive: ({ service, period }) =>
    service === 'other'
      ? ['period', 'contractPrice', 'usage']
      : period === 'unclear'
        ? ['contractPrice', 'usage']
        : [],
  run({ service, period, contractPrice, usage }, step) {
    if (!service || service === 'other')
      return review(
        '対象の7種類に該当するか、施術や授業の内容で確認してください。該当しないことだけで解約を否定できません。',
      )
    const row = serviceSchedule[service]
    step(
      '施行令別表第四の' + row.item + 'の項',
      row.label + 'では提供期間が' + row.months + 'か月を超える必要があります。',
      'sale.41.2',
      'saleOrder.25.1',
      'saleOrder.24.1',
    )
    if (!period || period === 'unclear' || contractPrice === undefined || !usage || usage === 'unclear')
      return review(
        '提供期間、支払いを約した総額と適用除外の有無を確かめてください。施術回数やローンの期間では決まりません。',
      )
    if (usage === 'business') {
      step('営業用の契約', '営業のため、または営業として締結する場合は第4章の適用除外です。', exception)
      return result(
        'unmet',
        '営業用の契約はこの章の適用外です',
        '契約内容やほかの法律による解約・返金の可否は別に確認してください。',
        { covered: 0 },
      )
    }
    const duration = period === 'long' || (period === 'middle' && row.months === 1)
    const price = contractPrice > 50_000
    step(
      '期間と総額を別々に確認',
      '期間は' +
        (duration ? '基準を超えます。' : '基準以下です。') +
        '総額' +
        yen(contractPrice) +
        'は5万円' +
        (price ? 'を超えます。' : '以下です。'),
      target,
      'saleOrder.24.2',
      exception,
    )
    const both = duration && price
    return result(
      both ? 'met' : 'unmet',
      both
        ? '期間と金額の両方を満たします'
        : !duration && !price
          ? '期間も金額も基準以下です'
          : !duration
            ? '期間の条件を満たしません'
            : '契約総額が5万円以下です',
      both
        ? 'クーリング・オフや中途解約には、法定書面を受け取った時期等も確認します。'
        : 'この取引類型の基準です。訪問販売や他の取消し・解除の可能性は残ります。',
      { covered: +both },
    )
  },
})

const svcquit = conditionalRule({
  id: 'svcquit',
  inputRefs: ({ subject }) =>
    subject === 'right' ? ['sale.49.3'] : subject === 'direct' ? [quit] : [quit, 'sale.49.3'],
  area,
  primary: quit,
  name: '継続サービスの中途解約の可否',
  reading: general,
  question: '継続サービスは通常の8日が過ぎても中途解約できる？',
  scope:
    '特定継続的役務の対象と確認した契約。法定書面を受け取った日を含む8日を過ぎた後に、契約が続いている場合を扱います。',
  fields: {
    subject: choice('契約の内容', {
      direct: 'サービスを受ける契約',
      right: 'サービスを受ける権利の購入',
      unclear,
    }),
    window: choice('契約書面を受け取った後の状況', {
      elapsed: '適法な書面の受領日から8日を過ぎ、契約中',
      open: '受領日を含めて8日以内',
      ended: 'サービス終了後・期間満了後',
      unclear,
    }),
    applicability: scope('適用範囲', eligible),
  },
  inactive: ({ subject, window }) =>
    subject === 'unclear'
      ? ['window', 'applicability']
      : window === 'unclear' || window === 'ended'
        ? ['applicability']
        : [],
  run({ subject, window, applicability }, step) {
    if (
      !subject ||
      subject === 'unclear' ||
      !window ||
      window === 'ended' ||
      window === 'unclear' ||
      applicability !== 'standard'
    )
      return review(
        '適用範囲、契約が続いているか、法定書面や妨害の有無を確認してください。書面がない場合にもクーリング・オフの余地があります。',
      )
    const direct = subject === 'direct'
    const ref = direct ? quit : 'sale.49.3'
    step(
      'どの制度を確認するか',
      '法定の契約書面を受け取った日を含む通常8日間と、その後を分けます。',
      ref,
      'sale.48.1',
      direct ? 'sale.42.2' : 'sale.42.3',
    )
    if (window === 'open')
      return result(
        'unmet',
        'まだ通常の8日以内です',
        '中途解約の規定に進む前にクーリング・オフを確認してください。8日が過ぎるのを待つ必要はありません。',
        { later: 0 },
      )
    step('不利な特約', 'この規定に反する、受領者等に不利な特約は無効です。', 'sale.49.7')
    return result(
      'met',
      direct ? '将来に向かって中途解約できます' : '権利の販売契約を解除できます',
      '全額の返金を意味しません。精算の上限は契約の種類や提供開始前後で変わります。',
      { later: 1 },
    )
  },
})

const serviceMax = 100_000_000
const svcfee = conditionalRule({
  id: 'svcfee',
  name: '継続サービスの解約料の上限',
  area,
  primary: liability,
  reading: general,
  question: '継続サービスの中途解約で業者が請求できる上限はいくら？',
  scope:
    '特定継続的役務提供契約を49条1項で中途解約した場合の、法定利率による遅延損害金を含めない上限です。役務を受ける権利の販売、関連商品、返金額、現実の債務額は別です。',
  fields: {
    service,
    phase: choice('解約時のサービスの状況', { before: '提供開始前', after: '提供開始後・契約中', unclear }),
    servicePrice: integer(
      'サービス自体の対価の総額',
      '円',
      0,
      serviceMax,
      '関連商品の価格を除いたサービス部分。未払額や分割ローンの残高とは区別します。',
    ),
    supplied: integer(
      '提供済みのサービスに相当する額',
      '円',
      0,
      serviceMax,
      '支払済みの金額と区別します。提供済みの部分の評価が不明なら、計算を進めず確認してください。',
    ),
    monthFee: integer(
      'サービス1か月分の対価',
      '円',
      0,
      serviceMax,
      '家庭教師・学習塾の場合に使用。分割払いの月額を入れないでください。',
    ),
    applicability: scope(
      '中途解約の条件',
      '対象の役務提供契約を49条1項で中途解約・金額の内訳を確認済み',
      '権利の購入・解約条件や内訳に不明点がある',
    ),
  },
  inactive: ({ service, phase }) => {
    if (service === 'other') return ['phase', 'servicePrice', 'supplied', 'monthFee', 'applicability']
    if (phase === 'unclear') return ['servicePrice', 'supplied', 'monthFee', 'applicability']
    if (phase !== 'after') return ['servicePrice', 'supplied', 'monthFee']
    return monthlyTest(service) ? ['servicePrice'] : ['monthFee']
  },
  run({ service, phase, servicePrice, supplied, monthFee, applicability }, step) {
    if (!service || service === 'other' || !phase || phase === 'unclear' || applicability !== 'standard')
      return review(
        '役務の種類、サービスの開始、契約の種類と解除の根拠を先に確認します。クーリング・オフによる解除にはこの上限計算を使いません。',
      )
    const row = serviceSchedule[service]
    const name = '施行令別表第四の' + row.item + 'の項'
    const caution =
      'これは遅延損害金を含めない法定上限です。実際の請求額や返金額は支払状況や契約で変わります。'
    if (phase === 'before') {
      step(
        name + '・第四欄',
        row.label +
          'の提供開始前は、契約の締結と履行に通常要する費用として' +
          yen(row.before) +
          'が上限です。',
        liability,
        'saleOrder.31.1',
      )
      return result('calculated', '提供開始前の上限は' + yen(row.before), caution, { ceiling: row.before })
    }
    if (supplied === undefined) return review('提供済みの対価が不明です。')
    step(
      '提供済みの対価',
      '既に提供した役務に相当する' + yen(supplied) + 'を、損害額の上限と分けます。',
      liability,
    )
    // All arithmetic is in 1/10 yen until presentation. No rounding policy
    // is inferred from a schedule that only specifies a percentage.
    let variable: number
    if (row.percent === 0) {
      if (monthFee === undefined) return review('1か月分の役務の対価を確認してください。')
      variable = monthFee * 10
      step(
        name + '・第三欄',
        '1か月分の対価' + yen(monthFee) + 'と' + yen(row.limit) + 'の低い方を使います。',
        'saleOrder.30.1',
        liability,
      )
    } else {
      if (servicePrice === undefined) return review('役務の対価の総額を確認してください。')
      if (supplied > servicePrice)
        return invalid('提供済みの対価が、サービスの総額を超えています。', 'supplied', 'servicePrice')
      const remainder = servicePrice - supplied
      variable = remainder * (row.percent / 10)
      step(
        '契約残額',
        yen(servicePrice) + ' − ' + yen(supplied) + ' ＝ ' + yen(remainder),
        'saleOrder.30.1',
        liability,
      )
      step(
        name + '・第三欄',
        '残額の' +
          row.percent +
          '％に当たる' +
          yen(variable / 10) +
          'と' +
          yen(row.limit) +
          'の低い方を使います。',
        'saleOrder.30.1',
        liability,
      )
    }
    const fee = Math.min(row.limit * 10, variable)
    const ceiling = supplied * 10 + fee
    step(
      '請求上限の合計',
      '提供済みの対価 ' + yen(supplied) + ' ＋ 損害額の上限 ' + yen(fee / 10) + ' ＝ ' + yen(ceiling / 10),
      liability,
    )
    return result(
      'calculated',
      '解約に伴う損害額の上限は' + yen(fee / 10),
      '提供済みの対価を合わせると' +
        yen(ceiling / 10) +
        '。' +
        caution +
        (fee % 10 ? '1円未満を丸める前の値を示しています。' : ''),
      { damage: fee / 10, ceiling: ceiling / 10 },
    )
  },
})

const svcgoods = conditionalRule({
  id: 'svcgoods',
  name: '継続サービスの関連商品の解除',
  area,
  primary: link,
  reading: general,
  question: '継続サービスと一緒に契約した教材や化粧品も解除できる？',
  scope:
    '本体の契約を既に適法に解除したとき、必要な関連商品の解除を申し出ることができるかを扱います。商品の指定や販売者との関係を確認してください。自動での契約消滅や全額返金は判定しません。',
  fields: {
    withdrawal: choice('サービス本体の解除', {
      cool: '48条でクーリング・オフ済み',
      middle: '49条1項か3項で中途解約済み',
      neither: '本体の契約を解除していない',
      unclear,
    }),
    tie: choice(
      '関連商品の条件',
      {
        required: 'サービスに必要な政令指定品で、業者が販売・代理・媒介',
        separate: '業者と無関係の店で自分で買った商品',
        unclear,
      },
      '教材や化粧品なら常に該当するわけではありません。施行令別表第五に該当するか確認してください。',
    ),
    use: choice(
      'クーリング・オフでの商品の使用',
      {
        unused: '未使用・消費なし',
        normal: '使用制限を受ける指定品以外',
        consumed: '指定の消耗品を法定書面受領後に自分で使用・消費',
        directed: '役務提供業者・販売業者が使用や消費をさせた',
        unclear,
      },
      '施行令29条2項に該当する品か、法定書面を受領したかも確認します。',
    ),
  },
  inactive: ({ withdrawal, tie }) =>
    withdrawal === 'neither' || withdrawal === 'unclear'
      ? ['tie', 'use']
      : withdrawal === 'cool' && tie === 'required'
        ? []
        : ['use'],
  run({ withdrawal, tie, use }, step) {
    const middle = 'sale.49.5'
    if (!withdrawal || withdrawal === 'unclear') return review('本体の解除の根拠を先に確認します。')
    const deny = (msg: string) =>
      result(
        'unmet',
        'この条文の条件を満たしません',
        msg + 'ほかの返品・解除の根拠は別に確認してください。',
        { linked: 0 },
      )
    if (withdrawal === 'neither') {
      step('本体契約との関係', 'この制度には本体の解除が必要です。', link, middle)
      return deny('本体の解約が済んでいません。')
    }
    const later = withdrawal === 'middle'
    step(
      '商品の範囲',
      '政令で定める必要な関連商品で、本体の業者が販売・代理・媒介を行うことを確認します。',
      'saleOrder.29.1',
      link,
      ...(later ? [middle] : []),
    )
    if (tie === 'separate') return deny('業者と関係のない購入です。')
    if (tie !== 'required')
      return review('商品名・使用目的と、提供事業者や販売業者の関与を確認してください。')
    if (later)
      return result(
        'met',
        '関連商品の契約も解除できます',
        '解除の手続きが必要です。返還や使用の有無で精算は変わります。',
        { linked: 1 },
      )
    if (!use || use === 'unclear')
      return review('指定の消耗品に当たるか、書面の受領や商品の使用の経緯を確認します。')
    step(
      '指定商品の例外',
      '指定された消耗品を法定書面受領後に使用した場合は制限があります。役務提供事業者や販売業者が使わせたときは除きます。',
      link,
      'saleOrder.29.2',
    )
    if (use === 'consumed') return deny('指定の消耗品を自ら使用した場合の例外です。')
    return result(
      'met',
      '関連商品もクーリング・オフできます',
      '関連商品についても通知先と記録を確認し、解除の通知をしてください。',
      { linked: 1 },
    )
  },
})

const visitkind = conditionalRule({
  id: 'visitkind',
  area,
  primary: 'sale.2.1',
  name: '訪問販売の取引場所',
  reading: [g.doorVisit],
  question: '自宅や店舗で契約した商品は訪問販売の定義に当たる？',
  scope:
    '販売業者から商品を買う場合の取引場所・特定顧客の確認です。注文を受けた場所と契約の場所が違うとき、通信販売・電話勧誘販売との区別は個別に確認してください。',
  fields: {
    place: choice('申込み・契約をした場所', {
      home: '購入者の自宅・営業所等ではない',
      public: '路上や喫茶店など、営業所等ではない場所',
      store: '販売業者の店舗・営業所等',
      unclear,
    }),
    undertaking: choice('その場所で行ったこと', {
      ordered: '販売業者が商品の申込みを受けた',
      agreed: 'その場で商品の購入を契約',
      discussion: '商品の説明や見積り、勧誘だけ',
      unclear,
    }),
    invitation: choice('店舗へ行った経緯', {
      none: '通常の来店で特定顧客に当たらない',
      specific: '路上で呼び止めて同行させたなど、特定顧客に該当',
      unclear,
    }),
  },
  inactive: ({ place, undertaking }) =>
    place === 'unclear'
      ? ['undertaking', 'invitation']
      : place === 'store' && (undertaking === 'ordered' || undertaking === 'agreed')
        ? []
        : ['invitation'],
  run({ place, undertaking, invitation }, step) {
    if (
      !place ||
      place === 'unclear' ||
      !undertaking ||
      undertaking === 'unclear' ||
      (place === 'store' && undertaking !== 'discussion' && (!invitation || invitation === 'unclear'))
    )
      return review('実際に申込みや契約をした場所と、店舗に誘われた経緯を確認してください。')
    const inShop = place === 'store'
    const qualifies = undertaking !== 'discussion' && (!inShop || invitation === 'specific')
    step(
      '訪問販売の定義',
      undertaking === 'discussion'
        ? '勧誘や見積りだけでは申込み・契約に当たりません。'
        : inShop
          ? '店舗であっても特定顧客からの申込みや契約は定義に含まれます。'
          : '販売業者が営業所等以外で申込みを受け、または契約した場合です。',
      'sale.2.1',
    )
    if (qualifies)
      step(
        '定義と適用除外を区別',
        '自宅での契約を自ら請求した場合や取引の態様等で適用されない規定があります。',
        'sale.26.1',
        'sale.26.6',
      )
    return result(
      qualifies ? 'met' : 'unmet',
      qualifies ? '訪問販売の定義に当たります' : 'この事実だけでは該当しません',
      '訪問販売の定義についての判定です。クーリング・オフの適用や他の取引類型は別に確認します。',
      { visit: +qualifies },
    )
  },
})

const cashsale = conditionalRule({
  id: 'cashsale',
  name: '少額の現金取引の例外',
  area,
  primary: 'sale.26.5',
  reading: door,
  question: '訪問販売の契約時の引渡しと支払いが3,000円未満の例外に当たる？',
  scope:
    '訪問販売は5条1項各号、電話勧誘販売は19条1項2号の状況に該当する場合の少額の例外だけを調べます。事前の申込みや決済の扱いに疑問がある場合は個別確認です。',
  fields: {
    saleKind: choice('取引の種類と契約の状況', {
      door: '訪問販売・5条1項各号に該当',
      phone: '電話勧誘販売・19条1項2号に該当',
      other: unclear,
    }),
    exchange: choice('契約の時点で完了したこと', {
      both: '引渡し等と代金全額の現金払い',
      delayed: '引渡し・権利移転・役務提供が後日',
      partial: '受け取ったが、後払いか一部のみ支払い',
      unclear,
    }),
    salePrice: integer(
      '代金・対価の総額',
      '円',
      1,
      100_000_000,
      '契約全体の総額で比べます。頭金や1回分の支払額とは区別してください。',
    ),
  },
  inactive: ({ saleKind, exchange }) =>
    saleKind === 'other' ? ['exchange', 'salePrice'] : exchange === 'both' ? [] : ['salePrice'],
  run({ saleKind, exchange, salePrice }, step) {
    if (!saleKind || saleKind === 'other' || !exchange || exchange === 'unclear')
      return review('契約締結の状況と、引渡し・全額の受領の時点を確認してください。')
    const both = exchange === 'both'
    step(
      '契約時の交換',
      '契約時に引渡し等と全額の受領が両方済んでいることが条件です。',
      saleKind === 'door' ? 'sale.5.2' : 'sale.19.2',
      'sale.26.5',
    )
    if (both && salePrice === undefined) return review('契約総額を確認してください。')
    const exempt = both && salePrice !== undefined && salePrice < 3000
    if (both && salePrice !== undefined)
      step(
        '3,000円未満か',
        yen(salePrice) + 'は3,000円' + (exempt ? '未満です。' : '以上です。ちょうど3,000円は含みません。'),
        'saleOrder.17.1',
        'sale.26.5',
      )
    return result(
      exempt ? 'met' : 'unmet',
      exempt ? '少額取引の例外に当たります' : 'この少額取引の例外には当たりません',
      exempt
        ? 'この取引には訪問・電話勧誘販売のクーリング・オフ規定が適用されません。ほかの救済は別に確認します。'
        : 'クーリング・オフが可能と決まったわけではありません。' + reason,
      { exempt: +exempt },
    )
  },
})

const coolnotice = rule({
  id: 'coolnotice',
  inputRefs: ({ saleKind }) =>
    saleKind && Object.hasOwn(article, saleKind)
      ? [article[saleKind] + (saleKind === 'service' ? '3' : '2')]
      : ['sale.9.2', 'sale.24.2', 'sale.48.3'],
  area,
  primary: 'sale.9.2',
  name: 'クーリング・オフの通知方法',
  reading: [g.coolNotice, ...door, g.serviceDays],
  question: 'メールや郵便でクーリング・オフを通知したとき、いつ効力が生じる？',
  scope:
    '対象契約が特定され、期間内に正しい相手へ撤回・解除の意思を通知する場合。書面や電磁的記録の内容・送信先・発信の証拠が争われるときは個別に確認してください。',
  fields: {
    saleKind,
    channel: choice('相手への通知方法', {
      paper: '書面を発送',
      online: 'メールや専用フォームなどの電磁的記録を発信',
      oral: '通話や口頭で伝えただけ',
      draft: '下書き・未発信',
      unclear,
    }),
    applicability: scope('対象・通知の前提', '対象取引で期間内、契約と正しい通知先を確認済み'),
  },
  run({ saleKind, channel, applicability }, step) {
    const ref = article[saleKind] + (saleKind === 'service' ? '3' : '2')
    step(
      '通知の効力',
      '書面または電磁的記録で通知します。基準は事業者への到着や返信より前の、通知を発した時点です。',
      ref,
      article[saleKind] + '1',
    )
    if (applicability !== 'standard' || channel === 'unclear')
      return review('発信の事実と時期、正しい宛先や通知内容を確認してください。' + reason)
    const sent = channel === 'paper' || channel === 'online'
    return result(
      sent ? 'met' : 'unmet',
      sent ? '通知を発した時に効力が生じます' : 'この方法だけでは発信の条件を満たしません',
      sent
        ? '通知の控えと発信日時が分かる記録を保存してください。'
        : '可能ならすぐに書面や電磁的記録で通知し、控えを保存してください。期限に疑問があれば早めに消費生活センターに相談してください。',
      { sent: +sent },
    )
  },
})

const coolcost = rule({
  id: 'coolcost',
  inputRefs: ({ saleKind }) =>
    saleKind && Object.hasOwn(article, saleKind)
      ? [
          article[saleKind] + (saleKind === 'service' ? '4' : '3'),
          article[saleKind] + (saleKind === 'service' ? '5' : '4'),
          article[saleKind] + (saleKind === 'service' ? '6' : '5'),
        ]
      : ['sale.9.3', 'sale.24.3', 'sale.48.4'],
  area,
  primary: 'sale.9.4',
  name: 'クーリング・オフ後の費用',
  reading: [...door, g.serviceDays],
  question: 'クーリング・オフ後に返送料や違約金、受けたサービスの料金を負担する？',
  scope:
    '訪問販売・電話勧誘販売・特定継続的役務提供で、対象部分のクーリング・オフが有効に行われた場合を扱います。自己都合の通信販売や中途解約の精算は別です。',
  fields: {
    saleKind,
    object: choice('費用を確認する対象', {
      goods: '引渡し済みの商品',
      work: '提供済みのサービス',
      right: '移転済みの対象の権利',
      linked: '引渡し済みで解除した関連商品',
      unclear,
    }),
    applicability: scope('解除の効力', '対象部分でクーリング・オフの効力が発生済み'),
  },
  run({ saleKind, object, applicability }, step) {
    const continuation = saleKind === 'service'
    if (
      applicability !== 'standard' ||
      object === 'unclear' ||
      (continuation ? object === 'goods' : object === 'linked')
    )
      return review(
        '対象取引と解除した部分を確認します。関連商品は本体とは別に解除の要件を確かめてください。',
      )
    const base = article[saleKind]
    const paragraph = continuation ? 4 : 3
    step('違約金等', '撤回や解除に伴う損害賠償・違約金の請求はできません。', base + paragraph)
    const work = object === 'work'
    if (work)
      step(
        '提供済みのサービス',
        '既に行われた役務の対価等を請求することはできません。',
        base + (paragraph + 2),
      )
    else
      step(
        '引取り・返還の費用',
        '引渡し済みの商品や移転済みの権利の引取り・返還費用は、販売業者等の負担です。',
        base + (paragraph + 1),
      )
    return result(
      'calculated',
      work ? '提供済みの役務の対価は請求できません' : '引取り・返還の費用は販売業者側が負担します',
      'クーリング・オフに伴う違約金や損害賠償も請求できません。返送の方法や送付先は事業者に確認してください。',
      { penalty: 0, ...(work ? { serviceCharge: 0 } : { returnCost: 0 }) },
    )
  },
})

const unordered = conditionalRule({
  id: 'unordered',
  inputRefs: ({ request }) =>
    request === 'falseOrder'
      ? ['sale.59_2.1']
      : request === 'none' || request === 'extra'
        ? [returnItem, 'sale.59.2']
        : [returnItem, 'sale.59_2.1'],
  area,
  primary: returnItem,
  name: '一方的に届いた商品の返還請求',
  reading: [g.unwanted, g.unwanted3],
  question: '一方的に送った販売業者は商品の返還を請求できる？',
  scope:
    '現在の特定商取引法59条・59条の2による販売業者の返還請求制限だけを確認します。誤配、二重発送、贈答、契約済みの商品や契約の存否が不明な場合に、処分の可否は判定しません。',
  fields: {
    request: choice('注文・契約との関係', {
      none: '申込みも契約もない',
      extra: 'ほかの契約はあるが、別の商品',
      falseOrder: '業者が売買契約の成立を偽ったと確認済み',
      contracted: '注文した商品・継続契約の対象品',
      unclear,
    }),
    purpose: choice('申込みの目的', { private: '個人の生活用', trade: '営業のため・営業として', unclear }),
    dispatch: choice(
      '商品が送られた経緯',
      {
        proposal: '販売業者から自分宛てに、申込みに係る商品や契約を偽った商品が送付された',
        wrong: '誤配送・二重発送の可能性',
        other: '贈答など売買の申込みを伴わない送付',
        unclear,
      },
      '宛名・家族の注文・贈り物・定期購入・電話での同意の有無を確認してください。',
    ),
  },
  inactive: ({ request }) =>
    request === 'unclear' || request === 'contracted'
      ? ['purpose', 'dispatch']
      : request === 'falseOrder'
        ? ['purpose']
        : [],
  run({ request, purpose, dispatch }, step) {
    const fake = request === 'falseOrder'
    const ref = fake ? 'sale.59_2.1' : returnItem
    step(
      '送付の内容',
      fake
        ? '売買契約の成立を偽った商品の送付を独立して確認します。'
        : '契約のない商品について売買の申込みと当該商品の送付がある場合を確認します。',
      ref,
    )
    if (
      !request ||
      request === 'unclear' ||
      request === 'contracted' ||
      dispatch !== 'proposal' ||
      (!fake && (!purpose || purpose === 'unclear'))
    )
      return review(
        '注文や送付の経緯を確認するまで処分しないでください。誤配送の可能性があれば配送会社や販売者に確認します。',
      )
    if (!fake && purpose === 'trade') {
      step('営業のための取引', 'この場合は59条1項を適用しません。', 'sale.59.2')
      return result(
        'unmet',
        'この返還請求の制限は適用されません',
        '営業のための申込みです。この判断だけで返還義務や支払義務は決まりません。',
        { barred: 0 },
      )
    }
    return result(
      'met',
      '販売業者は商品の返還を請求できません',
      '入力した条件で送付された当該商品についての制限です。誤配送や実際の売買への対応とは区別します。',
      { barred: 1 },
    )
  },
})

export const serviceRules = [
  svcqual,
  svcquit,
  svcfee,
  svcgoods,
  visitkind,
  cashsale,
  coolnotice,
  coolcost,
  unordered,
]
