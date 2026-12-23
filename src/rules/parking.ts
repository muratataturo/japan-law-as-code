import { choice, conditionalRule, date, integer, result, review, rule, scope } from '../engine.ts'
import { displayDate, dayAfter } from './dates.ts'
import { gate } from './applicability.ts'
import table from '../../data/parking-table.json' with { type: 'json' }
export const parkingSources = {
  rates: {
    title: '警視庁　反則行為の種別及び反則金一覧表（駐停車・時間制限駐車区間）',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html',
  },
  same: {
    title: '大阪府警　放置違反金の額と対応する反則金の額',
    url: 'https://www.police.pref.osaka.lg.jp/kotsu/tyusya/ihankin/6042.html',
  },
  dedicated: {
    title: '警視庁　高齢運転者等専用駐車区間制度と違反時の金額',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/kotsu/hairyo/korei_chusha.html',
  },
  flow: {
    title: '神奈川県警　放置駐車違反に対する責任追及の流れ',
    url: 'https://www.police.pref.kanagawa.jp/kotsu/ihochusha/mesf2022.html',
  },
  term: {
    title: '大阪府警　放置違反金について（納付命令の例外）',
    url: 'https://www.police.pref.osaka.lg.jp/kotsu/tyusya/ihankin/6043.html',
  },
  limit: {
    title: '神奈川県警　車両の使用制限命令制度（違反4の例・表1・表2）',
    url: 'https://www.police.pref.kanagawa.jp/kotsu/ihochusha/mesf2026.html',
  },
  refund: {
    title: '警視庁　反則告知を受けた方へ（放置違反金を併せて納入したとき）',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/kotsu/torishimari/ihan/hansoku.html',
  },
}
const source = parkingSources
const area = '道路交通'
const category = choice(
  '車両の種類',
  {
    car: '普通車（普通自動車）',
    large: '大型車（大型・中型・準中型・大型特殊・重被牽引車）',
    bike: '二輪・原付など（小型特殊を含む）',
    unknown: '車種が不明・対象外の可能性',
  },
  '道路交通法上の区分を確認します。自転車や、軽車両のうち重被牽引車以外は含めません。',
)
const meaning = 'traffic.51_4.1',
  order = 'traffic.51_4.4',
  amount = 'traffic.51_4.8',
  schedule = 'trafficOrder.17_3.1'
const refs = [meaning, order, amount, schedule] as const
const unknownType =
  '該当する車両区分を確認してください。自転車の撤去・保管料や、私有地での請求額にはこの表を使えません。'
const tariffLabels = choice(
  '納付命令の原因となる違反区分',
  {
    parking: '駐車禁止場所等（専用場所以外）',
    standing: '駐停車禁止場所等（専用場所以外）',
    specialPark: '駐車禁止場所等（高齢運転者等専用場所等）',
    specialStop: '駐停車禁止場所等（高齢運転者等専用場所等）',
    timed: '指定の枠・方法で時間超過など、別表第一の五に該当',
    unknown: '区分が不明・放置以外の違反',
  },
  '違反の通知と照合してください。「専用」は運転者の年齢ではなく、場所や違反の区分です。時間制限駐車区間でも枠外などは別の区分になることがあります。',
)
const groupIndex = { specialStop: 0, standing: 1, specialPark: 2, parking: 3, timed: 4 } as const
const vehicleIndex = { large: 0, car: 1, bike: 2 } as const
const feeReason = '通知された違反の区分と、放置駐車違反に当たるかを確認できません。'
const feeCheck =
  '違反の日時や場所をここに書く必要はありません。通知元に、駐停車禁止・駐車禁止のどちらか、専用区分や時間超過の例に当たるかを確認してください。'
const parkamount = rule({
  id: 'parkamount',
  area,
  name: '放置違反金の金額',
  question: '放置駐車違反で車の使用者が納める放置違反金はいくら？',
  scope:
    '1件の放置車両に対する使用者の放置違反金の本体額です。道路交通法施行令別表第一の区分を指定して比較します。違反の成立、納付義務の有無、運転者の反則金、延滞金・手数料の判定は含みません。',
  primary: schedule,
  reading: [source.same, source.rates, source.dedicated],
  fields: { violation: tariffLabels, vehicle: category },
  inputRefs: () => [...refs],
  incompleteReview: ({ violation, vehicle }) =>
    violation === 'unknown' || vehicle === 'unknown'
      ? { reason: feeReason, detail: vehicle === 'unknown' ? unknownType : feeCheck, refs: [...refs] }
      : undefined,
  run({ violation, vehicle }, step) {
    if (violation === 'unknown' || vehicle === 'unknown')
      return review(vehicle === 'unknown' ? unknownType : feeCheck)
    const index = groupIndex[violation]
    const group = table.groups[index]
    const cell = group.vehicles[vehicleIndex[vehicle]]
    const line = '別表第一の' + '一二三四五'[index]
    step(
      '計算の対象',
      '車両の使用者が放置違反金の納付を命じられる場合の1件分です。運転者の反則金と二重に加算しません。',
      meaning,
      order,
      amount,
      'traffic.51_4.16',
    )
    step('区分と根拠', line + '　' + tariffLabels.choices[violation] + '。', schedule)
    step(
      '表にある金額',
      group.vehicles.map((v) => v.type + ' ' + v.yen.toLocaleString('ja-JP') + '円').join('、') +
        '。選んだ車種は「' +
        cell.type +
        '」です。',
      schedule,
    )
    return result(
      'calculated',
      cell.yen.toLocaleString('ja-JP') + '円',
      line + 'の「' + cell.type + '」に対応する額です。納付書の区分・金額と照合してください。',
      { yen: cell.yen },
    )
  },
})
const clockGuide =
  '標章にある取付日を確認してください。納付命令書の発行日、弁明通知書や郵便の到着日、反則告知の日からこの30日を計算することはできません。'
const clockGate = gate(clockGuide, meaning, order)
const parkday = rule({
  id: 'parkday',
  area,
  name: '放置車両確認標章の翌日から30日目',
  question: '放置駐車の確認標章が付いた日の翌日から30日目は何月何日？',
  scope:
    '道路交通法51条の4第4項ただし書の暦日上の区間だけを示します。現在の規定で2024年以降の日を例示。休日による期間の扱い、個別事件の納付命令の可否や執行日は判定しません。',
  primary: order,
  reading: [source.term, source.flow],
  fields: {
    applicability: scope(
      '日付の意味',
      '警察の放置車両確認標章の取付日を確認済み',
      '届いた日だけ分かる・別の書類・その他',
    ),
    markedOn: date('標章が取り付けられた日', '駐車違反の標章から確認した日付だけを入力します。'),
  },
  incompleteReview: clockGate.hold,
  run({ applicability, markedOn }, step) {
    if (applicability === 'review') return clockGate.stop(step)
    if (markedOn < '2024-01-01' || markedOn > '2199-11-30')
      return review(
        '取付日は2024年1月1日から2199年11月30日までの例に限ります。実際の手続は通知元に確認してください。',
      )
    const first = dayAfter(markedOn)
    const day30 = dayAfter(markedOn, 30)
    step(
      '1日目',
      displayDate(markedOn) + 'に確認標章が付いた場合、翌日の' + displayDate(first) + 'を1日目とします。',
      meaning,
      order,
    )
    step('30日目', displayDate(first) + 'から29日進めると' + displayDate(day30) + 'です。', order)
    step(
      '対象になる出来事',
      'この30日以内に、同じ違反の運転者について所定の反則金の納付、公訴の提起または家裁の審判に付されることがあれば、使用者への納付命令の例外となります。',
      order,
      'traffic.128.1',
    )
    return result(
      'calculated',
      displayDate(day30) + 'が30日目です',
      '納付期限でも、出頭や連絡を待てる期日でもありません。納付や弁明の期限はそれぞれ手元の書類で確認してください。',
      { first, day30 },
    )
  },
})

const use = 'traffic.75_2.2',
  terms = 'trafficOrder.26_8.1',
  withdrawn = 'traffic.51_4.16'
const usageRefs = [use, terms, 'traffic.75.2', withdrawn] as const
const factsCheck =
  '今回の納付命令と同じ使用者・車両の過去の納付命令を確認します。標章や督促状の枚数、今回を含む総数をそのまま過去の回数にはできません。'
const priorCheck =
  '前歴は今回の標章の日より前の1年以内に、同じ使用の本拠で使う車両の運転について受けた対象の使用制限命令です。駐車違反の回数や違反点数とは異なります。'
const restriction = gate(factsCheck, ...usageRefs)
const required = { none: 3, once: 2, repeated: 1 } as const
const maximum = { large: 3, car: 2, bike: 1 } as const
const prior = choice(
  '対象となる使用制限の前歴',
  { none: '前歴なし', once: '前歴1回', repeated: '前歴2回以上', unknown: '前歴の扱いが不明' },
  priorCheck,
)
const counter = integer(
  '過去6か月の対象納付命令',
  '回',
  0,
  9999,
  '今回の標章の日より前の6か月以内。同じ車・使用者で今回分や取消分を除き、過去に使用制限を終えた場合の除外も確認した後の回数です。',
)
const parkuse = conditionalRule({
  id: 'parkuse',
  area,
  name: '放置駐車による車両使用制限の回数基準',
  question: '放置違反金の納付命令を過去に何回受けると使用制限の基準に当たる？',
  scope:
    '今回の標章について納付命令がある場合に、政令の回数基準と車種別の期間上限を確認します。実際の命令には著しい交通の危険・妨害のおそれ等の判断が必要です。免許停止の日数は扱いません。',
  primary: use,
  reading: [source.limit],
  fields: {
    applicability: scope(
      '今回の納付命令と集計条件',
      '今回の納付命令あり、同じ車・使用者で除外も確認済み',
      '今回分や取消分を含む・集計条件が不明など',
    ),
    history: prior,
    orders: counter,
    vehicle: category,
  },
  inputRefs: () => [...usageRefs],
  inactive: ({ history, orders }) =>
    history && history !== 'unknown' && orders !== undefined && orders < required[history] ? ['vehicle'] : [],
  incompleteReview: ({ applicability, history }) =>
    restriction.hold({ applicability }) ??
    (history === 'unknown'
      ? { reason: '使用制限の前歴を確認できません。', detail: priorCheck, refs: [...usageRefs] }
      : undefined),
  run({ applicability, history, orders, vehicle }, step) {
    if (applicability === 'review') return restriction.stop(step)
    if (!history || history === 'unknown' || orders === undefined) return review(priorCheck)
    const threshold = required[history]
    step(
      '前歴と必要回数',
      prior.choices[history] + 'の基準は、今回を数えず、過去の対象納付命令が' + threshold + '回以上です。',
      terms,
      'traffic.75.2',
    )
    step(
      '今回を含めずに数える',
      '標章取付日前6か月で' +
        orders +
        '回。取り消された命令や、過去の使用制限を終えた場合に除外される古い標章分は数えません。',
      use,
      terms,
      withdrawn,
    )
    if (orders < threshold)
      return result(
        'unmet',
        '過去の納付命令は回数基準に届きません',
        '指定された集計条件での比較です。今回の放置違反金を免れるという意味ではありません。',
        { threshold },
      )
    if (!vehicle || vehicle === 'unknown') return review(unknownType)
    const maxMonths = maximum[vehicle]
    step(
      '車種別の上限',
      category.choices[vehicle] +
        'では最長' +
        maxMonths +
        'か月です。命令が出ると、その車を自ら運転することも、人に運転させることも禁止されます。',
      use,
      terms,
    )
    return result(
      'met',
      '回数基準に達します。期間の上限は' + maxMonths + 'か月です',
      '処分や期間は未確定です。著しい交通の危険・妨害のおそれ等も踏まえ、公安委員会が判断します。',
      { threshold, maxMonths },
    )
  },
})
const pre = 'traffic.51_4.12',
  paidBack = 'traffic.51_4.17'
const finished =
  '同じ違反について、運転者の反則金の納付、公訴の提起または家庭裁判所の審判に付された事実を確認してください。出頭や反則告知だけでは確定できません。'
const unresolved =
  '仮納付や支払だけでは結論は決まりません。双方の日時、場所、対象車両と通知の状態を、資料を手元に置いて発行元に確認してください。'
const creditRefs = [order, pre, withdrawn, paidBack] as const
const status = choice(
  '同じ違反に対する使用者側の手続',
  {
    paid: '納付命令があり、その分を納付済み・徴収済み',
    unpaid: '納付命令あり、仮納付・納付・徴収ともなし',
    declined: '仮納付後、納付命令をしないとの書面を受領',
    wait: '仮納付したが処理中・別件の可能性・不明',
  },
  '同じ違反の仮納付の後に納付命令があれば納付済みの扱いです。返還や還付がまだ済んでいない例に限ります。',
)
const action = choice(
  '運転者について確認できたこと',
  {
    fine: '同じ違反での反則金の納付を確認',
    charged: '公訴の提起を確認',
    family: '家庭裁判所の審判に付されたことを確認',
    unverified: '出頭・告知だけ、仮納付の扱いが不明、その他',
  },
  '使用者が払った放置違反金とは異なります。反則金を仮納付しただけなら、通告による納付の扱いを確認してください。',
)
const parkcredit = conditionalRule({
  id: 'parkcredit',
  area,
  name: '放置違反金の返還・還付',
  question: '放置違反金と反則金を両方払った場合、返金の条件は？',
  scope:
    '同じ違反と確認でき、まだ返還・還付を受けていない場合を扱います。納付命令の前後、納付・徴収の有無、運転者の手続で分けます。返金日、実際の入金や手続の進捗は確認できません。',
  primary: withdrawn,
  reading: [source.refund, source.term],
  fields: { stage: status, driverEvent: action },
  inputRefs: () => [...creditRefs],
  inactive: ({ stage }) => (stage === 'declined' || stage === 'wait' ? ['driverEvent'] : []),
  run({ stage, driverEvent }, step) {
    if (stage === 'wait' || !stage) return review(unresolved)
    if (stage === 'declined') {
      step(
        '仮納付後に納付命令をしない場合',
        '公安委員会は理由を示して書面で通知し、仮納付した金額を返還します。',
        'traffic.51_4.9',
        pre,
      )
      return result(
        'met',
        '仮納付した金額は返還の対象です',
        '通知と控えを確認してください。まだ納付命令が出ていないため、命令の取消しは不要です。',
        { cancel: 0, repay: 1 },
      )
    }
    step(
      '納付命令の後',
      status.choices[stage] + '。仮納付した人は、同じ件で納付命令があったときに納付したものと扱われます。',
      'traffic.51_4.11',
      withdrawn,
    )
    if (!driverEvent || driverEvent === 'unverified') {
      step('運転者の手続', finished, withdrawn, 'traffic.128.1', 'traffic.129.3')
      return review(finished)
    }
    step(
      '納付命令の取消し',
      action.choices[driverEvent] + '。公安委員会は納付命令を取り消し、理由を示して通知します。',
      withdrawn,
      paidBack,
      'traffic.128.1',
      'traffic.129.3',
    )
    if (stage === 'unpaid')
      return result(
        'met',
        '納付命令の取消しの対象です',
        '指定の条件では既納額がないため、還付する放置違反金等はありません。取消しの通知を確認してください。',
        { cancel: 1, repay: 0 },
      )
    step('既納分の還付', '既に納付または徴収された放置違反金等に相当する額が還付されます。', paidBack)
    return result(
      'met',
      '取消しと還付の対象です',
      '還付されるのは使用者側の放置違反金等です。書類と領収書を手元に、納付先に手続を確認してください。',
      { cancel: 1, repay: 1 },
    )
  },
})

export const parkingRules = [parkamount, parkday, parkuse, parkcredit]
