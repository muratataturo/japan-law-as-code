import { choice, conditionalRule, rule, result, review, type Facts } from '../engine.ts'

export const lectureSources = {
  tokyoCourse: {
    title: '警視庁　オンライン更新時講習',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshu/koshu/online.html',
  },
  courseAnswers: {
    title: '警視庁　オンライン更新時講習の質問と回答（2ページ）',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshu/koshu/online.files/qa.pdf#page=2',
  },
  courseSteps: {
    title: '神奈川県警察　オンライン更新時講習の対象と手続',
    url: 'https://www.police.pref.kanagawa.jp/tetsuzuki/menkyo/mes83022.html',
  },
  courseLogin: {
    title: '和歌山県警察　オンライン講習の受講期間と電子証明書',
    url: 'https://www.police.pref.wakayama.lg.jp/02_koutsu/driverslicense/maina_online/',
  },
  tokyoFee: {
    title: '警視庁　マイナ免許証に伴う手数料改定',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/oshirase/fee.html',
  },
  courseNpa: {
    title: '警察庁　マイナ免許証のよくある質問（12ページ、更新時のオンライン講習）',
    url: 'https://www.npa.go.jp/bureau/traffic/FAQ20250301.pdf#page=12',
  },
  windowTokyo: {
    title: '警視庁　運転免許試験場での更新手続',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/koshin/koshin02.html',
  },
} as const
const g = lectureSources
const area = '道路交通'
const duty = 'traffic.101_3.1'
const timetable = 'trafficRules.38.11'
const system = 'lectureLaw.5.3'
const alternative = 'trafficOrder.37_6.1'
const office = 'traffic.101.5'
const pricing = 'trafficOrder.43.1'
const charge = 'traffic.112.1'
const unclear = '分からない・案内にない'
const scope =
  '国内の通常の免許更新を扱います。失効後の再取得、仮免許、国外運転免許、特別な講習の取扱いは申請先に確認してください。'
const noDrive = '有効な免許を確認できないときや停止中は運転しないでください。'
const desk = '受講だけでは更新は完了しません。期限内に窓口で適性検査などの手続が必要です。'
const group = choice(
  '更新通知書の講習区分',
  {
    good: '優良運転者講習',
    regular: '一般運転者講習',
    first: '初回更新者講習',
    violation: '違反運転者講習',
    senior: '高齢者講習など',
    unclear,
  },
  '更新の案内にある区分で確認します。免許証の色だけでは決めません。',
)
const groupHelp = '実際の講習区分を更新のお知らせか住所地の警察で確認してください。'
const allowed = (x: string | undefined) => x === 'good' || x === 'regular'

const lessonready = conditionalRule({
  id: 'lessonready',
  area,
  primary: timetable,
  name: 'オンライン更新時講習の受講前の確認',
  question: '運転免許の更新時講習をオンラインで受けられる条件は？',
  scope:
    scope +
    '通常の更新期間中に窓口手続より先に受ける場合の主な条件です。区分や本人確認の仕組みは法令、利用方法や対象の制限は警察の案内に基づきます。端末やシステムの稼働は別に確認してください。',
  reading: [g.courseNpa, g.courseSteps, g.courseLogin, g.tokyoCourse],
  fields: {
    group,
    timing: choice(
      '現在の更新状況',
      {
        open: '更新期間内・窓口での手続前・免許は停止されていない',
        early: 'まだ更新期間に入っていない',
        applied: 'すでに窓口で更新申請書を受領した',
        stop: '免許の停止・仮停止中',
        expired: '免許の有効期限を過ぎた',
        unclear,
      },
      '免許証の有効期限と、マイナンバーカードや電子証明書の期限は別です。',
    ),
    record: choice(
      'マイナ免許証の準備',
      {
        linked: 'すでに持っていて、マイナポータル連携済み',
        unlinked: 'すでに持っているが、まだ連携していない',
        paper: '従来の免許証のみ・今回初めて一体化する',
        unclear,
      },
      'マイナ免許証は免許情報を記録したカードです。2枚持ちでも連携状況を確認します。',
    ),
    login: choice(
      '利用者証明用電子証明書',
      {
        valid: '有効。署名用も有効',
        signing: '利用者証明用は有効。署名用だけが期限切れ',
        expired: '利用者証明用が期限切れ・失効',
        unclear,
      },
      'マイナポータル連携を済ませた人への質問です。暗証番号は入力しないでください。',
    ),
  },
  inactive({ group: g, timing: t, record: r }) {
    if (g && !allowed(g)) return ['timing', 'record', 'login']
    if (t && t !== 'open') return ['record', 'login']
    if (r && r !== 'linked') return ['login']
    return []
  },
  inputRefs: () => [timetable, system, 'traffic.101.1'],
  run({ group: g, timing: t, record: r, login: l }, step) {
    step(
      '対象となる講習',
      '警察の案内でオンラインの対象は優良と一般です。高齢者・初回・違反の講習は別です。',
      timetable,
      duty,
    )
    if (!g || g === 'unclear') return review(groupHelp)
    if (!allowed(g))
      return result(
        'unmet',
        'この区分はオンライン更新時講習の対象外です',
        '案内された区分の講習を受ける場所と手続を確認してください。',
        { ready: 0 },
      )
    step(
      '受講する時期',
      '通常の更新期間中で、窓口で手続をする前に受講します。停止・仮停止中は対象外です。',
      'traffic.101.1',
      office,
    )
    if (!t || t === 'unclear')
      return review('更新期間、窓口手続や免許の停止の有無を確認してください。' + noDrive)
    if (t !== 'open') {
      const why = {
        early: '更新のお知らせで受講開始日を確認してください。',
        applied: '申請書の受領後は、会場で受ける講習を申請先に確認してください。',
        stop: noDrive + '停止処分の期間と更新の扱いは住所地の警察に確認してください。',
        expired: '失効後の手続を確認してください。' + noDrive,
      }[t]
      return result('unmet', '今はオンライン講習を利用する条件を満たしません', why, { ready: 0 })
    }
    step(
      '運転免許情報の連携',
      '本人確認のために、免許情報を記録したカードと、事前のマイナポータル連携を確認します。',
      system,
      'traffic.95_2.1',
    )
    if (!r || r === 'unclear')
      return review('免許情報の記録と、マイナポータルとの連携状況を確認してください。')
    if (r !== 'linked')
      return result(
        'unmet',
        '受講前の準備が必要です',
        r === 'paper'
          ? '更新と同時に初めて一体化する場合、今回のオンライン講習は利用できません。事前の一体化か会場での受講を確認してください。'
          : '署名用電子証明書の警察への提出と、マイナポータルでの連携を確認してください。',
        { ready: 0 },
      )
    step(
      'ログインに使う電子証明書',
      '警察庁の案内では、連携済みで利用者証明用が有効なら、署名用だけの期限切れで受講対象から外れません。',
      system,
    )
    if (!l || l === 'unclear')
      return review('利用者証明用電子証明書の有効期間とログインできるかを確認してください。')
    if (l === 'expired')
      return result(
        'unmet',
        '利用者証明用の電子証明書を確認してください',
        '市区町村での更新と連携の状況を確認し、期限が迫る場合は会場での講習も検討してください。',
        { ready: 0 },
      )
    return result(
      'met',
      'オンライン受講の主な事前条件がそろっています',
      'マイナポータルの「運転免許」から本人が受講し、受講結果を確認してください。' + desk,
      { ready: 1 },
    )
  },
})

const lessontime = rule({
  id: 'lessontime',
  area,
  primary: timetable,
  name: '免許更新の講習時間',
  question: '運転免許を更新する時の講習は何分かかる？',
  scope:
    scope +
    '通知書にある通常の講習区分に対する規定時間です。窓口での待ち時間、適性検査・撮影、通信の中断や再受講にかかる時間は含みません。',
  fields: { group },
  reading: [g.windowTokyo, g.tokyoCourse],
  run({ group: g }, step) {
    step(
      '通知の区分に対応する時間',
      '施行規則の表では、優良は30分、一般は1時間、違反と初回に当たる通常の講習は2時間です。',
      timetable,
      'traffic.108_2.1',
    )
    if (g === 'unclear') return review(groupHelp)
    if (g === 'senior')
      return review('高齢者講習は別の講習です。通知書や教習所で内容と所要時間を確認してください。')
    const minutes = { good: 30, regular: 60, first: 120, violation: 120 }[g]
    step(
      '適用範囲',
      '特定失効者に係る申出による扱いや講習免除など、特別な事情がある場合は通常の表の時間を適用できません。',
      timetable,
      'lectureLaw.5.1',
    )
    return result(
      'calculated',
      '通常の講習は' + minutes + '分です',
      '申請から交付までの合計時間は別です。' + desk,
      { minutes },
    )
  },
})

const lessonafter = conditionalRule({
  id: 'lessonafter',
  area,
  primary: system,
  name: 'オンライン講習の完了と免許更新',
  question: '運転免許のオンライン講習を受けた後は？途中で中断したら再開できる？',
  scope:
    '有効な免許の通常の更新期間内で、窓口手続はこれからの場面です。本人による受講の確認と、更新申請とは別です。窓口での手続が済んだかは判定しません。',
  reading: [g.courseNpa, g.courseAnswers, g.courseSteps, g.tokyoCourse],
  fields: {
    progress: choice(
      'オンライン講習の受講状況',
      {
        complete: '本人が完了し、受講結果も確認できた',
        paused: '途中で中断した・まだ完了していない',
        unconfirmed: '最後まで見たが、受講結果を確認できない',
        other: '別の人が代わりに受講した',
        unclear,
      },
      'マイナポータルから受講結果画面を確認できます。視聴しただけで完了とみなしません。',
    ),
    moved: choice('受講完了後の都道府県をまたぐ引越し', {
      yes: 'ほかの都道府県へ引っ越した',
      no: '都道府県は変わっていない',
      unclear,
    }),
  },
  inactive: ({ progress: p }) => (p && p !== 'complete' ? ['moved'] : []),
  inputRefs: () => [system, timetable, office],
  run({ progress: p, moved: m }, step) {
    step(
      '確認する三つの事項',
      '運転免許に係る講習等に関する規則では、本人、受講の状況、道路交通の知識の習得状況を確認できることが求められます。',
      system,
      timetable,
    )
    if (!p || p === 'unclear') return review('本人の受講状況と受講結果を確認してください。' + desk)
    if (p === 'paused')
      return result(
        'unmet',
        '受講はまだ完了していません',
        '更新期間内なら中断履歴から再開できます。保存された箇所を確認し、本人が受講を完了してください。' +
          desk,
        { completed: 0 },
      )
    if (p === 'other')
      return result(
        'unmet',
        '本人による受講としては扱えません',
        '代理での受講は認められません。更新できないおそれがあります。速やかに住所地の警察に相談してください。',
        { completed: 0 },
      )
    if (p === 'unconfirmed')
      return review(
        '結果がすぐに反映されないことがあります。マイナポータルから再確認し、確認できない場合や期限が迫る場合は警察に相談してください。' +
          desk,
      )
    step(
      '窓口での更新手続',
      'オンライン講習とは別に、更新の申請と適性検査などが必要です。',
      office,
      'traffic.101.6',
      duty,
    )
    if (!m || m === 'unclear') return review('受講後の住所地を確認してください。' + desk)
    if (m === 'yes')
      step(
        '受講後の県外への引越し',
        '警察庁の案内では、受講完了後の都道府県の変更だけで再受講する必要はありません。新しい住所地の手続先を確認します。',
        duty,
        'traffic.101.1',
      )
    return result(
      'met',
      m === 'yes' ? '引越しだけで講習を受け直す必要はありません' : '講習は完了、更新の窓口手続が残っています',
      desk + '住所地の警察で取扱窓口と予約方法を確認してください。',
      { completed: 1 },
    )
  },
})

const lessonskip = conditionalRule({
  id: 'lessonskip',
  area,
  primary: alternative,
  name: '通常の更新時講習の免除',
  question: '高齢者講習や認定された教育を終えたら、免許の通常の更新時講習は免除？',
  scope:
    '国内で通常の更新を申請し、該当し得る受講歴が一つ以下の方が対象です。事前の受講歴による通常の更新時講習の免除に限ります。高齢者講習、認知機能検査、技能検査の要否は別に確認してください。',
  reading: [g.windowTokyo],
  fields: {
    prior: choice(
      '受講・終了を確認できる講習や教育',
      {
        senior: '道路交通法108条の2第1項12号の高齢者講習',
        voluntary: '基準を満たす特定任意講習など（施行令37条の6第1項2号）',
        approved: '対象の認定を受けた運転免許取得者等教育（同項3号）',
        none: 'どの対象講習・教育も受けていない',
        unclear,
      },
      '講習の通称で判断せず、終了証明書や公安委員会で根拠と区分を確認してください。候補が複数なら1件ずつ確認します。',
    ),
    seniorTerm: choice(
      '高齢者講習の受講時期',
      { within: '更新期間の満了日前6か月以内', outside: 'それより前', unclear },
      '通常の更新の場合です。期間前更新にはこの判定を使いません。',
    ),
    applicantTerm: choice(
      '講習・教育の終了時期',
      { within: '更新を申請する日前6か月以内', outside: 'それより前', unclear },
      '更新期間の満了日と申請日は異なる場合があります。',
    ),
  },
  inactive({ prior: k }) {
    if (k === 'senior') return ['applicantTerm']
    if (k === 'voluntary' || k === 'approved') return ['seniorTerm']
    return ['seniorTerm', 'applicantTerm']
  },
  inputRefs: () => [alternative, duty],
  run({ prior: k, seniorTerm, applicantTerm }, step) {
    step(
      '通常の更新時講習',
      '更新を受ける人には原則として通常の更新時講習が必要です。政令が定める講習や教育を終えた人には例外があります。',
      duty,
      alternative,
    )
    if (!k || k === 'unclear')
      return review('対象の講習・教育か、いつの修了に当たるかを終了証明書と公安委員会で確認してください。')
    if (k === 'none')
      return result(
        'unmet',
        '受講歴による免除には当たりません',
        '必要な講習の区分と事前に必要な手続を更新のお知らせで確認してください。',
        { exempt: 0 },
      )
    const senior = k === 'senior'
    const period = senior ? seniorTerm : applicantTerm
    step(
      '6か月の基準日',
      senior
        ? '1号の高齢者講習は、通常の更新期間が満了する日の前6か月以内か確認します。'
        : '2号・3号の対象講習や教育は、更新を申請する日の前6か月以内に終了したかを確認します。',
      alternative,
      duty,
    )
    if (!period || period === 'unclear')
      return review('受講日や終了日と基準日を確認してください。6か月を一律180日には換算しません。')
    if (period === 'outside')
      return result(
        'unmet',
        'この受講歴は免除の時期の条件を満たしません',
        'ほかの対象受講歴があるときは別に確認してください。更新に必要な講習については住所地の警察にご相談ください。',
        { exempt: 0 },
      )
    return result(
      'met',
      'この受講歴は通常の更新時講習の免除に該当します',
      '終了証明書などの必要書類と更新手続を申請先で確認してください。免許の更新が済んだという意味ではありません。',
      { exempt: 1 },
    )
  },
})

// Keep the input gate and the price table on the same jurisdiction.
const outsideTokyo = (place: string | undefined) => place !== 'tokyo'
const lessonfee = conditionalRule({
  id: 'lessonfee',
  area,
  primary: pricing,
  name: '東京都の免許更新と講習の手数料',
  question: '東京で普通の免許更新をする場合、会場とオンラインで手数料はいくら違う？',
  scope:
    '警視庁の通常更新の公表額です。運転免許試験場などでの一般的な更新で、経由更新、再交付や保有形態だけの変更、講習免除、高齢者講習等は含みません。選択した受講方法が使えるかは別途確認してください。',
  reading: [g.tokyoFee, g.courseNpa],
  fields: {
    place: choice('更新の窓口と手続', {
      tokyo: '東京都で通常の更新',
      other: 'ほかの道府県・経由更新・通常の更新以外',
      unclear,
    }),
    group,
    method: choice(
      '講習手数料を調べる方法',
      {
        venue: '会場で受講',
        online: 'オンラインで受講できると確認済み',
        compare: '会場とオンラインの金額を比較',
        unclear,
      },
      '初回・違反者はオンラインの対象外です。オンラインはあらかじめマイナ免許証と連携などが必要です。',
    ),
    holding: choice(
      '更新後に持つ免許証',
      {
        paper: '従来の免許証だけ',
        my: 'マイナ免許証だけ',
        both: '従来とマイナの2枚',
        only: '講習手数料だけ調べる',
        unclear,
      },
      '現在の持ち方ではなく、今回の更新が済んだあとの持ち方で選びます。',
    ),
  },
  inactive({ group: g, place: p, method: m }) {
    if (p && outsideTokyo(p)) return ['group', 'method', 'holding']
    if (g === 'senior' || g === 'unclear') return ['method', 'holding']
    if (g && ((m === 'online' && !allowed(g)) || m === 'unclear')) return ['holding']
    return []
  },
  inputRefs: () => [pricing, charge],
  run({ place: p, group: g, method: m, holding: h }, step) {
    step(
      '対象の地域',
      '都道府県が条例で手数料を定めます。ここでは政令の表に加えて、東京都で警視庁が案内する金額を使います。',
      charge,
      pricing,
    )
    if (outsideTokyo(p))
      return review(
        '東京都の通常更新以外は計算できません。実際に手続をする都道府県の警察で金額を確認してください。',
      )
    if (!g || g === 'senior' || g === 'unclear') return review(groupHelp + '高齢者講習等の料金は扱いません。')
    step(
      '講習の方法',
      '会場は優良500円、一般800円、違反・初回1,400円です。オンラインは優良・一般だけで各200円です。',
      pricing,
      timetable,
    )
    if (!m || m === 'unclear') return review('会場で受講するか、オンラインで受講できるか確認してください。')
    if (m === 'online' && !allowed(g))
      return review('初回・違反の講習はオンラインの対象外です。会場での受講に変更して確認してください。')
    if (!h || h === 'unclear')
      return review('更新後の免許証の持ち方を確認してください。講習手数料だけでも確認できます。')
    const venue = { good: 500, regular: 800, first: 1400, violation: 1400 }[g]
    const remote = 200
    const comparison = m === 'compare' && allowed(g)
    const fee = m === 'online' ? remote : venue
    const values: Facts = { lectureFee: fee }
    const yen = (n: number) => n.toLocaleString('ja-JP') + '円'
    let main = fee
    let label = m === 'online' ? 'オンライン' : '会場'
    const venueOnly = m === 'compare' && !allowed(g)
    if (h !== 'only') {
      const renewal = { paper: 2850, my: 2100, both: 2950 }[h]
      main = renewal + fee
      values.renewalFee = renewal
      values.total = main
      step(
        '更新後の免許証',
        '更新手数料' + yen(renewal) + 'と' + label + 'の講習手数料' + yen(fee) + 'を合わせます。',
        charge,
        pricing,
      )
      label += 'の合計'
    } else {
      step(
        '講習の費用だけを表示',
        '更新手数料は含めていません。更新後の免許証の持ち方を選ぶと、合計も確認できます。',
        pricing,
      )
      label += 'の講習のみ'
    }
    if (comparison) {
      const difference = venue - remote
      values.onlineFee = remote
      values.saving = difference
      if (h !== 'only') values.onlineTotal = main - difference
      step(
        '同じ条件で比較',
        '更新手数料は受講方法で変わりません。オンラインは講習料が' + yen(difference) + '安くなります。',
        pricing,
      )
      return result(
        'calculated',
        '会場' + yen(main) + '、オンライン' + yen(main - difference),
        (h === 'only' ? '講習手数料だけの比較です。' : '更新手数料を含む合計です。') +
          'オンライン受講の条件は別に確認してください。',
        values,
      )
    }
    return result(
      'calculated',
      label + ' ' + yen(main),
      (venueOnly ? 'この区分はオンライン対象外のため、会場分を示します。' : '') +
        '東京都の通常更新の例です。交通費・通信料等は含みません。',
      values,
    )
  },
})

export const lectureRules = [lessonready, lessontime, lessonafter, lessonskip, lessonfee]
